import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const { output } = await build({
  root: fileURLToPath(new URL("../", import.meta.url)),
  logLevel: "silent",
  build: { write: false },
});
const page = output.find((file) => file.fileName === "index.html")?.source;
assert.equal(typeof page, "string", "The production build includes index.html");

const cards = [
  ...page.matchAll(
    /<article class="project-card [^"]+">([\s\S]*?)<\/article>/g,
  ),
];
const projects = new Map([
  ["https://espanolfaster.online/", "espanol-faster.svg"],
  ["https://wax-sync.app/", "wax-sync.svg"],
  ["https://caromz.com/", "caromz.svg"],
  ["https://720degrees.win/", "720-degrees.svg"],
]);

test("the production page includes all components and their CSS", () => {
  const sections = [
    "site-header",
    "hero-section",
    "work-section",
    "experience-section",
    "about-section",
    "contact-section",
    "site-footer",
  ];
  assert.deepEqual(
    Array.from(
      page.matchAll(/<(?:header|section|footer)\b[^>]*\bclass="([\w-]+)/g),
      ([, name]) => name,
    ),
    sections,
  );
  assert.doesNotMatch(page, /<!-- component:/);

  const css = output.find((file) => file.fileName.endsWith(".css"));
  assert.ok(css);
  assert.ok(page.includes(`href="/${css.fileName}"`));
  for (const section of sections) {
    assert.ok(css.source.includes(`.${section}`), `Missing CSS for ${section}`);
  }
});

test("all four live sites have distinct project cards and local cover art", async () => {
  const links = [];

  for (const [, card] of cards) {
    const link = card.match(/<h3>\s*<a\b[^>]*\shref="([^"]+)"/)?.[1];
    const art = card.match(/<img\b[^>]*\ssrc="\/projects\/([^"]+)"/)?.[1];
    assert.ok(link && projects.has(link), `Unexpected project link: ${link}`);
    assert.equal(art, projects.get(link));
    const image = await readFile(
      new URL(`../public/projects/${art}`, import.meta.url),
      "utf8",
    );
    assert.match(image, /<svg\b/);
    links.push(link);
  }

  assert.equal(links.length, projects.size);
  assert.deepEqual(new Set(links), new Set(projects.keys()));
});

test("portfolio navigation links point to real page sections", () => {
  const nav = page.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav);
  const anchors = [...nav.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(anchors, ["work", "experience", "about", "contact"]);
  const sectionIds = [...page.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(
    ([, id]) => id,
  );
  for (const id of anchors)
    assert.ok(sectionIds.includes(id), `Missing section: ${id}`);
});

test("hero portrait uses local responsive images and descriptive alt text", async () => {
  const portrait = page.match(
    /<figure class="hero-portrait">([\s\S]*?)<\/figure>/,
  )?.[1];
  assert.ok(portrait);
  assert.match(portrait, /\balt="[^"]+"/);
  const src = portrait.match(/\bsrc="([^"]+)"/)?.[1];
  const candidates = portrait
    .match(/\bsrcset="([^"]+)"/)?.[1]
    .split(",")
    .map((item) => item.trim().split(/\s+/)[0]);
  assert.equal(candidates?.length, 2);
  assert.ok(candidates.includes(src));
  for (const path of candidates) {
    assert.match(path, /^\/hero-portrait-\d+\.webp$/);
    const bytes = await readFile(new URL(`../public${path}`, import.meta.url));
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
});
