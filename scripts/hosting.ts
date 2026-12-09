/**
 * The switch between Bindersnap running and Bindersnap closed.
 *
 *   bun run hosting status    where things stand
 *   bun run hosting closed    close it: the closed page, then no host
 *   bun run hosting hosted    reopen it: a host from the closing snapshot
 *
 * One repository variable, HOSTING, says which. The site builds from it
 * (static-site.yml), the deploy skips while it is `closed`
 * (deploy-pyinfra.yml), the uptime Worker stops checking, and the drift check
 * plans against it. This script sets it and does the AWS side, in the order
 * that loses nothing. docs/ops/hosting.md is the runbook.
 *
 * Closing:
 *   1. HOSTING=closed, and the site and the uptime Worker redeployed: from a
 *      few minutes later nobody can sign in, and nothing writes.
 *   2. The stack on the host stopped, so the snapshot is of a quiet disk.
 *   3. A snapshot of the data volume, tagged Hosting=closed. Everything a
 *      customer has is in it: Gitea's database and every repository.
 *   4. The volume taken out of Terraform's state (prevent_destroy guards it),
 *      then infra/apply-all.sh with HOSTING=closed: no instance, no host or
 *      snapshot alarms. Everything else (IAM, SSM, S3, the tunnel, Stripe)
 *      stays, which is what makes reopening quick.
 *   5. The detached volume deleted. The snapshot is the copy.
 *
 * Reopening:
 *   1. infra/apply-all.sh with HOSTING=hosted and the newest Hosting=closed
 *      snapshot: a new instance around a volume built from it.
 *   2. Once the instance answers Session Manager, HOSTING=hosted and the
 *      deploy run, watched to the end.
 *   3. The site and the uptime Worker redeployed, then /healthz checked.
 *
 * Each step looks before it acts, so a run that stopped half way can be run
 * again.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const INFRA = join(ROOT, "infra");
const COMPUTE = join(INFRA, "compute");
const BACKEND_CONFIG = join(INFRA, "state", "backend.hcl");

/** The deploy's own paths (deploy/deploy.py). */
const APP_DIR = "/opt/bindersnap";
const COMPOSE_FILE = "docker-compose.prod.yml";

const PROJECT = "bindersnap";
const HEALTHZ_URL = "https://api.bindersnap.com/healthz";

export type Mode = "hosted" | "closed";
export type Command = "status" | Mode;

export function parseCommand(args: readonly string[]): {
  command: Command;
  yes: boolean;
} {
  const words = args.filter((arg) => !arg.startsWith("-"));
  const yes = args.includes("--yes") || args.includes("-y");
  const [word = "status"] = words;
  if (word === "status" || word === "hosted" || word === "closed") {
    return { command: word, yes };
  }
  // The words people reach for.
  if (word === "close" || word === "off") return { command: "closed", yes };
  if (word === "open" || word === "reopen" || word === "on") {
    return { command: "hosted", yes };
  }
  throw new Error(
    `Unknown command "${word}". Use: bun run hosting [status|closed|hosted] [--yes]`,
  );
}

export interface Snapshot {
  SnapshotId: string;
  StartTime: string;
  VolumeSize?: number;
}

/** The newest of a describe-snapshots answer, or null. */
export function newestSnapshot(
  snapshots: readonly Snapshot[],
): Snapshot | null {
  return (
    [...snapshots].sort((a, b) => b.StartTime.localeCompare(a.StartTime))[0] ??
    null
  );
}

/** The data volume's address in `terraform state list`, before or after `count`. */
export function dataVolumeAddress(stateList: string): string | null {
  return (
    stateList
      .split("\n")
      .map((line) => line.trim())
      .find((line) => /^aws_ebs_volume\.data(\[0\])?$/.test(line)) ?? null
  );
}

// ---------- Running things ----------

function run(cmd: string[], env: Record<string, string> = {}): void {
  console.log(`\n$ ${cmd.join(" ")}`);
  const result = Bun.spawnSync({
    cmd,
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit",
  });
  if (result.exitCode !== 0) {
    throw new Error(`${cmd[0]} exited with ${result.exitCode}`);
  }
}

function capture(cmd: string[]): string {
  const result = Bun.spawnSync({ cmd, cwd: ROOT, stderr: "pipe" });
  if (result.exitCode !== 0) {
    throw new Error(
      `${cmd.join(" ")} failed: ${result.stderr.toString().trim()}`,
    );
  }
  return result.stdout.toString().trim();
}

function tryCapture(cmd: string[]): string | null {
  try {
    return capture(cmd);
  } catch {
    return null;
  }
}

