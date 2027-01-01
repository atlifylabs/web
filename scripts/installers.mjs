import { readFileSync } from "node:fs";
import versions from "../shared/releases.json" with { type: "json" };
import pins from "../shared/installers.json" with { type: "json" };

export const apps = ["tavle", "skriv", "lytt", "heim"];
const platforms = {
  "linux-x86_64.tar.gz": "Linux:x86_64",
  "linux-aarch64.tar.gz": "Linux:aarch64|Linux:arm64",
  "macos-arm64.dmg": "Darwin:arm64",
  "macos-arm64.tar.gz": "Darwin:arm64",
};

function targets(app) {
  return app === "heim" ? ["linux-x86_64.tar.gz", "linux-aarch64.tar.gz", "macos-arm64.tar.gz"]
    : ["linux-x86_64.tar.gz", "macos-arm64.dmg"];
}

export function releasePins(app, tag, assets) {
  return Object.fromEntries(targets(app).map(platform => {
    const name = `${app}-${tag.slice(1)}-${platform}`;
    const asset = assets.find(a => a.name === name);
    if (!/^sha256:[0-9a-f]{64}$/.test(asset?.digest)) throw new Error(`Missing verified digest for ${name}`);
    return [platform, asset.digest.slice(7)];
  }));
}

export function installer(app) {
  if (!apps.includes(app) || !/^v\d+\.\d+\.\d+$/.test(versions[app])) throw new Error("Unknown release");
  const template = readFileSync(new URL("./install.sh", import.meta.url), "utf8");
  const branches = targets(app).map(target => {
    const sha = pins[app]?.[versions[app]]?.[target];
    if (!/^[0-9a-f]{64}$/.test(sha)) throw new Error(`Run npm run releases:sync for ${app}`);
    return `    ${platforms[target]}) platform=${target}; expected=${sha} ;;`;
  });
  return template.replace("@APP@", app).replace("@NAME@", app[0].toUpperCase() + app.slice(1))
    .replace("@VERSION@", versions[app].slice(1)).replace("@PLATFORMS@", branches.join("\n"));
}
