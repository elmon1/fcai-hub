/* ==========================================================================
   FCAI Hub (rebuild) — Drive helpers: file kinds + Drive URLs.
   Pure functions (no DOM, no state). Same URL shapes as the old app:
   Google Docs/Sheets/Slides get export URLs, everything else downloads
   via drive.google.com/uc.
   ========================================================================== */

export function fileKind(mime, name) {
  const m = String(mime || "").toLowerCase();
  const ext = String(name || "").split(".").pop().toLowerCase();
  if (m.includes("pdf") || ext === "pdf") return "pdf";
  if (m.includes("presentation") || m.includes("powerpoint") || /^(ppt|pptx|pps|ppsx|key)$/.test(ext)) return "ppt";
  if (m.includes("word") || m.includes("document") || /^(doc|docx|odt|rtf|txt)$/.test(ext)) return "doc";
  if (m.includes("sheet") || m.includes("excel") || /^(xls|xlsx|ods|csv)$/.test(ext)) return "xls";
  if (m.includes("zip") || m.includes("rar") || /^(zip|rar|7z|tar|gz)$/.test(ext)) return "zip";
  if (m.includes("video") || /^(mp4|mkv|mov|avi|webm)$/.test(ext)) return "vid";
  if (m.includes("audio") || /^(mp3|m4a|wav|ogg|aac)$/.test(ext)) return "aud";
  if (m.includes("image") || /^(jpg|jpeg|png|gif|webp|heic)$/.test(ext)) return "img";
  if (m.includes("shortcut")) return "link";
  return "file";
}

export const KIND_LABEL = {
  pdf: "PDF",
  ppt: "PPT",
  doc: "DOC",
  xls: "XLS",
  zip: "ZIP",
  vid: "VID",
  aud: "AUD",
  img: "IMG",
  link: "LNK",
  file: "FILE",
  folder: "DIR",
};

/** Filter group for the folder toolbar: pdf/slides/docs/video/audio/image/other. */
export const KIND_GROUP = {
  pdf: "pdf",
  ppt: "slides",
  doc: "docs",
  xls: "docs",
  zip: "other",
  vid: "video",
  aud: "audio",
  img: "image",
  link: "other",
  file: "other",
  folder: "folder",
};

export function driveViewUrl(id) {
  return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view";
}

export function driveFolderUrl(id) {
  return "https://drive.google.com/drive/folders/" + encodeURIComponent(id);
}

export function driveDownloadUrl(node) {
  const mime = String(node.mime || "");
  if (mime === "application/vnd.google-apps.document") {
    return "https://docs.google.com/document/d/" + node.id + "/export?format=docx";
  }
  if (mime === "application/vnd.google-apps.spreadsheet") {
    return "https://docs.google.com/spreadsheets/d/" + node.id + "/export?format=xlsx";
  }
  if (mime === "application/vnd.google-apps.presentation") {
    return "https://docs.google.com/presentation/d/" + node.id + "/export/pptx";
  }
  return "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(node.id);
}
