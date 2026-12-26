import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("guarantee list", () => {
  it("docs/guarantees.md matches the Guarantee comments", () => {
    const done = spawnSync("python3", [".claude/scripts/guarantees.py", "list", "--check"], { encoding: "utf8" });
    expect(done.status, done.stderr).toBe(0);
  });
});
