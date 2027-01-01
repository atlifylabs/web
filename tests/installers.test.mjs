import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { apps, installer, releasePins } from "../scripts/installers.mjs";
import { PRODUCT_BY_SLUG } from "../src/lib/catalog.ts";

for (const app of apps) {
  test(`${app} install command matches the published catalog`, () => {
    const script = installer(app);
    const product = PRODUCT_BY_SLUG[app];
    assert.equal(product.installer, `https://www.atlify.com/${app}.sh`);
    assert.ok(script.includes(`version='${product.latestRelease.version.slice(1)}'`));
    assert.equal(spawnSync("bash", ["-n"], { input: script }).status, 0);
    assert.throws(() => releasePins(app, "v1.0.0", []), /Missing verified digest/);
  });
}

test("installer stops before writes on unsupported platforms and corrupted downloads", () => {
  const root = mkdtempSync(join(tmpdir(), "atlify-install-"));
  try {
    const run = (arch) => spawnSync("bash", [], {
      input: installer("tavle"), encoding: "utf8",
      env: { PATH: `${root}:/usr/bin:/bin`, HOME: root, TMPDIR: root, ARCH: arch },
    });
    writeFileSync(join(root, "uname"), '#!/bin/sh\nif [ "$1" = -s ]; then echo Linux; else echo "$ARCH"; fi\n', { mode: 0o755 });
    writeFileSync(join(root, "curl"), '#!/bin/sh\nwhile [ "$1" != -o ]; do shift; done\nprintf invalid > "$2"\n', { mode: 0o755 });
    assert.match(run("armv7l").stderr, /No Tavle binary/);
    assert.match(run("x86_64").stderr, /SHA-256 mismatch/);
    assert.equal(existsSync(join(root, ".local")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
