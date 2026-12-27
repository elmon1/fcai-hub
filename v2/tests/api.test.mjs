import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/index.mjs';

let server, base, subject, file, studentCookie, otherCookie, taskId, cardId, adminCookie;
before(async()=>{server=createApp({dbPath:':memory:',options:{ADMIN_EMAIL:'admin@example.test',ADMIN_PASSWORD:'test-admin-password',DRIVE_API_URL:'https://script.google.com/macros/s/never-fetch/exec'}});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;});
after(async()=>{await new Promise(r=>server.close(r));});
async function req(path,method='GET',body,cookie,origin){const response=await fetch(base+'/api'+path,{method,headers:{...(body!==undefined?{'content-type':'application/json'}:{}),...(cookie?{cookie}:{}),...(origin?{origin}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0],setCookie:response.headers.get('set-cookie')};}
test('catalog preserves both terms and known 18 credit hours; search filters & pagination',async()=>{let r=await req('/catalog');assert.equal(r.status,200);assert.equal(r.data.subjects.length,25);assert.equal(r.data.subjects.reduce((n,s)=>n+s.credits,0),18);assert.equal(r.data.total,1370);assert.equal(r.data.subjects.filter(s=>s.term===1).reduce((n,s)=>n+s.count,0),1078);assert.equal(r.data.subjects.filter(s=>s.term===2).reduce((n,s)=>n+s.count,0),292);assert.equal(r.data.review.approved,1370);assert.equal(r.data.review.held,138);subject=r.data.subjects[0].id;
  r=await req('/files?subject='+subject);assert.equal(r.data.files.length,Math.min(r.data.total,40));assert.ok(r.data.files.every(f=>f.subject===subject));file=r.data.files[0].id;assert.match(r.data.files[0].url,/^https:\/\/drive\.google\.com\/file\/d\//);
  const search=await req('/files?q='+encodeURIComponent('zznonexistentxx'));assert.equal(search.data.total,0);
});
test('account/session hashing flow, cookie protection, invalid sign in, role isolation',async()=>{let r=await req('/register','POST',{email:'first@example.test',name:'Student One',password:'valid-password-123'});assert.equal(r.status,201);assert.match(r.setCookie,/HttpOnly/);assert.match(r.setCookie,/SameSite=Lax/);assert.equal(r.data.user.role,'student');studentCookie=r.cookie;
  r=await req('/me','GET',undefined,studentCookie);assert.equal(r.data.user.email,'first@example.test');assert.ok(!('password' in r.data.user));
  r=await req('/login','POST',{email:'first@example.test',password:'incorrect'});assert.equal(r.status,401);
  r=await req('/register','POST',{email:'other@example.test',name:'Other Student',password:'valid-password-456'});assert.equal(r.status,201);otherCookie=r.cookie;
  r=await req('/admin/overview','GET',undefined,studentCookie);assert.equal(r.status,403);
  r=await req('/tasks','POST',{title:'cross site'},studentCookie,'https://bad.example');assert.equal(r.status,403);
});
test('file save, completion, opened state isolated per account',async()=>{let r=await req('/activity','POST',{id:file,action:'saved',value:true},studentCookie);assert.equal(r.status,200);assert.equal(r.data.activity[0].saved,1);
  r=await req('/activity','POST',{id:file,action:'completed',value:true},studentCookie);assert.equal(r.data.activity[0].completed,1);
  await req('/activity','POST',{id:file,action:'opened'},studentCookie);
  r=await req('/my-files','GET',undefined,studentCookie);assert.equal(r.data.files[0].id,file);
  r=await req('/my-files?mode=recent','GET',undefined,studentCookie);assert.equal(r.data.files[0].id,file);
  r=await req('/my-files','GET',undefined,otherCookie);assert.deepEqual(r.data.files,[]);
  r=await req('/activity','POST',{id:file,action:'saved',value:true});assert.equal(r.status,401);
});
test('planner CRUD and cross-account record access blocked',async()=>{let r=await req('/tasks','POST',{title:'Physics revision',subject,due:'2027-01-03'},studentCookie);assert.equal(r.status,201);taskId=r.data.tasks[0].id;
  await req('/tasks/'+taskId,'DELETE',undefined,otherCookie);
  r=await req('/tasks/'+taskId,'PATCH',{done:true},studentCookie);assert.equal(r.data.tasks[0].done,1);
  r=await req('/tasks/'+taskId,'DELETE',undefined,studentCookie);assert.deepEqual(r.data.tasks,[]);
});
test('flashcards creation and review, GPA save',async()=>{let r=await req('/flashcards','POST',{front:'Question',back:'Answer',subject},studentCookie);assert.equal(r.status,201);cardId=r.data.flashcards[0].id;
  r=await req('/flashcards/'+cardId,'PATCH',{learned:true},studentCookie);assert.equal(r.data.flashcards[0].learned,1);
  r=await req('/grades','POST',{subject,grade:'A'},studentCookie);assert.equal(r.data.grades[0].grade,'A');
  r=await req('/grades','POST',{subject,grade:'invalid'},studentCookie);assert.equal(r.status,400);
});
test('quiz answers withheld and server-side assessment saved',async()=>{let r=await req('/questions?subject='+subject);assert.ok(r.data.questions.length);assert.ok(r.data.questions.every(q=>!('correct' in q)&&!('explanation' in q)));
  const answers=r.data.questions.map(q=>({id:q.id,choice:1}));
  r=await req('/attempts','POST',{subject,answers},studentCookie);assert.equal(r.status,200);assert.equal(r.data.total,answers.length);assert.equal(r.data.score,r.data.review.filter(q=>q.choice===q.correct).length);assert.equal(r.data.state.attempts.length,1);
  r=await req('/attempts','POST',{subject,answers:[]},studentCookie);assert.equal(r.status,400);
});
test('guest practice scores without exposing account state or saving attempts',async()=>{
  const questions=(await req('/questions?subject='+subject)).data.questions;
  const answers=questions.map(q=>({id:q.id,choice:0}));
  const count=(await req('/me','GET',undefined,studentCookie)).data.state.attempts.length;
  const r=await req('/practice','POST',{subject,answers});
  assert.equal(r.status,200);assert.equal(r.data.total,questions.length);
  assert.equal(r.data.score,r.data.review.filter(q=>q.choice===q.correct).length);
  assert.ok(!('state' in r.data));assert.ok(r.data.review.every(q=>q.choice===0));
  const signed=await req('/practice','POST',{subject,answers},studentCookie);
  assert.equal(signed.status,200);assert.ok(!('state' in signed.data));
  const bad=await req('/practice','POST',{subject,answers:answers.map(a=>({...a,choice:99}))});
  assert.equal(bad.status,400);
  assert.equal((await req('/attempts','POST',{subject,answers})).status,401);
  assert.equal((await req('/me','GET',undefined,studentCookie)).data.state.attempts.length,count);
});
test('tutor fallback searches real catalog without a provider',async()=>{const r=await req('/tutor','POST',{question:'Math',subject},studentCookie);assert.equal(r.status,200);assert.equal(r.data.mode,'resources');assert.equal(r.data.answer,null);assert.ok(r.data.files.length>0);});
test('admin login, announcement, quiz authoring and safe sync failure',async()=>{let r=await req('/login','POST',{email:'admin@example.test',password:'test-admin-password'});assert.equal(r.status,200);assert.equal(r.data.user.role,'admin');adminCookie=r.cookie;
  r=await req('/admin/announcements','POST',{title:'Notice',body:'A test notice'},adminCookie);assert.equal(r.status,201);
  r=await req('/catalog');assert.equal(r.data.announcements[0].title,'Notice');
  r=await req('/admin/questions','POST',{subject,question:'New question',options:['a','b','c','d'],correct:2,explanation:'Explanation'},adminCookie);assert.equal(r.status,201);
  r=await req('/admin/sync','POST',{},adminCookie);assert.equal(r.status,503);
});
test('term filtering, media security and legacy lab redirect',async()=>{
  const r=await req('/files?term=2');assert.equal(r.data.total,292);assert.ok(r.data.files.every(f=>f.term===2));const videos=await req('/files?media=video');assert.equal(videos.data.total,111);const audio=await req('/files?media=audio');assert.equal(audio.data.total,9);
  const h=await fetch(base+'/api/health');assert.match(h.headers.get('content-security-policy'),/frame-src https:\/\/www.youtube-nocookie.com https:\/\/drive.google.com/);
  const redir=await fetch(base+'/physics-1-lab/experiments/01-simple-pendulum.html',{redirect:'manual'});assert.equal(redir.status,302);assert.equal(redir.headers.get('location'),'/#labs?subject=01-simple-pendulum');
});
test('learning data, lab books and video progress are isolated',async()=>{
  const l=await req('/lab-book','POST',{slug:'01-simple-pendulum',readings:[{x:.6,y:15.54,mode:'sim'}],notes:'Measured',complete:true},studentCookie);assert.equal(l.status,200);assert.equal(l.data.labBooks[0].complete,1);
  const other=await req('/me','GET',undefined,otherCookie);assert.deepEqual(other.data.state.labBooks,[]);assert.deepEqual(other.data.state.watched,[]);
  const invalid=await req('/lab-book','POST',{slug:'01-simple-pendulum',readings:[{x:-1,y:0,mode:'sim'}],notes:'',complete:false},studentCookie);assert.equal(invalid.status,400);
  const video=await req('/video-progress','POST',{id:'hepIhJAYx8I',watched:true},studentCookie);assert.equal(video.status,200);assert.deepEqual(video.data.watched,['hepIhJAYx8I']);
  const v=await req('/video-progress','POST',{id:'not-valid',watched:true},studentCookie);assert.equal(v.status,400);
});
test('student notes support creation, editing, deletion and ownership',async()=>{
  let r=await req('/notes','POST',{title:'Lab notes',body:'Pendulum',subject},studentCookie);assert.equal(r.status,201);const id=r.data.notes[0].id;
  await req('/notes/'+id,'PATCH',{title:'Unauthorized',body:'Attempt',subject},otherCookie);
  r=await req('/notes/'+id,'PATCH',{title:'Updated',body:'New observations',subject},studentCookie);assert.equal(r.data.notes[0].title,'Updated');
  await req('/notes/'+id,'DELETE',undefined,otherCookie);r=await req('/me','GET',undefined,studentCookie);assert.equal(r.data.state.notes.length,1);
  r=await req('/notes/'+id,'DELETE',undefined,studentCookie);assert.deepEqual(r.data.notes,[]);
});
test('daily discovery hides the answer, scores once, isolates accounts and supports guests',async()=>{
  const d=await req('/discovery/daily');assert.equal(d.status,200);assert.equal(d.data.account,false);assert.equal(d.data.result,null);assert.ok(!('correct' in d.data.question)&&!('explanation' in d.data.question));assert.equal(d.data.stats.week.length,7);
  const body={day:d.data.day,id:d.data.question.id,choice:0};
  const invalid=await req('/discovery/daily','POST',{...body,choice:5},studentCookie);assert.equal(invalid.status,400);
  const stale=await req('/discovery/daily','POST',{...body,day:'2000-01-01'},studentCookie);assert.equal(stale.status,409);
  const guest=await req('/discovery/daily','POST',body);assert.equal(guest.status,200);assert.equal(guest.data.account,false);assert.ok(guest.data.result.explanation.ar);
  const first=await req('/discovery/daily','POST',body,studentCookie);assert.equal(first.status,200);assert.equal(first.data.stats.days,1);assert.equal(first.data.stats.streak,1);
  const second=await req('/discovery/daily','POST',{...body,choice:1},studentCookie);assert.deepEqual(second.data.result,first.data.result);assert.equal(second.data.stats.points,first.data.stats.points);
  const persisted=await req('/discovery/daily','GET',undefined,studentCookie);assert.deepEqual(persisted.data.result,first.data.result);assert.equal(persisted.data.stats.week.at(-1).done,true);
  const other=await req('/discovery/daily','GET',undefined,otherCookie);assert.equal(other.data.result,null);assert.equal(other.data.stats.days,0);
});
test('spaced flashcard review computes due dates on the server and protects ownership',async()=>{
  let r=await req('/flashcards/'+cardId,'PATCH',{rating:'again'},studentCookie);assert.equal(r.status,200);let c=r.data.flashcards.find(c=>c.id===cardId);assert.equal(c.review_count,1);assert.ok(c.review_due>Date.now()+540000&&c.review_due<Date.now()+660000);
  r=await req('/flashcards/'+cardId,'PATCH',{rating:'easy'},studentCookie);c=r.data.flashcards.find(c=>c.id===cardId);assert.equal(c.review_interval,7);assert.equal(c.review_count,2);assert.ok(c.review_due>Date.now()+6*86400000);
  const other=await req('/flashcards/'+cardId,'PATCH',{rating:'good'},otherCookie);assert.equal(other.status,404);
  const invalid=await req('/flashcards/'+cardId,'PATCH',{rating:'madeup'},studentCookie);assert.equal(invalid.status,400);
  r=await req('/flashcards/'+cardId,'PATCH',{learned:false},studentCookie);assert.equal(r.data.flashcards.find(c=>c.id===cardId).review_due,0);
});
test('logout invalidates server session',async()=>{await req('/logout','POST',{},studentCookie);const r=await req('/me','GET',undefined,studentCookie);assert.equal(r.data.user,null);});

test('term-two practice: every verified introductory subject has at least four valid questions',async()=>{
 const ids=['digital-circuits','programming','english-2','technical-writing','computing-economics','computing-society','social-context','math-2','information-systems','physics-2','communication-2'];
 for(const id of ids){
  const subject='term2-'+id;
  const query=await req('/questions?subject='+subject);
  assert.equal(query.status,200);assert.ok(query.data.questions.length>=4);
  assert.ok(query.data.questions.every(q=>q.options.length===4&&!('correct' in q)));
  const r=await req('/practice','POST',{subject,answers:query.data.questions.map(q=>({id:q.id,choice:0}))});
  assert.equal(r.status,200);assert.equal(r.data.total,query.data.questions.length);
  assert.ok(r.data.review.every(q=>q.correct>=0&&q.correct<q.options.length&&q.explanation));
 }
});

test('published catalog contains only reviewed unique educational link records',async()=>{
 const all=[];for(let offset=0;offset<1370;offset+=40){const r=await req('/files?offset='+offset);assert.equal(r.status,200);all.push(...r.data.files);}
 assert.equal(all.length,1370);assert.equal(new Set(all.map(f=>f.id)).size,1370);
 assert.ok(all.every(f=>f.url==='https://drive.google.com/file/d/'+f.id+'/view'));
 assert.ok(all.every(f=>!/\.(?:zip|rar|7z|exe|apk|msi|bat|cmd)$/i.test(f.name)));
 assert.ok(all.every(f=>!f.trail.some(t=>t.includes('تلخيصات طلاب'))));
 const admin=await req('/admin/overview','GET',undefined,adminCookie);assert.equal(admin.data.syncConfigured,false);
 assert.equal((await req('/admin/sync','POST',{},adminCookie)).status,503);
});
