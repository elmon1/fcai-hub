import React from 'react';
import {Compass,Flame,Play,ChevronLeft,Zap} from 'lucide-react';
import {useHub} from '../hub';
import {useDaily} from '../discovery';
import {Btn} from '../components';
import learning from '../../server/learning.json';
import './discovery.css';
const programs=learning.videos.subjects;
function nextLesson(ids:string[]){
 const group=programs.map(s=>({s,known:s.ch.flatMap(c=>c.parts.flatMap(p=>p.v)).filter(v=>ids.includes(v.id)).length,next:s.ch.findIndex(c=>c.parts.some(p=>p.v.some(v=>!ids.includes(v.id))))})).filter(v=>v.next>=0).sort((a,b)=>b.known-a.known)[0];
 if(!group)return null;
 return {subject:group.s,chapter:group.s.ch[group.next],index:group.next};
}
function guestWatched():string[]{try{const v=JSON.parse(localStorage.getItem('fcai-v3-watched')||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function goLesson(s:string,index:number){location.hash='academy?subject='+encodeURIComponent(s)+'&chapter='+index}
export function DiscoveryLaunch(){
 const {tr,lang,user,personal,navigate}=useHub();const {data}=useDaily();
 const next=nextLesson(user?personal.watched:guestWatched());
 return <section className="discovery-launch" aria-label={tr('ابدأ مذاكرتك اليوم','Your learning today')}>
  <button className="curiosity-teaser" onClick={()=>navigate('discovery')}><div className="teaser-main"><span className="discovery-kicker"><span className="spark-dot"/>{tr('تحدّي اليوم','Daily challenge')}</span><h2>{data?.question.prompt[lang]||tr('تقدر تحل لغز النهارده؟','Can you solve today’s puzzle?')}</h2><div className="teaser-action"><span>{data?.result?tr('شوف نتيجتك','See your result'):tr('اختبر فضولك','Test your curiosity')}</span><ChevronLeft size={18} className="dir-icon"/></div></div><div className="teaser-orb" aria-hidden="true"><div className="orb-ring"/><div className="orb-core"><Zap size={38}/></div><i/><b/></div>{data&&data.stats.streak>0&&<span className="teaser-streak"><Flame size={16}/>{data.stats.streak} {tr('يوم','days')}</span>}</button>
  <div className="surface today-next"><div className="today-next-top"><span className="stat-icon cyan"><Compass size={23}/></span><div><small>{tr('خطوتك الجاية','Your next step')}</small><h3>{next?next.subject[lang]:tr('أنت جاهز للتطبيق','Ready to practice')}</h3></div></div><p>{next?next.chapter[lang]:tr('راجع اللي اتعلمته وجرب أسئلة جديدة.','Review what you have learned with new questions.')}</p><div className="button-row"><Btn kind="secondary" onClick={()=>next?goLesson(next.subject.id,next.index):navigate('exams')}><Play size={15}/>{next?tr('ابدأ / كمّل الشرح','Start / resume'):tr('اختبر نفسك','Practice')}</Btn><button className="text-link" onClick={()=>navigate('discovery')}>{tr('معمل الفضول','Discovery studio')}<ChevronLeft size={16} className="dir-icon"/></button></div></div>
 </section>
}
