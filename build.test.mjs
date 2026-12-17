import test from "node:test";
import assert from "node:assert/strict";
import { catalog, render } from "./build.mjs";
const repo = {
  name: "butter-paper",
  owner: { login: "1008ism" },
  private: false,
  visibility: "public",
};
const ok = (rows) => ({ ok: true, json: async () => rows });
test("only confirmed public owned projects survive pagination", async () => {
  const rows = [
    { ...repo, name: "hidden", private: true },
    { ...repo, name: "internal", visibility: "private" },
    { ...repo, name: "third-party", owner: { login: "another" } },
    { ...repo, name: "unknown", visibility: undefined },
  ];
  const results = await catalog(async (url) =>
    ok(
      url.endsWith("page=1")
        ? Array(96).fill(repo).concat(rows)
        : [
            {
              ...repo,
              name: "another-project",
              description: "</script><script>bad()",
            },
          ],
    ),
  );
  assert.deepEqual(
    results.map((r) => r.slug),
    ["butter-paper", "another-project"],
  );
  const page = render(results);
  assert.match(page, /Practice typing/);
  assert.equal(page.split("</script>").length, 1);
  assert.doesNotMatch(page, /Private preview/);
});
test("errors stop deployment", async () => {
  await assert.rejects(
    catalog(async () => ({ ok: false, status: 403 })),
    /403/,
  );
});
test("an empty public list contains no guides", () =>
  assert.doesNotMatch(render([]), /Butter Paper/));
test("private projects have names and descriptions but no links", () => {
  const page = render(
    [repo].map((r) => ({
      slug: r.name,
      entry: ["Butter Paper", "Practice typing"],
    })),
  );
  const privateSection = page.split("<section>")[2].split("</section>")[0];
  assert.match(privateSection, /<strong>BookTok<\/strong>/);
  assert.doesNotMatch(privateSection, /href|https?:|<a\b/);
  assert.match(page, /github.com\/1008ism\/butter-paper/);
});
test("the wiki never lists itself, even with a public description", async () => {
  const rows = await catalog(async () =>
    ok([{ ...repo, name: "1008ism-wiki", description: "Our projects" }, repo]),
  );
  assert.deepEqual(
    rows.map(({ slug }) => slug),
    ["butter-paper"],
  );
});
