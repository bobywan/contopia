import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";
import { bumpOf, nextVersion, parseSubject, renderRelease } from "../../scripts/lib/release.js";

const script = path.resolve(process.cwd(), "scripts/release.js");

describe("parseSubject", () => {
  it("lit le type, la portée et la description", () => {
    expect(parseSubject("feat(dashboard): ajoute la recherche")).toMatchObject({
      type: "feat",
      scope: "dashboard",
      breaking: false,
      description: "ajoute la recherche",
    });
  });

  it("reconnaît un changement cassant par ! ou par le corps", () => {
    expect(parseSubject("fix!: change le format").breaking).toBe(true);
    expect(parseSubject("fix: x", "BREAKING CHANGE: oui").breaking).toBe(true);
  });

  it("laisse le type vide pour un message libre", () => {
    expect(parseSubject("Update agent").type).toBeNull();
  });
});

describe("bumpOf", () => {
  const c = (subject: string, body = "") => parseSubject(subject, body);

  it("choisit le plus haut niveau", () => {
    expect(bumpOf([c("fix: a"), c("feat: b")])).toBe("minor");
    expect(bumpOf([c("fix: a"), c("feat!: b")])).toBe("major");
    expect(bumpOf([c("fix: a"), c("perf: b"), c("refactor: c")])).toBe("patch");
  });

  it("ne publie rien pour docs, tests, ci, chore, style, build ou message libre", () => {
    expect(bumpOf([c("docs: a"), c("test: b"), c("ci: c"), c("chore: d")])).toBeNull();
    expect(bumpOf([c("style: a"), c("build: b"), c("Update agent")])).toBeNull();
    expect(bumpOf([])).toBeNull();
  });
});

describe("nextVersion", () => {
  it("incrémente selon le niveau", () => {
    expect(nextVersion("1.1.0", "patch")).toBe("1.1.1");
    expect(nextVersion("1.1.4", "minor")).toBe("1.2.0");
    expect(nextVersion("1.4.2", "major")).toBe("2.0.0");
  });
});

describe("rendu", () => {
  const commits = [
    { ...parseSubject("feat(dashboard): recherche globale"), hash: "aaaaaaa", pr: 57 },
    { ...parseSubject("fix: corrige le <b>tri"), hash: "bbbbbbb", pr: null },
    { ...parseSubject("docs: met à jour le guide"), hash: "ccccccc", pr: 58 },
    { ...parseSubject("Update agent"), hash: "ddddddd", pr: null },
  ];

  it("groupe par section dans un ordre fixe", () => {
    const text = renderRelease({
      version: "1.2.0",
      date: "2026-11-15",
      commits,
      compareUrl: "https://example.test/compare/v1.1.0...v1.2.0",
      repoUrl: "https://example.test",
    });
    expect(
      text.startsWith("## [1.2.0](https://example.test/compare/v1.1.0...v1.2.0) - 2026-11-15"),
    ).toBe(true);
    expect(text.indexOf("### Nouveautés")).toBeLessThan(text.indexOf("### Corrections"));
    expect(text.indexOf("### Corrections")).toBeLessThan(text.indexOf("### Documentation"));
    expect(text).toContain(
      "- **dashboard** : recherche globale ([#57](https://example.test/pull/57))",
    );
    expect(text).toContain("- corrige le <b>tri (`bbbbbbb`)");
    expect(text).toContain("### Autres");
  });
});

describe("scripts/release.js", () => {
  let dir: string;

  function git(...args: string[]) {
    return execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  }

  function commit(file: string, message: string) {
    writeFileSync(path.join(dir, file), message);
    git("add", file);
    git("commit", "-m", message);
  }

  function merge(branch: string, pr: number) {
    git("merge", "--no-ff", branch, "-m", `Merge pull request #${pr} from owner/${branch}`);
  }

  function run(...args: string[]) {
    return spawnSync("node", [script, "--repo", dir, ...args], { encoding: "utf8" });
  }

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), "release-"));
    git("init", "-b", "main");
    git("config", "user.email", "t@example.test");
    git("config", "user.name", "test");
    git("remote", "add", "origin", "https://github.com/owner/repo.git");
    commit("a.txt", "feat: socle");
    git("tag", "-a", "v1.0.0", "-m", "v1.0.0");

    git("checkout", "-b", "feat/un");
    commit("b.txt", "feat(site): première fonction");
    commit("c.txt", "test: couvre la fonction");
    git("checkout", "main");
    merge("feat/un", 1);

    git("checkout", "-b", "docs/deux");
    commit("d.txt", "docs: précise le guide");
    git("checkout", "main");
    merge("docs/deux", 2);

    git("checkout", "-b", "fix/trois");
    commit("e.txt", "fix: corrige un bug");
    git("checkout", "main");
    merge("fix/trois", 3);
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("simule sans rien écrire par défaut", () => {
    const result = run();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("v1.1.0");
    expect(result.stdout).toContain("v1.1.1");
    expect(git("tag", "-l")).toBe("v1.0.0");
  });

  it("pose un tag par fusion publiable, au bon niveau, et rien pour la doc seule", () => {
    const result = run("--tag");
    expect(result.status).toBe(0);
    expect(git("tag", "-l", "--sort=v:refname").split("\n")).toEqual([
      "v1.0.0",
      "v1.1.0",
      "v1.1.1",
    ]);
    expect(git("rev-parse", "v1.1.1^{commit}")).toBe(git("rev-parse", "HEAD"));
    expect(git("cat-file", "-t", "v1.1.0")).toBe("tag");
  });

  it("est idempotent", () => {
    run("--tag");
    const again = run("--tag");
    expect(again.status).toBe(0);
    expect(git("tag", "-l")).toBe("v1.0.0\nv1.1.0\nv1.1.1");
  });

  it("affiche les notes d'un tag", () => {
    run("--tag");
    const result = run("--notes", "v1.1.1");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("corrige un bug");
    expect(result.stdout).not.toContain("première fonction");
  });
});
