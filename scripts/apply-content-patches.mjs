#!/usr/bin/env node
/**
 * One-time copy updates for an already-seeded database (prisma/content-patches.json).
 *
 * The seed only runs on an empty database, so copy fixes made in prisma/seed.ts never reach a live site on their own.
 * This applies the same fixes to the database, once per patch version:
 *   • "replace": swap a phrase wherever it still appears, verbatim, in a content text field (JSON fields are walked so
 *     escaping stays valid). If an editor has already reworded that text in the CMS, the phrase is gone and nothing
 *     changes — CMS edits always win.
 *   • "set": change a short label only where the field still equals the old value exactly (optionally only on the
 *     record matching "where", e.g. { "slug": "…" }).
 *   • "archive": take a retired record off the public site (status ARCHIVED). It stays in the CMS and can be restored.
 *   • "purge": permanently delete an already-archived record (media: only if no live record uses it). Links to it
 *     are cleared first; enquiries keep a note of what they asked about.
 *   • "settings": change one field of a JSON site setting, only where it still equals the old value.
 *   • "ensureNav": add a top-level menu link after the link to "after" (later links move down one), only if the menu
 *     has no link to that href yet — one an editor hid or renamed in the CMS is left alone.
 * The applied version is recorded in SiteSetting "system.contentPatchVersion", so later starts skip it.
 * Usage: node scripts/apply-content-patches.mjs [--dry-run]
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const MODELS = [
  "programme", "programmeModule", "pathway", "pathwayStep", "destination", "university", "partner", "faq",
  "navigationItem", "document", "contentBlock", "siteSetting", "studentStory", "newsArticle", "event",
  "facility", "faculty", "outcomeMetric", "page", "media",
];
/** Identifiers and machine values are never rewritten. */
const SKIP = /^(id|slug|key|url|filename|mimeType|href|status|type|kind|category|code|isoCode|locale|template|visibility|.*Status|.*Id|.*At)$/;
const VERSION_KEY = "system.contentPatchVersion";

function swap(text, replace) {
  let out = text;
  for (const { old, new: next } of replace) if (out.includes(old)) out = out.split(old).join(next);
  return out;
}

function swapDeep(value, replace) {
  if (typeof value === "string") return swap(value, replace);
  if (Array.isArray(value)) return value.map((v) => swapDeep(v, replace));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swapDeep(v, replace)]));
  return value;
}

function patchField(value, replace) {
  const t = value.trim();
  if ((t.startsWith("{") || t.startsWith("[")) && t.length > 1) {
    try {
      return JSON.stringify(swapDeep(JSON.parse(value), replace));
    } catch {
      /* not JSON — fall through */
    }
  }
  return swap(value, replace);
}

/** Optional links that point at a purged record: [model, field]. They are cleared before the delete. */
const REFERENCES = {
  programme: [["enquiry", "programmeId"], ["pathway", "programmeId"], ["studentStory", "programmeId"], ["newsArticle", "relatedProgrammeId"], ["faq", "programmeId"]],
  destination: [["enquiry", "destinationId"], ["university", "destinationId"], ["pathway", "destinationId"], ["studentStory", "destinationId"]],
  pathway: [["studentStory", "pathwayId"]],
  university: [["pathway", "universityId"], ["studentStory", "universityId"], ["newsArticle", "relatedUniversityId"]],
  media: [
    ["programme", "heroMediaId"], ["destination", "heroMediaId"], ["university", "logoMediaId"], ["partner", "logoMediaId"],
    ["studentStory", "photoMediaId"], ["faculty", "photoMediaId"], ["facility", "photoMediaId"], ["newsArticle", "heroMediaId"],
    ["event", "heroMediaId"], ["document", "mediaId"], ["page", "ogImageId"],
  ],
};

async function mediaInUse(prisma, id) {
  for (const [model, field] of REFERENCES.media) {
    if (await prisma[model].count({ where: { [field]: id, status: { not: "ARCHIVED" } } })) return true;
  }
  return false;
}

async function purgeRow(prisma, model, row) {
  for (const [ref, field] of REFERENCES[model] ?? []) {
    if (ref === "enquiry") {
      // Keep what the lead asked about: counsellors still see it as a note once the record is gone.
      const label = row.title ?? row.name ?? row.slug;
      for (const e of await prisma.enquiry.findMany({ where: { [field]: row.id }, select: { id: true } })) {
        await prisma.enquiryNote.create({ data: { enquiryId: e.id, body: `Enquired about "${label}" (removed from the website).` } });
      }
    }
    await prisma[ref].updateMany({ where: { [field]: row.id }, data: { [field]: null } });
  }
  await prisma.revision.deleteMany({ where: { entityId: row.id } });
  await prisma[model].delete({ where: { id: row.id } });
}

