/**
 * FCAI Hub - Google Apps Script API (Code.gs)
 *
 * Reads your Drive library folder tree and (optionally) a Google Sheet with
 * two tabs: "Announcements" and "Exam_Scope". Returns JSON.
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
  var tree = walk_(root, 0);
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
  if (!SHEET_ID) return { announcements: [], examScope: [] };
  var ss = SpreadsheetApp.openById(SHEET_ID);
  return {
    announcements: rows_(ss.getSheetByName('Announcements')),
    examScope: rows_(ss.getSheetByName('Exam_Scope'))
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
