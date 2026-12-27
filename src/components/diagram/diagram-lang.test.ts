import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Without en, diagram parts output only Japanese and raise no error. Forgetting English in an md-and-up diagram would just
// mix Japanese into the English view unnoticed, so catch it here. Below-md diagrams are Japanese only (MainLayout), so they must not have English
const DIAGRAM_DIRS = ["src/components/services", "src/components/workflow"];
// DgText, DgNode, DgLane, and the aliases used in DevDiagram
const PARTS = /<(DgText|N|Lane)\s[\s\S]*?\/>/g;

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : name.endsWith(".astro") ? [path] : [];
  });

// Split at each <svg; one whose opening tag has md:hidden counts as a below-md diagram
const svgs = DIAGRAM_DIRS.flatMap(walk).flatMap((file) =>
  readFileSync(file, "utf8")
    .split(/(?=<svg[\s\n])/)
    .slice(1)
    .map((chunk) => ({
      file,
      mobile: /md:hidden/.test(chunk.slice(0, chunk.indexOf(">"))),
      parts: [...chunk.matchAll(PARTS)].map((m) => ({ name: m[1], tag: m[0] })),
    }))
    .filter((svg) => svg.parts.length > 0),
);

const missingEn = (name: string, tag: string) => {
  const has = (attr: string) => new RegExp(`\\s${attr}=`).test(tag);
  const lacks = [];
  if (!has("en")) lacks.push("en");
  if ((name === "N" && has("subJa")) || name === "Lane") if (!has("subEn")) lacks.push("subEn");
  return lacks;
};

describe("diagram languages", () => {
  it("has both md-and-up and below-md diagrams", () => {
    expect(svgs.some((s) => s.mobile)).toBe(true);
    expect(svgs.some((s) => !s.mobile)).toBe(true);
  });

  it("all text in md-and-up diagrams has English", () => {
    const hits = svgs
      .filter((s) => !s.mobile)
      .flatMap((s) =>
        s.parts.flatMap(({ name, tag }) => {
          const lacks = missingEn(name, tag);
          return lacks.length ? [`${s.file}: missing ${lacks.join(",")} in ${tag.replace(/\s+/g, " ")}`] : [];
        }),
      );
    expect(hits).toEqual([]);
  });

  it("text in below-md diagrams has no English", () => {
    const hits = svgs
      .filter((s) => s.mobile)
      .flatMap((s) =>
        s.parts.filter(({ tag }) => /\s(en|subEn)=/.test(tag)).map(({ tag }) => `${s.file}: ${tag.replace(/\s+/g, " ")}`),
      );
    expect(hits).toEqual([]);
  });
});