function step(text: string): void {
  console.log(`\n=== ${text} ===`);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- What is there ----------

function githubHosting(): Mode {
  const value = tryCapture(["gh", "variable", "get", "HOSTING"]);
  return value?.trim() === "closed" ? "closed" : "hosted";
}

function findInstance(): { id: string; state: string } | null {
  const out = capture([
    "aws",
    "ec2",
    "describe-instances",
    "--filters",
    `Name=tag:Project,Values=${PROJECT}`,
    `Name=tag:Name,Values=${PROJECT}-app`,
    "Name=instance-state-name,Values=pending,running,stopping,stopped",
    "--query",
    "Reservations[].Instances[].[InstanceId,State.Name]",
    "--output",
    "json",
  ]);
  const [first] = JSON.parse(out) as [string, string][];
  return first ? { id: first[0], state: first[1] } : null;
}

function findDataVolume(): { id: string; state: string } | null {
  const out = capture([
    "aws",
    "ec2",
    "describe-volumes",
    "--filters",
    `Name=tag:Project,Values=${PROJECT}`,
    `Name=tag:Name,Values=${PROJECT}-data`,
    "--query",
    "Volumes[].[VolumeId,State]",
    "--output",
    "json",
  ]);
  const [first] = JSON.parse(out) as [string, string][];
  return first ? { id: first[0], state: first[1] } : null;
}

function closedSnapshot(): Snapshot | null {
  const out = capture([
    "aws",
    "ec2",
    "describe-snapshots",
    "--owner-ids",
    "self",
    "--filters",
    `Name=tag:Project,Values=${PROJECT}`,
    "Name=tag:Hosting,Values=closed",
    "Name=status,Values=completed",
    "--query",
    "Snapshots[].{SnapshotId:SnapshotId,StartTime:StartTime,VolumeSize:VolumeSize}",
    "--output",
    "json",
  ]);
  return newestSnapshot(JSON.parse(out) as Snapshot[]);
}

async function healthz(): Promise<string> {
  try {
    const response = await fetch(HEALTHZ_URL, {
      signal: AbortSignal.timeout(10_000),
    });
    return `${response.status}`;
  } catch {
    return "no answer";
  }
}

// ---------- Before anything changes ----------

function preflight(): void {
  step("Checking the tools and credentials");
  for (const [cmd, why] of [
    [["gh", "auth", "status"], "gh must be signed in (gh auth login)"],
    [["aws", "sts", "get-caller-identity"], "AWS credentials (aws login)"],
    [["terraform", "version"], "terraform"],
  ] as const) {
    if (tryCapture([...cmd]) === null) throw new Error(`Needs ${why}.`);
  }
  if (!existsSync(BACKEND_CONFIG)) {
    throw new Error(
      `${BACKEND_CONFIG} is missing; see infra/state/backend.hcl.example.`,
    );
  }
  // infra/apply-all.sh needs all three, and asking half way through would
  // leave things half done.
  const missing = [
    "CLOUDFLARE_API_TOKEN",
    "STRIPE_API_KEY",
    "STRIPE_TEST_API_KEY",
  ].filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Export ${missing.join(", ")} first: infra/apply-all.sh needs them (infra/edge/README.md, infra/billing/README.md).`,
    );
  }
}

function confirm(question: string, yes: boolean): void {
  if (yes) return;
  const answer = prompt(`${question} Type yes to go on:`);
  if (answer?.trim().toLowerCase() !== "yes") {
    throw new Error("Stopped. Nothing after this point was changed.");
  }
}

// ---------- The steps ----------

function setGithubHosting(mode: Mode): void {
  run(["gh", "variable", "set", "HOSTING", "--body", mode]);
}

function redeployEdge(): void {
  run(["gh", "workflow", "run", "static-site.yml", "--ref", "main"]);
  run(["gh", "workflow", "run", "uptime-worker.yml", "--ref", "main"]);
}

function terraformInitCompute(): void {
  run([
    "terraform",
    `-chdir=${COMPUTE}`,
    "init",
    `-backend-config=${BACKEND_CONFIG}`,
    "-input=false",
    "-reconfigure",
  ]);
}

function applyAll(mode: Mode, snapshotId?: string): void {
  run([join(INFRA, "apply-all.sh")], {
    HOSTING: mode,
    ...(snapshotId ? { DATA_VOLUME_SNAPSHOT_ID: snapshotId } : {}),
  });
}

async function waitFor(
  what: string,
  check: () => boolean | Promise<boolean>,
  timeoutMs: number,
  everyMs = 15_000,
): Promise<void> {
  const until = Date.now() + timeoutMs;
  while (!(await check())) {
    if (Date.now() > until) throw new Error(`Gave up waiting for ${what}.`);
    process.stdout.write(".");
    await sleep(everyMs);
  }
  console.log(` ${what}.`);
}

function stopStack(instanceId: string): void {
  const commandId = capture([
    "aws",
    "ssm",
    "send-command",
    "--instance-ids",
    instanceId,
    "--document-name",
    "AWS-RunShellScript",
    "--comment",
    "bun run hosting closed: stop the stack before the closing snapshot",
    "--parameters",
    JSON.stringify({
      commands: [
        `cd ${APP_DIR} && docker compose -f ${COMPOSE_FILE} stop && sync`,
      ],
    }),
    "--query",
    "Command.CommandId",
    "--output",
    "text",
  ]);
  run([
    "aws",
    "ssm",
    "wait",
    "command-executed",
    "--command-id",
    commandId,
    "--instance-id",
    instanceId,
  ]);
}

async function snapshotVolume(volumeId: string): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const snapshotId = capture([
    "aws",
    "ec2",
    "create-snapshot",
    "--volume-id",
    volumeId,
    "--description",
    `Bindersnap closed ${today}: the data volume, for reopening (docs/ops/hosting.md)`,
    "--tag-specifications",
    `ResourceType=snapshot,Tags=[{Key=Project,Value=${PROJECT}},{Key=Name,Value=${PROJECT}-data-closed},{Key=Hosting,Value=closed},{Key=ClosedOn,Value=${today}}]`,
    "--query",
    "SnapshotId",
    "--output",
    "text",
  ]);
  console.log(`Snapshot ${snapshotId} started.`);
  await waitFor(
    `${snapshotId} to complete`,
    () =>
      capture([
        "aws",
        "ec2",
        "describe-snapshots",
        "--snapshot-ids",
        snapshotId,
        "--query",
        "Snapshots[0].State",
        "--output",
        "text",
      ]) === "completed",
    60 * 60_000,
  );
  return snapshotId;
}

/** Terraform forgets the volume, so a closed apply never tries to destroy it. */
function forgetDataVolume(): void {
  terraformInitCompute();
  const address = dataVolumeAddress(
    capture(["terraform", `-chdir=${COMPUTE}`, "state", "list"]),
  );
  if (address) {
    run(["terraform", `-chdir=${COMPUTE}`, "state", "rm", address]);
  }
}

async function deleteVolume(volumeId: string): Promise<void> {
  await waitFor(
    `${volumeId} to be detached`,
    () => findDataVolume()?.state !== "in-use",
    15 * 60_000,
  );
  run(["aws", "ec2", "delete-volume", "--volume-id", volumeId]);
}

/** Starts a workflow and watches it to the end; throws if it fails. */
async function runWorkflow(workflow: string): Promise<void> {
  const started = new Date(Date.now() - 5_000).toISOString();
  run(["gh", "workflow", "run", workflow, "--ref", "main"]);
  let runId = "";
  await waitFor(
    `the ${workflow} run to start`,
    () => {
      const runs = JSON.parse(
        capture([
          "gh",
          "run",
          "list",
          "--workflow",
          workflow,
          "--event",
          "workflow_dispatch",
          "--limit",
          "5",
          "--json",
          "databaseId,createdAt",
        ]),
      ) as { databaseId: number; createdAt: string }[];
      const mine = runs.find((entry) => entry.createdAt >= started);
      runId = mine ? String(mine.databaseId) : "";
      return runId !== "";
    },
    3 * 60_000,
    5_000,
  );
  run(["gh", "run", "watch", runId, "--exit-status"]);
}

// ---------- The commands ----------

async function status(): Promise<void> {
  const instance = tryCapture(["aws", "sts", "get-caller-identity"])
    ? findInstance()
    : undefined;
  const volume = instance === undefined ? undefined : findDataVolume();
  const snapshot = instance === undefined ? undefined : closedSnapshot();
  const show = (value: unknown) =>
    value === undefined ? "unknown (no AWS credentials)" : value;
  console.log(`HOSTING variable:   ${githubHosting()}`);
  console.log(
    `Instance:           ${show(instance === null ? "none" : instance && `${instance.id} (${instance.state})`)}`,
  );
  console.log(
    `Data volume:        ${show(volume === null ? "none" : volume && `${volume.id} (${volume.state})`)}`,
  );
  console.log(
    `Closing snapshot:   ${show(snapshot === null ? "none" : snapshot && `${snapshot.SnapshotId} (${snapshot.StartTime})`)}`,
  );
  console.log(`${HEALTHZ_URL}: ${await healthz()}`);
}

async function close(yes: boolean): Promise<void> {
  preflight();
  confirm(
    "This closes Bindersnap: nobody can sign in, the host is snapshotted and deleted.",
    yes,
  );

  step("1. HOSTING=closed: the closed page and a quiet uptime Worker");
  setGithubHosting("closed");
  redeployEdge();

  const instance = findInstance();
  const volume = findDataVolume();

  if (instance?.state === "running") {
    step(`2. Stopping the stack on ${instance.id}`);
    stopStack(instance.id);
  } else {
    step("2. No running host: nothing to stop");
  }

  let snapshotId: string | null = null;
  if (volume) {
    step(`3. Snapshotting ${volume.id}`);
    snapshotId = await snapshotVolume(volume.id);
  } else {
    const earlier = closedSnapshot();
    if (!earlier) {
      throw new Error(
        "There is no data volume and no closing snapshot. Stopping: find the data first (docs/ops/restore.md).",
      );
    }
    step(`3. No data volume: ${earlier.SnapshotId} already holds the data`);
  }

  step("4. Terraform: no instance, no data volume");
  forgetDataVolume();
  applyAll("closed");

  if (volume) {
    step(`5. Deleting ${volume.id}; ${snapshotId} is the copy`);
    await deleteVolume(volume.id);
  }

  step("Closed");
  console.log(
    [
      "app.bindersnap.com shows the closed page once static-site.yml finishes.",
      "Addresses people leave arrive as `waitlist` issues in the feedback repository.",
      `The data is in ${snapshotId ?? closedSnapshot()?.SnapshotId}. Reopen with: bun run hosting hosted`,
    ].join("\n"),
  );
}

async function open(yes: boolean): Promise<void> {
  preflight();
  const instance = findInstance();
  const volume = findDataVolume();

  if (volume && !instance) {
    // Terraform has already forgotten it: a close that stopped half way.
    throw new Error(
      `${volume.id} is still here with no host: a close stopped half way. Finish it with \`bun run hosting closed\` (it snapshots the volume first), then reopen.`,
    );
  }
  const snapshot = volume ? null : closedSnapshot();
  if (!volume && !snapshot) {
    throw new Error(
      "No data volume and no Hosting=closed snapshot to build one from. See docs/ops/restore.md.",
    );
  }
  confirm(
    snapshot
      ? `This reopens Bindersnap: a new host, its data from ${snapshot.SnapshotId} (${snapshot.StartTime}).`
      : `The host ${instance!.id} is already here; this sets HOSTING=hosted and deploys.`,
    yes,
  );
  const fromSnapshot = snapshot?.SnapshotId;

  if (fromSnapshot) {
    step("1. Terraform: an instance, and a data volume from the snapshot");
    applyAll("hosted", fromSnapshot);
  } else {
    step("1. The host is already here: nothing for Terraform to build");
  }
  const host = findInstance();
  if (!host) throw new Error("Terraform applied, but there is no instance.");

  step(`2. Waiting for ${host.id} to answer Session Manager`);
  await waitFor(
    `${host.id} online`,
    () =>
      tryCapture([
        "aws",
        "ssm",
        "describe-instance-information",
        "--filters",
        `Key=InstanceIds,Values=${host.id}`,
        "--query",
        "InstanceInformationList[0].PingStatus",
        "--output",
        "text",
      ]) === "Online",
    15 * 60_000,
  );

  step("3. HOSTING=hosted, and the deploy, watched to the end");
  setGithubHosting("hosted");
  await runWorkflow("deploy-pyinfra.yml");

  step("4. The site and the uptime Worker");
  redeployEdge();
  await waitFor(
    `${HEALTHZ_URL} to answer 200`,
    async () => (await healthz()) === "200",
    10 * 60_000,
  );

  step("Open");
  console.log(
    [
      "app.bindersnap.com is the app again once static-site.yml finishes.",
      fromSnapshot
        ? `Sign in and check a binder. When it is right, ${fromSnapshot} can be deleted; the hourly snapshots take over.`
        : "",
      "Write to the people in the feedback repository's `waitlist` issues.",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

if (import.meta.main) {
  try {
    const { command, yes } = parseCommand(process.argv.slice(2));
    if (command === "status") await status();
    else if (command === "closed") await close(yes);
    else await open(yes);
  } catch (error) {
    console.error(
      `\n${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}
