// Version shown in the settings: the tag CI puts (or will put) on this commit, see scripts/release.js.
import { execFileSync } from "node:child_process";

const REPO = "https://github.com/bobywan/contopia.git";
const isShallow = () => run("git", ["rev-parse", "--is-shallow-repository"]) === "true";
const run = (command, args) =>
  execFileSync(command, args, { encoding: "utf8", timeout: 60_000, stdio: "pipe" }).trim();

/** "v1.2.3", or null when git cannot tell: a build never fails for its version. */
export function appVersion() {
  try {
    // Vercel clones a few commits only, without tags.
    const shallow = isShallow();
    if (process.env.VERCEL || shallow) {
      run("git", [
        "fetch",
        "--tags",
        ...(shallow ? ["--unshallow"] : []),
        REPO,
        "+refs/heads/*:refs/remotes/release/*",
      ]);
    }
    // A truncated history would give a wrong number.
    if (isShallow()) throw new Error("shallow clone");
    const planned = run("node", ["scripts/release.js"]).match(/^v\d+\.\d+\.\d+(?= \()/gm);
    return planned?.at(-1) ?? run("git", ["describe", "--tags", "--abbrev=0", "--match", "v*"]);
  } catch (error) {
    console.warn("App version unknown:", error instanceof Error ? error.message : error);
    return null;
  }
}
