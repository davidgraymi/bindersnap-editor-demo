# Hosted or closed

Bindersnap runs in one of two states, and one command moves it between them:

```bash
bun run hosting status    # where things stand
bun run hosting closed    # close it
bun run hosting hosted    # reopen it
```

|                      | Hosted                          | Closed                                                                                |
| -------------------- | ------------------------------- | ------------------------------------------------------------------------------------- |
| `app.bindersnap.com` | the app                         | the "coming soon" page at every address: an early-access form, no sign-in             |
| `bindersnap.com`     | as it is                        | every page, a "coming soon" line; no Sign in, trial buttons become "Get early access" |
| "Email it to me"     | on templates, manuals and tools | gone (the API that sends it is off)                                                   |
| The EC2 host         | running                         | none                                                                                  |
| The data volume      | attached                        | a snapshot tagged `Hosting=closed`                                                    |
| Pushes to `main`     | deploy                          | build and test; the deploy job is skipped                                             |
| Uptime Worker        | checks `/healthz` every minute  | runs, checks nothing                                                                  |

## The switch

One repository variable, **`HOSTING`** (`hosted` or `closed`; unset is
`hosted`), and everything reads it:

- `static-site.yml` builds with `BUN_PUBLIC_HOSTING`: closed, `dist/app` is
  `apps/closed` instead of the app, and the site leaves out its ways in
  (`apps/site/hosting.ts`).
- `deploy-pyinfra.yml` skips its deploy job.
- `uptime-worker.yml` deploys the Worker with `HOSTING`, and it checks nothing
  while closed.
- `terraform-drift.yml` plans in that state, so a closed account is not
  drift.
- `infra/apply-all.sh` reads it (or `HOSTING` exported) and passes
  `hosted = false` to `infra/compute`: no instance, no data volume, and no
  host or snapshot alarms in `infra/monitoring`.

Never flip the variable by hand. `bun run hosting` does it in the order that
keeps the data: the site first, the host last.

## Before you run it

From a checkout of `main`, with:

- `gh` signed in, with rights to set repository variables and run workflows
- AWS credentials for the account (`aws login`)
- `terraform`, and `infra/state/backend.hcl` and each module's
  `terraform.tfvars`, as for `infra/apply-all.sh`
- `CLOUDFLARE_API_TOKEN`, `STRIPE_API_KEY` (live) and `STRIPE_TEST_API_KEY`
  exported: `apply-all.sh` applies every module, and the script refuses to
  start without them rather than stop half way

It asks you to type `yes` before it changes anything; `--yes` skips that.

## Closing

`bun run hosting closed`:

1. Sets `HOSTING=closed` and runs `static-site.yml` and `uptime-worker.yml`. A
   few minutes later nobody can sign in, so nothing writes.
2. Stops the stack on the host over Session Manager.
3. Snapshots the data volume, tagged `Project=bindersnap`, `Hosting=closed`.
   The snapshot holds everything: Gitea's database and every repository. It
   waits for the snapshot to complete.
4. Takes the volume out of `infra/compute`'s state (its `prevent_destroy`
   still guards it against any plain apply), then runs `infra/apply-all.sh`
   closed: the instance, its root disk and the host alarms go.
5. Deletes the detached volume.

What stays, so reopening is quick: IAM roles, SSM parameters (every secret),
the S3 buckets (Terraform state, Litestream, CloudTrail), the KMS key, SES,
GuardDuty, the budget, the GitHub deploy role, the Cloudflare tunnel and DNS,
the Stripe catalog, and the Workers. Litestream's copy and the restic copy in
R2 stay as they were at closing.

**What closed costs.** No instance, no volumes, no public IPv4. Left over: the
KMS key (about $1 a month), the closing snapshot and the DLM snapshots taken
before it (billed for the data in them, cents a month at today's size), S3
storage, CloudTrail and GuardDuty on an idle account, and one CloudWatch alarm.
Expect $2–3 a month. Cloudflare and GitHub are on free plans. The domain
renews once a year as always.

**The people who want it** fill in the early-access form. Visitors see
"coming soon", never "closed": the page leads with the problem Bindersnap
solves and asks them to be first to know. Each address
opens an issue labelled `waitlist` in the private feedback repository
(`services/feedback/src/waitlist.ts`); GitHub emails you about each one. The
count of open `waitlist` issues is the demand. The Privacy Policy (sections 3,
5 and 8) calls it the early-access list and says what happens to an address:
kept until you write to say Bindersnap is open, then deleted.

## Reopening

`bun run hosting hosted`:

1. Runs `infra/apply-all.sh` hosted, with `DATA_VOLUME_SNAPSHOT_ID` set to the
   newest `Hosting=closed` snapshot: a new instance (the newest Amazon Linux
   2023), and a data volume built from the snapshot.
2. Waits for the instance to answer Session Manager.
3. Sets `HOSTING=hosted`, runs `deploy-pyinfra.yml` and watches it: the
   deploy configures the new host from nothing, as it would any host.
4. Runs `static-site.yml` and `uptime-worker.yml`, then waits for
   `https://api.bindersnap.com/healthz` to answer 200.

Then sign in and open a binder. Write to everybody in the `waitlist` issues
and close them. Once the host has run for a day and its hourly snapshots are
in, the closing snapshot can be deleted.

## When it stops half way

Every step looks before it acts, so run the same command again. The one case
it will not guess at: a data volume still there with no host means a close
stopped after Terraform forgot the volume. `bun run hosting hosted` refuses;
`bun run hosting closed` finishes the close (it snapshots that volume first),
and then you can reopen.

`infra/apply-all.sh` refuses to apply hosted when `infra/compute` has no data
volume in its state and no `DATA_VOLUME_SNAPSHOT_ID`: that apply would build
the host around an empty disk.

## Trying the closed build locally

```bash
BUN_PUBLIC_HOSTING=closed bun run build   # dist/app is the closed page
BUN_PUBLIC_HOSTING=closed bun run dev:app # the closed page on APP_PORT
```

Locally the closed page has no feedback URL unless `BUN_PUBLIC_FEEDBACK_URL`
is set, and says to email instead.
