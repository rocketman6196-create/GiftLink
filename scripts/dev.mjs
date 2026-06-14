import { spawn } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const commands = [
  ["run", "dev", "--prefix", "server"],
  ["run", "dev", "--prefix", "client"]
];

const children = commands.map((args) => {
  const child = spawn(npm, args, { stdio: "inherit", shell: false });
  child.on("exit", (code) => {
    if (code && code !== 0) process.exitCode = code;
  });
  return child;
});

function shutdown() {
  for (const child of children) child.kill();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
