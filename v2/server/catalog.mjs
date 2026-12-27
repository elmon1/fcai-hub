import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const config = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url),'utf8'));
const snapshotPath = process.env.LIBRARY_SNAPSHOT || fileURLToPath(new URL('../../data/library.json',import.meta.url));
export const snapshot = JSON.parse(readFileSync(snapshotPath,'utf8'));
export const norm = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
const safeId = id => /^[a-zA-Z0-9_-]{1,150}$/.test(id);
export function buildCatalog(raw) {
  if (!Array.isArray(raw?.tree?.children)) throw new Error('invalid catalog');
  const files = [], subjects = [];
  const known = new Set();
  for (const s of config.subjects) {
    const locate = (nodes) => { for(const n of nodes||[]){ if(n.id===s.id)return n; if(n.type==='folder'){const match=locate(n.children);if(match)return match;} } };
    const root = locate(raw.tree.children);
    if (!root) { subjects.push({...s,count:0}); continue; }
    const seen = new Set();
    function walk(n, trail, depth=0) {
      if (depth>16 || !n || !safeId(String(n.id))) return;
      if (n.type==='folder') for (const c of n.children || []) walk(c,[...trail,String(n.name)],depth+1);
      else if (n.type==='file' && !seen.has(n.id) && !known.has(n.id)) {
        seen.add(n.id); known.add(n.id);
        files.push({id:n.id,name:String(n.name || ''),subject:s.id,term:s.term||1,category:trail[1] || '',trail:trail.slice(1),mime:String(n.mime||''),size:Number(n.size)||0,updated:String(n.updated||''),url:'https://drive.google.com/file/d/'+n.id+'/view'});
      }
    }
    walk(root,[]);
    subjects.push({...s,count:seen.size});
  }
  return {subjects, files, updated:String(raw.generated || ''), announcements:Array.isArray(raw.sheet?.announcements) ? raw.sheet.announcements.map(a=>({title:String(a.title||''),body:String(a.body||''),created:String(a.date||'')})) : []};
}
export function searchFiles(catalog, {q='',subject='',category='',offset=0,limit=40,term='',media=''}={}) {
  const tokens=norm(q).trim().split(/\s+/).filter(Boolean);
  const matches=catalog.files.filter(f=>{
    if (media==='video'&&!f.mime.startsWith('video/') || media==='audio'&&!f.mime.startsWith('audio/') || media==='all'&&!/^(video|audio)\//.test(f.mime) || term && String(f.term)!==term || subject && f.subject!==subject || category && f.category!==category) return false;
    const s=catalog.subjects.find(s=>s.id===f.subject);
    const hay=norm([f.name,...f.trail,s?.ar,s?.en].join(' '));
    return tokens.every(t=>hay.includes(t));
  });
  return {total:matches.length,files:matches.slice(offset,offset+limit)};
}