export async function applyContentPatches(prisma, { dryRun = false, log = console.log } = {}) {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "prisma", "content-patches.json");
  const patch = JSON.parse(readFileSync(file, "utf8"));
  const done = await prisma.siteSetting.findUnique({ where: { key: VERSION_KEY } });
  if (done && JSON.parse(done.valueJson) === patch.version) {
    log(`[content-patches] ${patch.version} already applied`);
    return { applied: 0, skipped: true };
  }

  let applied = 0;
  // Media files shipped in /public (e.g. partner logos): create the record if missing, then attach it only where the
  // record has no logo yet — a logo an editor picked in the CMS is never replaced.
  for (const m of patch.ensureMedia ?? []) {
    const exists = await prisma.media.findFirst({ where: { url: m.url } });
    if (!exists) {
      applied++;
      log(`[content-patches] media + ${m.url}`);
      if (!dryRun) await prisma.media.create({ data: m });
    }
  }
  for (const l of patch.linkMedia ?? []) {
    const media = await prisma.media.findFirst({ where: { url: l.url } });
    const delegate = prisma[l.model];
    if (!delegate || (!media && !dryRun)) continue;
    const rows = await delegate.findMany({ where: { ...l.where, [l.field]: null } });
    for (const row of rows) {
      applied++;
      log(`[content-patches] ${l.model} ${row.slug ?? row.id}: ${l.field} → ${l.url}`);
      if (!dryRun) await delegate.update({ where: { id: row.id }, data: { [l.field]: media.id } });
    }
  }
  for (const a of patch.archive ?? []) {
    const delegate = prisma[a.model];
    if (!delegate) continue;
    const rows = await delegate.findMany({ where: { ...a.where, status: { not: "ARCHIVED" } } });
    for (const row of rows) {
      applied++;
      log(`[content-patches] ${a.model} ${row.slug ?? row.id}: archived`);
      if (!dryRun) await delegate.update({ where: { id: row.id }, data: { status: "ARCHIVED" } });
    }
  }
  for (const p of patch.purge ?? []) {
    const delegate = prisma[p.model];
    if (!delegate) continue;
    // Only records already archived are deleted, so a slug reused for live content is never touched.
    const where = p.model === "media" ? p.where : { ...p.where, status: "ARCHIVED" };
    for (const row of await delegate.findMany({ where })) {
      if (p.model === "media" && (await mediaInUse(prisma, row.id))) {
        log(`[content-patches] media ${row.url}: still used by live content, kept`);
        continue;
      }
      applied++;
      log(`[content-patches] ${p.model} ${row.slug ?? row.url ?? row.id}: deleted`);
      if (!dryRun) await purgeRow(prisma, p.model, row);
    }
  }
  for (const n of patch.ensureNav ?? []) {
    const top = { menu: n.menu, parentId: null, locale: "en" };
    if (await prisma.navigationItem.findFirst({ where: { menu: n.menu, href: n.href } })) continue;
    const after = await prisma.navigationItem.findFirst({ where: { ...top, href: n.after } });
    const last = await prisma.navigationItem.findFirst({ where: top, orderBy: { order: "desc" } });
    const order = after ? after.order + 1 : (last?.order ?? -1) + 1;
    applied++;
    log(`[content-patches] navigation ${n.menu}: + ${n.label} (${n.href})`);
    if (!dryRun) {
      await prisma.navigationItem.updateMany({ where: { ...top, order: { gte: order } }, data: { order: { increment: 1 } } });
      await prisma.navigationItem.create({ data: { menu: n.menu, label: n.label, href: n.href, order, description: n.description ?? null } });
    }
  }
  for (const s of patch.settings ?? []) {
    const row = await prisma.siteSetting.findUnique({ where: { key: s.key } });
    if (!row) continue;
    const value = JSON.parse(row.valueJson);
    const changed = s.changes.filter((c) => JSON.stringify(value[c.field] ?? "") === JSON.stringify(c.old));
    for (const c of changed) value[c.field] = c.new;
    if (changed.length) {
      applied += changed.length;
      log(`[content-patches] siteSetting ${s.key}: ${changed.map((c) => c.field).join(", ")}`);
      if (!dryRun) await prisma.siteSetting.update({ where: { key: s.key }, data: { valueJson: JSON.stringify(value) } });
    }
  }
  for (const model of MODELS) {
    const delegate = prisma[model];
    if (!delegate) continue;
    const rows = await delegate.findMany();
    for (const row of rows) {
      const data = {};
      for (const [field, value] of Object.entries(row)) {
        if ((typeof value !== "string" && value !== null) || SKIP.test(field) || (model === "siteSetting" && row.key === VERSION_KEY)) continue;
        let next = value === null ? null : patchField(value, patch.replace);
        for (const s of patch.set) {
          if (s.model !== model || s.field !== field || next !== s.old) continue;
          if (s.where && Object.entries(s.where).some(([k, v]) => row[k] !== v)) continue; // rule scoped to one record
          next = s.new;
        }
        if (next !== value) data[field] = next;
      }
      if (Object.keys(data).length) {
        applied += Object.keys(data).length;
        log(`[content-patches] ${model} ${row.slug ?? row.key ?? row.id}: ${Object.keys(data).join(", ")}`);
        if (!dryRun) {
          const where = model === "siteSetting" ? { key: row.key } : { id: row.id };
          await delegate.update({ where, data });
        }
      }
    }
  }
  if (!dryRun) {
    await prisma.siteSetting.upsert({
      where: { key: VERSION_KEY },
      create: { key: VERSION_KEY, valueJson: JSON.stringify(patch.version) },
      update: { valueJson: JSON.stringify(patch.version) },
    });
  }
  log(`[content-patches] ${patch.version}: ${applied} field(s) ${dryRun ? "would change" : "updated"}`);
  return { applied, skipped: false };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  try {
    await applyContentPatches(prisma, { dryRun: process.argv.includes("--dry-run") });
  } finally {
    await prisma.$disconnect();
  }
}
