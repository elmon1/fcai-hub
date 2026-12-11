/* ==========================================================================
   FCAI Hub (rebuild) — buildIndex(): walk the library tree once and
   produce the lookup structures every view needs.
   Same semantics as the old app's buildIndex (byId, flat files, categories
   by 3rd trail level, per-folder counts, totals) — rewritten as a module.
   Physics 1 lab pages are added as virtual file entries (lab:<slug>) so
   search and the assistant can find them; they never count in the file
   totals (totalFiles/totalSize are computed before they are added).
   ========================================================================== */

import { APP_CONFIG as CFG } from "../config.js";

/** Keep only the 12 configured subjects, in config order. */
export function limitSubjects(root) {
  const list = (CFG.SUBJECTS || []).filter((s) => s.id);
  if (!list.length) return root;
  const kids = root.children || [];
  const picked = [];
  list.forEach((conf) => {
    for (const kid of kids) {
      if (kid.id === conf.id) {
        picked.push(kid);
        break;
      }
    }
  });
  return { id: root.id, name: root.name, type: root.type, updated: root.updated, children: picked };
}

export function buildIndex(root) {
  const byId = new Map();
  const files = [];
  const folders = [];
  const categories = new Map();
  const countCache = new Map();

  function walk(node, trail) {
    byId.set(node.id, { node, trail });
    if (node.type === "folder") {
      folders.push({ node, trail });
      (node.children || []).forEach((child) => walk(child, [...trail, node]));
    } else {
      files.push({ node, trail });
      const cat = trail[2];
      if (cat && (!CFG.CATEGORIES || CFG.CATEGORIES.includes(cat.name))) {
        if (!categories.has(cat.name)) {
          categories.set(cat.name, { node: cat, files: [], subjects: {} });
        }
        const bucket = categories.get(cat.name);
        bucket.files.push({ node, trail });
        bucket.subjects[trail[1] ? trail[1].name : ""] = true;
      }
    }
  }

  walk(root, []);

  const totalFiles = files.length;
  const totalSize = files.reduce((sum, f) => sum + (Number(f.node.size) || 0), 0);

  // Lab pages: virtual entries, searchable, not counted in the totals.
  const lab = CFG.LAB || {};
  const base = lab.base || "physics-1-lab/";
  const labTrail = [root, { name: "فيزياء 1", type: "folder" }, { name: "تجارب المعمل", type: "folder" }];
  const addLab = (name, url, id) => {
    const node = { id, name, type: "file", mime: "text/html", size: 0, updated: "", labUrl: url };
    const entry = { node, trail: labTrail };
    byId.set(node.id, entry);
    files.push(entry);
  };
  (lab.pages || []).forEach((p) => {
    addLab(p.ar + " — " + p.en + " (تجربة عملية)", base + "experiments/" + p.slug + ".html", "lab:" + p.slug);
  });
  (lab.extra || []).forEach((p) => {
    addLab(p.ar + " — " + p.en, base + (p.url || p.slug + ".html"), "lab:" + p.slug);
  });

  function countFiles(node) {
    if (countCache.has(node.id)) return countCache.get(node.id);
    const total =
      node.type === "file"
        ? 1
        : (node.children || []).reduce((sum, c) => sum + countFiles(c), 0);
    countCache.set(node.id, total);
    return total;
  }
  folders.forEach((f) => {
    f.count = countFiles(f.node);
  });

  return {
    byId,
    files,
    folders,
    categories,
    subjects: (root.children || []).filter((c) => c.type === "folder"),
    counts: countCache,
    totalFiles,
    totalFolders: folders.length,
    totalSize,
  };
}
