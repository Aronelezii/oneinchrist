/**
 * Crawls the running site and verifies that every internal link resolves
 * (HTTP 200) and that every in-page anchor (#id) exists on its target page.
 *
 * Usage: node scripts/check-links.mjs [baseUrl]   (default http://localhost:3000)
 */
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const queue = ["/"];
const pages = new Map(); // path -> { status, ids:Set, links:[] }
const problems = [];

const attr = (html, name) =>
  [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, "g"))].map((m) => m[1]);

while (queue.length) {
  const path = queue.shift();
  if (pages.has(path)) continue;
  const res = await fetch(base + path, { redirect: "manual" });
  const html = res.status === 200 ? await res.text() : "";
  const ids = new Set(attr(html, "id"));
  const links = attr(html, "href")
    .filter((h) => h.startsWith("/") && !h.startsWith("//") && !h.startsWith("/_next"))
    .map((h) => h.replace(/&amp;/g, "&"));
  pages.set(path, { status: res.status, ids, links });
  if (res.status !== 200) problems.push(`${path} -> HTTP ${res.status}`);
  for (const link of links) {
    const [p] = link.split("#");
    if (p && !pages.has(p) && !/\.(svg|png|ico|xml|txt|webmanifest)$/.test(p) && !p.includes("opengraph-image")) {
      queue.push(p);
    }
  }
}

for (const [path, { links }] of pages) {
  for (const link of links) {
    const [p, hash] = link.split("#");
    const target = pages.get(p || path);
    if (hash && target && !target.ids.has(hash)) problems.push(`${path}: missing anchor ${link}`);
  }
}

console.log(`Checked ${pages.size} pages:`, [...pages.keys()].join(", "));
if (problems.length) {
  console.log("Problems:\n" + problems.map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log("All internal links and anchors resolve.");
