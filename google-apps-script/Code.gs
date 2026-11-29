/**
 * FCAI Hub - Google Apps Script API (Code.gs)
 *
 * Reads your Drive library folder tree and (optionally) a Google Sheet with
 * one tab: "Announcements". Returns JSON.
 *
 * SETUP: see README.md. Set ROOT_FOLDER_ID and (optionally) SHEET_ID below,
 * then Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 *
 * Endpoints (GET):
 *   ?action=all        -> { ok, tree, sheet, generated }
 *   ?action=tree       -> { ok, tree }
 *   ?action=sheet      -> { ok, sheet }
 *   &refresh=1         -> skip the server cache
 *   &callback=fn       -> JSONP wrapper
 */

var ROOT_FOLDER_ID = '1iB38NCmGexQ_voAZ_6uP4q6OEQpwafbO';
var SHEET_ID = ''; // optional: id of the CMS spreadsheet
// Only these subject folders are returned (same list as js/config.js).
var SUBJECT_IDS = [
  '1oSKUVZhqU6_BU-EzRUvB55MQQN2c5xVX', // Math 1
  '1ykeP52ZKYhF7wgx1eUjxJKbI-JL684XP', // Physics 1
  '104Zz35VCtfEcquQk0LiHQbIIiNoMhUkI', // Electronics
  '14LAVMy7WDDCdhun8EHibPWvV5lC_nMUz', // IT Fundamentals
  '1nNMCtGoLMrd2AIE-UdiRmRr5CfWyR9Gx', // Personal Communication
  '1XS4wT7uH1kIQtpgPZXUbV-JmDdDWQwYv', // English 1
  '1ePddvP17buJgmlbYw-cMOlouOq0VD2kQ', // Scientific Thinking
  '14EciXta82trD6CgXCPez-2_0Zr4Ld_ek'  // Islamic & General Culture
];
var CACHE_SECONDS = 300; // server-side cache, 5 minutes
var MAX_DEPTH = 6;

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = p.action || 'all';
  var out;
  try {
    var force = p.refresh === '1';
    if (action === 'tree') out = { ok: true, tree: getTree_(force) };
    else if (action === 'sheet') out = { ok: true, sheet: getSheet_() };
    else out = { ok: true, tree: getTree_(force), sheet: getSheet_(), generated: new Date().toISOString() };
  } catch (err) {
    out = { ok: false, error: String(err && err.message ? err.message : err) };
  }
  var json = JSON.stringify(out);
  if (p.callback && /^[A-Za-z_$][\w$.]*$/.test(p.callback)) {
    return ContentService.createTextOutput(p.callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function getTree_(force) {
  var cache = CacheService.getScriptCache();
  if (!force) {
    var hit = cacheGet_(cache, 'tree');
    if (hit) return JSON.parse(hit);
  }
  var root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  var tree = { id: root.getId(), name: root.getName(), type: 'folder',
               updated: root.getLastUpdated().toISOString(), children: [] };
  SUBJECT_IDS.forEach(function (id) { tree.children.push(walk_(DriveApp.getFolderById(id), 1)); });
  cachePut_(cache, 'tree', JSON.stringify(tree));
  return tree;
}

function walk_(folder, depth) {
  var node = { id: folder.getId(), name: folder.getName(), type: 'folder',
               updated: folder.getLastUpdated().toISOString(), children: [] };
  if (depth >= MAX_DEPTH) return node;
  var subs = folder.getFolders();
  while (subs.hasNext()) node.children.push(walk_(subs.next(), depth + 1));
  var files = folder.getFiles();
  while (files.hasNext()) {
    var f = files.next();
    var id = f.getId();
    node.children.push({
      id: id, name: f.getName(), type: 'file', mime: f.getMimeType(), size: f.getSize(),
      updated: f.getLastUpdated().toISOString(),
      view: 'https://drive.google.com/file/d/' + id + '/view',
      download: 'https://drive.google.com/uc?export=download&id=' + id
    });
  }
  return node;
}

function getSheet_() {
  if (!SHEET_ID) return { announcements: [] };
  var ss = SpreadsheetApp.openById(SHEET_ID);
  return {
    announcements: rows_(ss.getSheetByName('Announcements'))
  };
}

// First row = headers (lowercase). Dates become ISO strings.
function rows_(sheet) {
  if (!sheet) return [];
  var v = sheet.getDataRange().getValues();
  if (v.length < 2) return [];
  var head = v[0].map(function (h) { return String(h).trim().toLowerCase(); });
  return v.slice(1).filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    var o = {};
    head.forEach(function (h, i) {
      var c = r[i];
      o[h] = c instanceof Date ? c.toISOString().slice(0, 10) : c;
    });
    return o;
  });
}

// CacheService values max out at ~100KB: store in chunks.
function cachePut_(cache, key, str) {
  var size = 90000, n = Math.ceil(str.length / size), m = {};
  for (var i = 0; i < n; i++) m[key + '_' + i] = str.substr(i * size, size);
  m[key + '_n'] = String(n);
  try { cache.putAll(m, CACHE_SECONDS); } catch (e) {}
}
function cacheGet_(cache, key) {
  var n = cache.get(key + '_n');
  if (!n) return null;
  var keys = [];
  for (var i = 0; i < Number(n); i++) keys.push(key + '_' + i);
  var got = cache.getAll(keys), out = '';
  for (var j = 0; j < keys.length; j++) { if (!got[keys[j]]) return null; out += got[keys[j]]; }
  return out;
}
