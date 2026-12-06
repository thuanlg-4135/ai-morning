import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { asset, basePath } from "../lib/site.mjs";
import { translatedEdition } from "../lib/localize.mjs";

const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");
const names = (await readdir("content"))
  .filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n))
  .sort();
const editions = await Promise.all(
  names.map(async (name) =>
    JSON.parse(await readFile(`content/${name}`, "utf8")),
  ),
);

test("every edition exports its complete content and evidence in the correct language", async () => {
  for (const original of editions) {
    for (const language of ["vi", "en"]) {
      const edition = translatedEdition(original, language);
      if (!edition) continue;
      const prefix = language === "en" ? "en/" : "";
      const html = await readFile(
        `dist/${prefix}${edition.edition_date}/index.html`,
        "utf8",
      );
      assert.ok(
        html.includes(`<html lang="${language}"`),
        `${prefix}${edition.edition_date}: HTML language`,
      );
      assert.ok(
        html.includes(escape(edition.headline)),
        `${edition.edition_date}: headline`,
      );
      for (const item of [
        ...edition.brief,
        ...edition.trends,
        ...edition.releases,
        ...edition.radar,
      ]) {
        for (const text of [
          item.title,
          item.text,
          item.feature,
          item.summary,
          item.action,
          item.verdict_note,
          ...(item.paragraphs || []),
        ].filter(Boolean)) {
          assert.ok(
            html.includes(escape(text)),
            `${edition.edition_date}: missing copy for ${item.event_id}`,
          );
        }
        for (const source of item.sources)
          assert.ok(
            html.includes(
              `href="${escape(source.url)}" target="_blank" rel="noopener noreferrer"`,
            ),
            `Missing safe source ${source.url}`,
          );
      }
      assert.ok(html.includes(escape(edition.takeaway)));
      assert.ok(!html.includes("{{"), "Unrendered template variable");
    }
  }
});

test("root is the latest edition; archives include all available editions newest first", async () => {
  for (const language of ["vi", "en"]) {
    const localized = editions
      .map((e) => translatedEdition(e, language))
      .filter(Boolean)
      .reverse();
    if (!localized.length) continue;
    const prefix = language === "en" ? "en/" : "";
    const root = await readFile(`dist/${prefix}index.html`, "utf8");
    assert.ok(root.includes(escape(localized[0].headline)));
    const archive = await readFile(`dist/${prefix}archive/index.html`, "utf8");
    let previous = -1;
    for (const edition of localized) {
      const position = archive.indexOf(
        `href="${basePath}/${prefix}${edition.edition_date}/"`,
      );
      assert.ok(
        position > previous,
        `${prefix}archive order: ${edition.edition_date}`,
      );
      previous = position;
    }
  }
});

test("all exported HTML has valid local asset, route, and fragment targets under the Pages base path", async () => {
  const files = await readdir("dist", { recursive: true });
  const htmlFiles = files.filter((file) => file.endsWith(".html"));
  const cache = new Map();
  for (const file of htmlFiles)
    cache.set(file, await readFile(path.join("dist", file), "utf8"));
  for (const [file, html] of cache) {
    const pageUrl = new URL(
      `${basePath}/${file.replace(/index\.html$/, "")}`,
      "https://example.test",
    );
    for (const match of html.matchAll(/(?:href|src)="([^"<>]+)"/g)) {
      const raw = match[1].replaceAll("&amp;", "&");
      if (/^(?:https?:|data:|mailto:)/.test(raw) || raw.includes("favicon.ico"))
        continue;
      const url = new URL(raw, pageUrl);
      assert.ok(
        !basePath || url.pathname.startsWith(`${basePath}/`),
        `${file}: bad base path ${raw}`,
      );
      const relative = decodeURIComponent(
        url.pathname.slice(basePath.length),
      ).replace(/^\//, "");
      const target =
        relative.endsWith("/") || !relative
          ? `${relative}index.html`
          : relative;
      await assert.doesNotReject(
        stat(path.join("dist", target)),
        `${file}: missing target ${raw}`,
      );
      if (url.hash && cache.has(target)) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert.ok(
          cache.get(target).includes(`id="${id}"`),
          `${file}: missing fragment ${raw}`,
        );
      }
    }
  }
  await assert.doesNotReject(stat("dist/.nojekyll"));
});

