import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const hook = resolve(".claude/hooks/check-dev-server.sh");
const home = mkdtempSync(join(tmpdir(), "dev-hook-"));
mkdirSync(join(home, "site/node_modules"), { recursive: true });
writeFileSync(join(home, "site/package.json"), "{}");
afterAll(() => rmSync(home, { recursive: true }));

const run = (command: string) =>
  spawnSync("bash", [hook], {
    input: JSON.stringify({ cwd: home, tool_input: { command } }),
    env: { ...process.env, HOME: home },
    encoding: "utf8",
  }).status;

describe("check-dev-server hook", () => {
  const start = "CF_REMOTE_BINDINGS=false npx astro dev";

  it.each(["~/site", "$HOME/site", `${home}/site`, "site"])("finds the directory given as %s", (dir) => {
    expect(run(`cd ${dir} && ${start}`)).toBe(0);
  });

  it("blocks a directory without package.json", () => {
    expect(run(`cd ~/none && ${start}`)).toBe(2);
  });
});
