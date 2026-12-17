"use strict";

const path = require("path");
const { spawnSync } = require("child_process");

const frontendRoot = path.resolve(__dirname, "..");
const buildScript = require.resolve("react-scripts/scripts/build");
const destination = path.resolve(frontendRoot, "../../deploy/public");

const build = spawnSync(process.execPath, [buildScript], {
  cwd: frontendRoot,
  env: { ...process.env, BUILD_PATH: destination },
  stdio: "inherit",
});

if (build.error) {
  throw build.error;
}

process.exitCode = build.status === null ? 1 : build.status;
