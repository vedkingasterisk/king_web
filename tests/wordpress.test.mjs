import { test } from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";
const { cleanArticle, rewriteAssets } = await tsImport(
  "../server/wordpress/html.ts",
  import.meta.url,
);
const { approvedURL } = await tsImport(
  "../server/wordpress/files.ts",
  import.meta.url,
);
test("Article sanitation retains document structure and strips active markup", () => {
  const clean = cleanArticle(
    '<h2 id="a">A</h2><table><tr><td colspan="2">B</td></tr></table><script>bad()</script><a href="javascript:x()" onclick="bad()">link</a><iframe src="https://example.test"></iframe>',
  );
  assert.match(clean, /<h2 id="a">A<\/h2>/);
  assert.match(clean, /colspan="2"/);
  assert.doesNotMatch(clean, /iframe|bad\(|javascript:|onclick|<script/);
});
test("Media references must resolve through the imported media library", () => {
  const input =
    '<img src="/wp-media/abcd" alt="A &amp; B"><video src="/wp-media/efff"></video>';
  const out = rewriteAssets(input, (id, type) => "/" + type + "/" + id);
  assert.match(out, /src="\/img\/abcd"/);
  assert.match(out, /alt="A &amp; B"/);
  assert.match(out, /src="\/video\/efff"/);
  assert.throws(
    () => rewriteAssets('<img src="https://example.test/image.jpg">', () => ""),
    /uploaded media/,
  );
});
test("Media retrieval is restricted to the two observed public source locations", () => {
  assert(
    approvedURL(
      "https://kingasterisk.com/wp-content/uploads/2025/01/Banner-1.jpg",
    ),
  );
  for (const value of [
    "https://example.test/wp-content/uploads/file.png",
    "http://kingasterisk.com/wp-content/uploads/x",
    "https://kingasterisk.com/private/path",
    "https://lh7-rt.googleusercontent.com/other/file",
  ])
    assert(!approvedURL(value));
});