test("learning collection exports complete guides and official references", async () => {
  const { articles } = JSON.parse(
    await readFile("content/learning/index.json", "utf8"),
  );
  const index = await readFile("dist/learn/index.html", "utf8");
  for (const a of articles) {
    assert.ok(index.includes(escape(a.title)));
    const html = await readFile(`dist/learn/${a.slug}/index.html`, "utf8");
    const body =
      a.format === "story"
        ? [
            ...a.paragraphs,
            ...Object.values(a.subheads || {}),
            ...(a.takeaways || []),
            ...(a.fact_notes || []),
            ...(a.disclosure ? [a.disclosure] : []),
          ]
        : [
            a.setup,
            a.work_connection,
            a.pitfall,
            a.ai_prompt,
            ...a.steps.flatMap((s) => [s.title, s.text]),
            ...a.done,
          ];
    for (const text of [a.title, a.summary, ...body])
      assert.ok(html.includes(escape(text)), `${a.slug}: missing content`);
    if (a.format === "story") {
      assert.ok(html.includes(`<time dateTime="${a.published_at}">`));
      assert.ok(!html.includes('class="learn-toc"'));
      assert.ok(!html.includes('class="learn-ai"'));
      for (const [i, text] of Object.entries(a.subheads || {}))
        assert.ok(
          html.includes(
            `<h2>${escape(text)}</h2><p>${escape(a.paragraphs[i])}</p>`,
          ),
        );
      if (a.takeaways) assert.ok(html.includes("<h2>Bài học tôi giữ lại</h2>"));
      if (a.fact_notes) assert.ok(html.includes("<h2>Phạm vi kiểm chứng</h2>"));
      if (a.comparison) {
        const tableStart = html.indexOf(
          `<caption>${escape(a.comparison.caption)}</caption>`,
        );
        const paragraph = html.indexOf(
          `<p>${escape(a.paragraphs[a.comparison.after])}</p>`,
        );
        assert.ok(tableStart > paragraph && paragraph >= 0);
        const table = html.slice(
          tableStart,
          html.indexOf("</table>", tableStart),
        );
        for (const column of a.comparison.columns)
          assert.ok(table.includes(`<th scope="col">${escape(column)}</th>`));
        for (const [subject, left, right] of a.comparison.rows)
          assert.ok(
            table.includes(
              `<th scope="row">${escape(subject)}</th><td>${escape(left)}</td><td>${escape(right)}</td>`,
            ),
          );
      }
      if (a.visual) {
        const image = html.indexOf(`src="${asset(a.visual.src)}"`);
        const paragraph = html.indexOf(
          `<p>${escape(a.paragraphs[a.visual_after])}</p>`,
        );
        assert.ok(
          paragraph >= 0 && image > paragraph,
          `${a.slug}: figure placement`,
        );
        if (a.visual_after + 1 < a.paragraphs.length)
          assert.ok(
            image <
              html.indexOf(
                `<p>${escape(a.paragraphs[a.visual_after + 1])}</p>`,
              ),
          );
        assert.ok(html.includes(escape(a.visual.caption)));
      }
    }
    for (const s of a.sources)
      assert.ok(
        html.includes(
          `href="${escape(s.url)}" target="_blank" rel="noopener noreferrer"`,
        ),
        `${a.slug}: missing source`,
      );
  }
});

test("sitemap URLs have matching canonicals and complete share metadata", async () => {
  const xml = await readFile("dist/sitemap.xml", "utf8");
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locations.length > editions.length);
  assert.equal(new Set(locations).size, locations.length);
  for (const location of locations) {
    const url = new URL(location);
    assert.equal(url.origin, "https://thuanlg-4135.github.io");
    assert.ok(url.pathname.startsWith(`${basePath}/`));
    const html = await readFile(
      `dist${url.pathname.slice(basePath.length)}index.html`,
      "utf8",
    );
    assert.ok(html.includes(`rel="canonical" href="${location}"`), location);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    assert.match(
      html,
      /<meta name="twitter:card" content="summary_large_image"/,
    );
    const image = html.match(/<meta property="og:image" content="([^"]+)"/);
    assert.ok(image, location);
    const imageUrl = new URL(image[1]);
    assert.equal(imageUrl.origin, url.origin);
    const file = `dist${imageUrl.pathname.slice(basePath.length)}`;
    const sharp = (await import("sharp")).default;
    const dimensions = await sharp(file).metadata();
    assert.equal(dimensions.width, 1200);
    assert.equal(dimensions.height, 630);
  }
  for (const prefix of ["", "en/"]) {
    const html = await readFile(`dist/${prefix}index.html`, "utf8");
    assert.match(html, /<meta property="og:image" content="https:\/\//);
  }
  const notFound = await readFile("dist/404.html", "utf8");
  assert.match(notFound, /<meta name="robots" content="noindex/);
  for (const name of ["favicon-32.png", "apple-touch-icon.png"]) {
    assert.ok((await stat(`dist/assets/${name}`)).size > 0);
  }
});

test("individual article pages preserve complete prose and primary source links", async () => {
  const { storiesForEdition } = await import("../lib/stories.mjs");
  for (const original of editions) {
    for (const language of ["vi", "en"]) {
      const edition = translatedEdition(original, language);
      if (!edition) continue;
      for (const story of storiesForEdition(edition, language)) {
        const html = await readFile(`dist${story.href}index.html`, "utf8");
        for (const text of [
          story.title,
          story.text,
          story.summary,
          ...(story.paragraphs || []),
          story.action,
          story.what_changed,
          story.who_gets_it,
          story.why_it_matters,
          story.verdict_note,
        ].filter(Boolean)) {
          assert.ok(
            html.includes(escape(text)),
            `${story.href}: missing article content`,
          );
        }
        for (const source of story.sources) {
          assert.ok(
            html.includes(
              `href="${escape(source.url)}" target="_blank" rel="noopener noreferrer"`,
            ),
            `${story.href}: missing original source`,
          );
        }
      }
    }
  }
});
