import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const read = (file) => readFileSync(file, "utf8");
const articles = JSON.parse(read("articles.json"));
export async function catalog(request = fetch) {
  const result = new Map();
  for (let page = 1; ; page++) {
    const response = await request(
      "https://api.github.com/users/1008ism/repos?type=owner&sort=full_name&per_page=100&page=" +
        page,
      {
        headers: { "User-Agent": "1008ism-wiki" },
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) throw Error("GitHub returned " + response.status);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw Error("Invalid GitHub response");
    for (const r of rows) {
      if (
        r.private !== false ||
        r.visibility !== "public" ||
        r.owner?.login?.toLowerCase() !== "1008ism" ||
        !/^[-.\w]+$/.test(r.name) ||
        [".", ".."].includes(r.name)
      )
        continue;
      const curated = Object.hasOwn(articles, r.name) ? articles[r.name] : null;
      if (!curated && !r.description?.trim()) continue;
      result.set(r.name, {
        slug: r.name,
        entry: curated || [r.name, r.description.trim()],
      });
    }
    if (rows.length < 100) return [...result.values()];
  }
}
export function render(items) {
  items.sort((a, b) => a.entry[0].localeCompare(b.entry[0]));
  const escape = (text) =>
    text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const list = items
    .map(
      ({ slug, entry: [name, line] }) =>
        `<li><a href="https://github.com/1008ism/${encodeURIComponent(slug)}">${escape(name)}</a><span>${escape(line)}</span></li>`,
    )
    .join("\n");
  const unlinked = JSON.parse(read("unlinked.json"));
  const plain = unlinked
    .map(
      ([name, line]) =>
        `<li><strong>${escape(name)}</strong><span>${escape(line)}</span></li>`,
    )
    .join("\n");
  return read("template.html")
    .replace("TOTAL_COUNT", String(items.length + unlinked.length))
    .replace("PUBLIC_COUNT", String(items.length))
    .replace("PRIVATE_COUNT", String(unlinked.length))
    .replace(/PROJECT_LIST|UNLINKED_LIST/g, (key) =>
      key === "PROJECT_LIST" ? list : plain,
    );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (process.argv[2] === "--preview") {
    const entries = articles;
    writeFileSync(
      "preview.html",
      render(Object.entries(entries).map(([slug, entry]) => ({ slug, entry }))),
    );
  } else {
    const items = await catalog();
    mkdirSync("dist", { recursive: true });
    writeFileSync("dist/index.html", render(items));
    writeFileSync("dist/CNAME", "1008ism.wiki\n");
    console.log(items.length, "public repositories");
  }
}
