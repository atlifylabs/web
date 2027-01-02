import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { ALL_PRODUCTS, CAPTURE_SIZE, PRODUCT_BY_SLUG } from "../src/lib/catalog.ts";

const root = new URL("../public/media/", import.meta.url);

function checkCapture(path, theme, surface) {
  const { data, width, height } = PNG.sync.read(readFileSync(new URL(path, root)));
  assert.deepEqual({ width, height }, CAPTURE_SIZE[surface], path);
  // A dimmed desktop behind a settings dialog still has a lighter canvas in light mode.
  // Compare overall brightness so a white QR code on a dark phone remains valid.
  let total = 0;
  let light = 0;
  let dark = 0;
  for (let i = 0; i < data.length; i += 4) {
    const value = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (value < 64) dark++;
    if (value > 192) light++;
    total += value;
  }
  assert.ok(light && dark, `${path} lacks contrasting content`);
  const mean = total / (width * height);
  assert.ok(theme === "light" ? mean > 128 : mean < 128, `${path} looks like the wrong theme`);
}

test("product copy and media labels use phone roles across supported hardware", () => {
  for (const product of ALL_PRODUCTS) {
    assert.doesNotMatch(JSON.stringify(product), /\bkompakt\b/i, product.slug);
  }
});

test("Lytt and Tavle include static screenshots and multi-step demos", () => {
  for (const [slug, kind] of [["lytt", "sync"], ["tavle", "desktop"]]) {
    const { heroMedia, desktopShowcase, spotlights } = PRODUCT_BY_SLUG[slug];
    assert.ok(desktopShowcase?.image && spotlights?.length);
    assert.equal(heroMedia?.kind, kind);
    const desktops = new Set(heroMedia.frames.map((frame) => frame.desktop.light));
    assert.ok(desktops.size > 1);
  }
  const { deviceShowcase, heroMedia } = PRODUCT_BY_SLUG.lytt;
  assert.ok(deviceShowcase?.featured.length);
  assert.ok(new Set(heroMedia.frames.map((frame) => frame.phone.light)).size > 1);
});

test("every screenshot and demo frame has a matching native light and dark capture", () => {
  const paths = new Set();
  for (const product of ALL_PRODUCTS) {
    const checkPair = (image, surface = "phone") => {
      assert.match(image.light, new RegExp(`^/media/${product.slug}/[a-z0-9-]+-light\\.png$`));
      assert.equal(image.dark, image.light.replace(/-light\.png$/, "-dark.png"));
      for (const theme of ["light", "dark"]) {
        const path = image[theme].slice("/media/".length);
        if (paths.has(path)) continue;
        checkCapture(path, theme, surface);
        paths.add(path);
      }
    };

    if (product.desktopShowcase) checkPair(product.desktopShowcase.image, "desktop");
    for (const { shot } of product.spotlights ?? []) checkPair(shot.image, shot.surface ?? "desktop");
    for (const shot of product.deviceShowcase?.featured ?? []) checkPair(shot.image);
    for (const shot of product.deviceShowcase?.extra ?? []) checkPair(shot.image);
    const demo = product.heroMedia;
    if (demo) {
      assert.ok(demo.frames.length > 1);
      for (const frame of demo.frames) {
        assert.ok(frame.duration > 0);
        assert.ok(frame.label.trim());
        if (demo.kind !== "desktop") checkPair(frame.phone);
        if (demo.kind !== "phone") checkPair(frame.desktop, "desktop");
      }
    }
  }
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(fileURLToPath(root), join(entry.parentPath, entry.name)).replaceAll(sep, "/"));
  assert.ok(paths.size > 0);
  assert.deepEqual([...paths].sort(), files.sort(), "unreferenced showcase media");
});
