import { readFile } from "node:fs/promises";
import { cache } from "react";

export const learningTracks = [
  {
    id: "work",
    title: "Developer trong công ty",
    description: "Từ ticket đến test, API và một bản bàn giao rõ ràng.",
    mark: "01",
  },
  {
    id: "animation",
    title: "Hoạt hình 3D & video",
    description: "Tạo chuyển động, dựng clip và xuất một thành phẩm nhỏ.",
    mark: "02",
  },
  {
    id: "games",
    title: "Làm game",
    description: "Bắt đầu ở 2D, hoàn thành vòng chơi rồi tiến lên 3D.",
    mark: "03",
  },
];
const nonemptyText = (value) => typeof value === "string" && !!value.trim();

function validateStory(a) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(a.published_at) ||
    !Number.isFinite(Date.parse(a.published_at)) ||
    new Date(a.published_at).toISOString().slice(0, 10) !== a.published_at
  )
    throw new Error(`${a.slug}: invalid publication date`);
  if (
    !Array.isArray(a.paragraphs) ||
    !a.paragraphs.length ||
    !a.paragraphs.every(nonemptyText)
  )
    throw new Error(`${a.slug}: missing story paragraphs`);
  const validPlacement = (i) =>
    Number.isInteger(i) && i >= 0 && i < a.paragraphs.length;
  if (a.visual || a.visual_after !== undefined) {
    if (
      !a.visual ||
      !/^editorial\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]+\.(?:png|jpe?g|webp)$/i.test(
        a.visual.src,
      ) ||
      ![a.visual.alt, a.visual.caption].every(nonemptyText) ||
      !validPlacement(a.visual_after)
    )
      throw new Error(`${a.slug}: invalid story illustration or placement`);
  }
  if (a.disclosure !== undefined && !nonemptyText(a.disclosure))
    throw new Error(`${a.slug}: invalid disclosure`);
  if (
    a.subheads !== undefined &&
    (!a.subheads ||
      typeof a.subheads !== "object" ||
      Array.isArray(a.subheads) ||
      Object.entries(a.subheads).some(
        ([key, title]) =>
          String(Number(key)) !== key ||
          !validPlacement(Number(key)) ||
          !nonemptyText(title),
      ))
  )
    throw new Error(`${a.slug}: invalid subheading or placement`);
  if (a.comparison !== undefined) {
    const t = a.comparison;
    const threeCells = (row) =>
      Array.isArray(row) && row.length === 3 && row.every(nonemptyText);
    if (
      !t ||
      !validPlacement(t.after) ||
      !nonemptyText(t.caption) ||
      !threeCells(t.columns) ||
      !Array.isArray(t.rows) ||
      !t.rows.length ||
      !t.rows.every(threeCells)
    )
      throw new Error(`${a.slug}: invalid comparison table`);
  }
  for (const key of ["takeaways", "fact_notes"]) {
    const notes = a[key];
    if (
      notes !== undefined &&
      (!Array.isArray(notes) ||
        !notes.length ||
        !notes.every(nonemptyText) ||
        (key === "fact_notes" && notes.length !== 3))
    )
      throw new Error(`${a.slug}: invalid ${key}`);
  }
}

export const getLearning = cache(async () => {
  const data = JSON.parse(
    await readFile("content/learning/index.json", "utf8"),
  );
  const slugs = new Set();
  if (data.schema_version !== 1 || !Array.isArray(data.articles))
    throw new Error("Invalid learning collection");
  for (const a of data.articles) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) || slugs.has(a.slug))
      throw new Error(`Invalid or duplicate learning slug: ${a.slug}`);
    slugs.add(a.slug);
    if (!learningTracks.some((t) => t.id === a.track))
      throw new Error(`Unknown track: ${a.track}`);
    const story = a.format === "story";
    if (a.format !== undefined && !story)
      throw new Error(`${a.slug}: unknown learning format`);
    const fields = story
      ? ["title", "summary", "series", "published_at"]
      : [
          "title",
          "summary",
          "tools",
          "practice_time",
          "setup",
          "work_connection",
          "pitfall",
          "ai_prompt",
        ];
    for (const field of fields) {
      if (typeof a[field] !== "string" || !a[field].trim())
        throw new Error(`${a.slug}: missing ${field}`);
    }
    if (story) {
      validateStory(a);
    } else if (
      !a.steps?.length ||
      a.steps.some((s) => !s.title || !s.text) ||
      !a.done?.length
    ) {
      throw new Error(`${a.slug}: incomplete practical guide`);
    }
    if (!Array.isArray(a.sources) || !a.sources.length)
      throw new Error(`${a.slug}: missing sources`);
    for (const s of a.sources)
      if (!s.label || new URL(s.url).protocol !== "https:")
        throw new Error(`${a.slug}: invalid source`);
  }
  return data;
});
