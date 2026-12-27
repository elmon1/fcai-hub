import {useEffect,useState,useCallback} from 'react';
import {api} from './types';
import {useHub} from './hub';
export type Localized={ar:string;en:string};
export type DailyQuestion={id:string;topic:Localized;prompt:Localized;options:Localized[]};
export type DailyResult={choice:number;correct:number;explanation:Localized;points:number};
export type DayMark={day:string;done:boolean;correct:boolean};
export type DailyStats={points:number;days:number;correct:number;streak:number;week:DayMark[]};
export type DailyData={day:string;question:DailyQuestion;result:DailyResult|null;stats:DailyStats;account:boolean};
type GuestHistory=Record<string,{id:string;result:DailyResult}>;
const key='fcai-discovery-guest-v1';
function history():GuestHistory{try{const h=JSON.parse(localStorage.getItem(key)||'{}');return h&&typeof h==='object'&&!Array.isArray(h)?h:{}}catch{return {}}}
function shift(day:string,n:number){return new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)}
function withGuest(d:DailyData):DailyData{
 if(d.account)return d;
 const h=history();const valid=Object.entries(h).filter(([day,v])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&day<=d.day&&v?.result&&(v.result.points===3||v.result.points===10));const map=new Map(valid);
 let streak=0,cursor=map.has(d.day)?d.day:shift(d.day,-1);while(map.has(cursor)){streak++;cursor=shift(cursor,-1)}
 return {...d,result:h[d.day]?.id===d.question.id?h[d.day].result:d.result,stats:{points:valid.reduce((n,[,v])=>n+v.result.points,0),days:valid.length,correct:valid.filter(([,v])=>v.result.points===10).length,streak,week:d.stats.week.map(w=>({...w,done:map.has(w.day),correct:map.get(w.day)?.result.points===10}))}};
}
export function useDaily(){
 const {user}=useHub();const [data,setData]=useState<DailyData|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[version,setVersion]=useState(0);
 useEffect(()=>{let active=true;setData(null);setError('');api<DailyData>('/discovery/daily').then(d=>{if(active)setData(withGuest(d))}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[user?.id,version]);
 const refresh=useCallback(()=>setVersion(v=>v+1),[]);
 async function answer(choice:number){if(!data||data.result||busy)return;setBusy(true);setError('');try{const d=await api<DailyData>('/discovery/daily','POST',{day:data.day,id:data.question.id,choice});if(!d.account&&d.result){const h=history();h[d.day]={id:d.question.id,result:d.result};try{localStorage.setItem(key,JSON.stringify(h))}catch{}}setData(withGuest(d))}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return {data,error,busy,answer,refresh};
}
