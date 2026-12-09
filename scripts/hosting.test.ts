import { describe, expect, test } from "bun:test";

import { dataVolumeAddress, newestSnapshot, parseCommand } from "./hosting";

describe("parseCommand", () => {
  test("status by default, and the words people reach for", () => {
    expect(parseCommand([])).toEqual({ command: "status", yes: false });
    expect(parseCommand(["closed"]).command).toBe("closed");
    expect(parseCommand(["close"]).command).toBe("closed");
    expect(parseCommand(["hosted", "--yes"])).toEqual({
      command: "hosted",
      yes: true,
    });
    expect(parseCommand(["reopen"]).command).toBe("hosted");
  });

  test("anything else is refused, not guessed", () => {
    expect(() => parseCommand(["delete"])).toThrow(/Unknown command/);
  });
});

describe("newestSnapshot", () => {
  test("picks the latest by start time", () => {
    expect(
      newestSnapshot([
        { SnapshotId: "snap-old", StartTime: "2026-11-01T00:00:00.000Z" },
        { SnapshotId: "snap-new", StartTime: "2026-12-09T00:00:00.000Z" },
      ])?.SnapshotId,
    ).toBe("snap-new");
    expect(newestSnapshot([])).toBeNull();
  });
});

describe("dataVolumeAddress", () => {
  test("finds the volume before and after it had a count", () => {
    expect(dataVolumeAddress("aws_instance.app\naws_ebs_volume.data\n")).toBe(
      "aws_ebs_volume.data",
    );
    expect(dataVolumeAddress("aws_ebs_volume.data[0]")).toBe(
      "aws_ebs_volume.data[0]",
    );
    expect(dataVolumeAddress("aws_volume_attachment.data[0]")).toBeNull();
  });
});
