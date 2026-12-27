import React,{useEffect,useState} from 'react';
import {Search as SearchIcon,Video,FlaskConical,BookOpen,ArrowUpLeft} from 'lucide-react';
import {useHub} from '../hub';
import {Btn,PageHeading,Section,FileRows,Empty} from '../components';
import {api} from '../types';
import type {FileItem} from '../types';
import learning from '../../server/learning.json';
import {labModels} from './labModels';
const normal=(v:string)=>v.toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
export function SearchPage({initialQuery}:{initialQuery:string}){const {tr,lang,navigate,catalog}=useHub();const [q,setQ]=useState(initialQuery),[files,setFiles]=useState<FileItem[]>([]),[total,setTotal]=useState(0),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const tokens=normal(q).trim().split(/\s+/).filter(Boolean);const hit=(s:string)=>tokens.length>0&&tokens.every(t=>normal(s).includes(t));
 const videos=learning.videos.subjects.flatMap(s=>s.ch.flatMap((c,i)=>c.parts.flatMap(p=>p.v.map(v=>({s,c,i,v})))).filter(x=>hit([x.s.ar,x.s.en,x.c.ar,x.c.en,x.v.t,x.v.c].join(' '))));const labs=labModels.filter(l=>hit([l.ar,l.en,l.briefAr,l.briefEn].join(' ')));
 useEffect(()=>{if(!q.trim()){setFiles([]);setTotal(0);setLoading(false);return;}let active=true;setLoading(true);const t=setTimeout(()=>api<{files:FileItem[];total:number}>('/files?q='+encodeURIComponent(q)).then(r=>{if(active){setFiles(r.files.slice(0,8));setTotal(r.total)}}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)}),180);return()=>{active=false;clearTimeout(t)}},[q]);
 return <><PageHeading icon={SearchIcon} title={tr('بحث في المنصة','Search workspace')} desc={tr('الملفات والفيديوهات والمعمل في بحث واحد.','Search files, videos and lab experiments together.')}/><label className="filter-search"><SearchIcon size={20}/><input autoFocus value={q} onChange={e=>setQ(e.target.value)} aria-label={tr('بحث شامل','Unified search')}/></label>{q.trim()?<>
 <section className="surface"><Section title={tr('فيديوهات المنهج','Curriculum videos')+' · '+videos.length}/>{videos.length?<div className="search-results">{videos.slice(0,12).map((r,i)=><a className="search-hit" key={r.s.id+r.v.id+i} href={'#academy?subject='+r.s.id+'&chapter='+r.i}><span className="stat-icon violet"><Video size={19}/></span><div><b>{r.v.t}</b><small>{r.s[lang]} · {r.v.c} · {r.v.d}</small></div><ArrowUpLeft size={17}/></a>)}</div>:<p className="muted small-text">{tr('لا توجد فيديوهات مطابقة.','No matching videos.')}</p>}</section>
 {labs.length>0&&<section className="surface"><Section title={tr('تجارب المعمل','Lab experiments')}/>{labs.map(l=><button className="search-hit" key={l.slug} onClick={()=>navigate('labs',l.slug)}><span className="stat-icon cyan"><FlaskConical size={19}/></span><div><b>{l[lang]}</b><small>{lang==='ar'?l.briefAr:l.briefEn}</small></div><ArrowUpLeft size={17}/></button>)}</section>}
 <section className="surface"><Section title={tr('ملفات المكتبة','Library files')+' · '+total} action={<a className="text-link" href={'#library?q='+encodeURIComponent(q)}>{tr('كل نتائج المكتبة','All library results')}</a>}/>{loading?<div className="loading small"><div className="spinner"/></div>:error?<p className="error-message">{error}</p>:files.length?<FileRows files={files}/>:<p className="muted small-text">{tr('لا توجد ملفات مطابقة.','No matching files.')}</p>}</section>
 </>:<Empty icon={SearchIcon} title={tr('اكتب كلمة البحث','Enter a search term')} desc={tr('مثال: البندول، التفاضل، الدوائر.','Try pendulum, derivatives or circuits.')}/>}</>
}
