export type Subject={id:string;ar:string;en:string;credits:number;count:number;term:number};
export type FileItem={id:string;name:string;subject:string;term:number;category:string;trail:string[];mime:string;size:number;updated:string;url:string};
export type Grade={key:string;points:number;ar:string;en:string};
export type Notice={id?:number;title:string;body:string;created:string};
export type Catalog={subjects:Subject[];categories:string[];total:number;updated:string;review?:{discovered:number;approved:number;held:number};grades:Grade[];labs:{slug:string;ar:string;en:string}[];announcements:Notice[];aiEnabled:boolean};
export type User={id:number;name:string;email:string;role:'student'|'admin'};
export type Activity={file_id:string;saved:number;completed:number;opened:string|null};
export type Task={id:number;title:string;subject:string;due:string;done:number};
export type Flashcard={id:number;front:string;back:string;subject:string;learned:number;review_due:number;review_interval:number;review_count:number};
export type Attempt={id:number;subject:string;score:number;total:number;created:string};
export type Reading={x:number;y:number;mode:'manual'|'sim'};
export type LabBook={slug:string;readings:Reading[];notes:string;complete:number};
export type StudyNote={id:number;subject:string;title:string;body:string;updated:string};
export type Personal={activity:Activity[];tasks:Task[];flashcards:Flashcard[];grades:{subject:string;grade:string}[];attempts:Attempt[];watched:string[];labBooks:LabBook[];notes:StudyNote[]};
export type Question={id:number;question:string;options:string[]};
export type Review=Question&{choice:number;correct:number;explanation:string};
export const blank:Personal={activity:[],tasks:[],flashcards:[],grades:[],attempts:[],watched:[],labBooks:[],notes:[]};
export async function api<T>(path:string,method='GET',body?:unknown):Promise<T>{
  const response=await fetch('/api'+path,{method,headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),credentials:'same-origin'});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Request failed');
  return result as T;
}
