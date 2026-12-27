import React,{useEffect,useState,useMemo,useRef,createContext,useContext} from 'react';
import {motion,AnimatePresence} from 'motion/react';
import {GraduationCap,LayoutDashboard,LibraryBig,ClipboardList,CalendarDays,Layers3,Calculator,FlaskConical,Sparkles,Bookmark,Bell,Search,Sun,Moon,Menu,X,ArrowUpLeft,ArrowUpRight,ChevronLeft,ChevronRight,BookOpen,FileText,CheckCircle2,Clock,Plus,Trash2,LogIn,LogOut,ShieldCheck,RefreshCw,ArrowRight,ArrowLeft,Settings2,Check,ExternalLink,PanelRightClose,Atom,Code2,MessageCircle,Globe2,BrainCircuit,Languages,Lightbulb,PenTool,Users,FolderOpen,Target,TrendingUp,Send,RotateCcw,Filter,ChevronDown,Download,AlertCircle,Eye,UserRound} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {api,blank} from './types';
import type {Catalog,User,Personal,FileItem,Subject,Question,Review,Notice} from './types';

import {Ctx,useHub} from './hub';
import type {Page,Context} from './hub';
import {dateFormat,Btn,Empty} from './components';
import {Dashboard} from './pages/Dashboard';
import {Library,Saved} from './pages/Library';
import {Planner,Flashcards} from './pages/Study';
import {Exams,Gpa,Labs,Tutor} from './pages/Academic';
import {Alerts,Admin} from './pages/Admin';
const navigation:{page:Page;ar:string;en:string;icon:LucideIcon}[]=[
  {page:'dashboard',ar:'الرئيسية',en:'Overview',icon:LayoutDashboard},{page:'library',ar:'المكتبة الدراسية',en:'Library',icon:LibraryBig},{page:'saved',ar:'المحفوظات',en:'Saved',icon:Bookmark},
  {page:'planner',ar:'خطة المذاكرة',en:'Study planner',icon:CalendarDays},{page:'exams',ar:'مركز الاختبارات',en:'Practice exams',icon:ClipboardList},{page:'flashcards',ar:'بطاقات المراجعة',en:'Flashcards',icon:Layers3},
  {page:'gpa',ar:'حاسبة المعدل',en:'GPA calculator',icon:Calculator},{page:'labs',ar:'المعامل الافتراضية',en:'Physics labs',icon:FlaskConical},{page:'tutor',ar:'مساعد المذاكرة',en:'Study tutor',icon:Sparkles},{page:'alerts',ar:'الإعلانات',en:'Announcements',icon:Bell},
  {page:'admin',ar:'لوحة الإدارة',en:'Administration',icon:ShieldCheck}
];
const slugPage=():Page=>{const value=location.hash.slice(1).split('?')[0] as Page;return navigation.some(n=>n.page===value)?value:'dashboard';};
const initialSubject=()=>new URLSearchParams(location.hash.split('?')[1]||'').get('subject')||'';
const emptyCatalog:Catalog={subjects:[],categories:[],total:0,updated:'',grades:[],labs:[],announcements:[],aiEnabled:false};
export default function App(){
  const [lang,setLang]=useState<'ar'|'en'>(()=>localStorage.getItem('fcai-v2-lang')==='en'?'en':'ar');
  const [theme,setTheme]=useState<'light'|'dark'>(()=>localStorage.getItem('fcai-v2-theme')==='light'?'light':'dark');
  const [page,setPage]=useState<Page>(slugPage);const [subject,setSubject]=useState(initialSubject);const [catalog,setCatalog]=useState<Catalog>(emptyCatalog);const [user,setUser]=useState<User|null>(null);const [personal,setPersonal]=useState<Personal>(blank);const [loaded,setLoaded]=useState(false);const [fatal,setFatal]=useState('');const [auth,setAuth]=useState(false);const [menu,setMenu]=useState(false);const [toast,setToast]=useState('');const [globalQ,setGlobalQ]=useState('');const [query,setQuery]=useState('');const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const tr=(ar:string,en:string)=>lang==='ar'?ar:en;
  const notify=(message:string)=>{setToast(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),4200)};
  const refresh=async()=>{setCatalog(await api<Catalog>('/catalog'));};
  const initialize=async()=>{setFatal('');try{const [c,m]=await Promise.all([api<Catalog>('/catalog'),api<{user:User|null;state:Personal|null}>('/me')]);setCatalog(c);setUser(m.user);setPersonal(m.state||blank);setLoaded(true)}catch(e){setFatal(String((e as Error).message));}};
  useEffect(()=>{initialize();},[]);
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.documentElement.dataset.theme=theme;localStorage.setItem('fcai-v2-lang',lang);localStorage.setItem('fcai-v2-theme',theme)},[lang,theme]);
  useEffect(()=>{const fn=()=>{setPage(slugPage());setSubject(initialSubject());setMenu(false);window.scrollTo(0,0)};window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn)},[]);
  useEffect(()=>{const fn=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();document.getElementById('global-search')?.focus()}if(e.key==='Escape'){setAuth(false);setMenu(false)}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[]);
  const navigate=(next:Page,sub='')=>{setQuery('');setGlobalQ('');setPage(next);setSubject(sub);setMenu(false);location.hash=next+(sub?'?subject='+encodeURIComponent(sub):'');window.scrollTo(0,0);};
  const guard=()=>{if(user)return true;setAuth(true);return false;};
  async function run<T>(work:()=>Promise<T>):Promise<T|undefined>{try{return await work()}catch(e){notify((e as Error).message);return undefined}}
  const ctx:Context={lang,tr,catalog,user,personal,setPersonal,navigate,guard,notify,run,refresh};
  async function logout(){const result=await run(()=>api('/logout','POST',{}));if(result){setUser(null);setPersonal(blank);navigate('dashboard');notify(tr('تم تسجيل الخروج','Signed out'));}}
  const navButton=(n:typeof navigation[number])=><button key={n.page} className={'nav-link '+(page===n.page?'active':'')} aria-current={page===n.page?'page':undefined} onClick={()=>navigate(n.page)}><n.icon size={19} strokeWidth={1.8}/><span>{tr(n.ar,n.en)}</span>{page===n.page&&<i/>}</button>;
  const activeNav=navigation.find(n=>n.page===page)!;
  return <Ctx.Provider value={ctx}>
    <div className="app-shell"><a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>{tr('انتقل إلى المحتوى','Skip to content')}</a>
      {menu&&<button className="menu-overlay" aria-label={tr('إغلاق القائمة','Close menu')} onClick={()=>setMenu(false)}/>}
      <aside className={'sidebar '+(menu?'open':'')}>
        <button className="brand" onClick={()=>navigate('dashboard')}><span className="brand-mark"><GraduationCap size={27} strokeWidth={2.2}/></span><span><b>FCAI<span>Hub</span></b><small>{tr('مساحتك الدراسية','Student workspace')}</small></span></button>
        <div className="nav-scroll"><div className="nav-group-label">{tr('مساحة العمل','WORKSPACE')}</div>{navigation.slice(0,3).map(navButton)}
        <div className="nav-group-label">{tr('التعلّم','LEARNING')}</div>{navigation.slice(3,9).map(navButton)}
        <div className="nav-group-label">{tr('التحديثات','UPDATES')}</div>{navButton(navigation[9])}{user?.role==='admin'&&navButton(navigation[10])}</div>
        <div className="sidebar-bottom"><div className="workspace-card"><span className="campus-icon"><GraduationCap size={18}/></span><div><strong>{tr('جامعة القاهرة','Cairo University')}</strong><small>{tr('حاسبات ومعلومات · الفرقة الأولى','FCAI · First year')}</small></div></div><button className="nav-link mode" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}<span>{theme==='dark'?tr('الوضع الفاتح','Light mode'):tr('الوضع الداكن','Dark mode')}</span></button><button className="nav-link mode" onClick={()=>setLang(lang==='ar'?'en':'ar')}><Globe2 size={18}/><span>{lang==='ar'?'English':'العربية'}</span></button></div>
      </aside>
      <div className="app-body">
        <header className="topbar"><div className="crumb"><button className="icon-button mobile-menu" onClick={()=>setMenu(true)} aria-label={tr('القائمة','Menu')}><Menu size={22}/></button><span className="breadcrumb"><span>{tr('مساحة العمل','Workspace')}</span><ChevronLeft size={15} className="rtl-arrow"/><b>{tr(activeNav.ar,activeNav.en)}</b></span></div>
        <form className="global-search" onSubmit={e=>{e.preventDefault();const q=globalQ.trim();navigate('library');setQuery(q);setGlobalQ(q);}}><Search size={18}/><input id="global-search" placeholder={tr('ابحث عن مادة، محاضرة، ملف…','Search subjects, lectures, files…')} value={globalQ} onChange={e=>setGlobalQ(e.target.value)} aria-label={tr('البحث العام','Global search')}/><kbd>Ctrl K</kbd></form>
        <div className="header-actions"><button className="icon-button notification" aria-label={tr('الإعلانات','Announcements')} onClick={()=>navigate('alerts')}><Bell size={21}/>{catalog.announcements.length>0&&<i/>}</button>{user?<><span className="avatar" title={user.name}>{user.name.slice(0,2).toUpperCase()}</span><div className="header-user"><b>{user.name}</b><small>{tr('حساب الطالب','Student account')}</small></div><button className="icon-button" aria-label={tr('تسجيل الخروج','Sign out')} onClick={logout}><LogOut size={18}/></button></>:<Btn kind="secondary" onClick={()=>setAuth(true)}><LogIn size={17}/><span>{tr('دخول','Sign in')}</span></Btn>}</div></header>
        <main className="main-content" id="main" tabIndex={-1}>
          {!loaded?fatal?<Empty icon={AlertCircle} title={tr('تعذر تحميل المنصة','Could not load workspace')} desc={fatal} action={<Btn onClick={initialize}><RefreshCw size={17}/>{tr('إعادة المحاولة','Retry')}</Btn>}/>:<div className="loading"><div className="spinner"/>{tr('جاري تجهيز مساحتك…','Preparing your workspace…')}</div>:
          <motion.div key={page} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:.19}} className="page">
            {page==='dashboard'&&<Dashboard/>}{page==='library'&&<Library key={subject+'|'+query} initialSubject={subject} initialQuery={query}/>}
            {page==='saved'&&<Saved/>}{page==='planner'&&<Planner/>}{page==='flashcards'&&<Flashcards/>}{page==='exams'&&<Exams/>}{page==='gpa'&&<Gpa/>}{page==='labs'&&<Labs/>}{page==='tutor'&&<Tutor/>}{page==='alerts'&&<Alerts/>}{page==='admin'&&<Admin/>}
          </motion.div>}
        </main>
        <footer className="app-footer"><span>FCAI Hub · {tr('مساحة دراسية غير رسمية','Unofficial student workspace')}</span><span>{tr('بيانات المكتبة','Library data')} {catalog.updated?dateFormat(catalog.updated,lang):'—'}</span></footer>
      </div>
    </div>
    <AnimatePresence>{auth&&<AuthModal close={()=>setAuth(false)} success={(u,s)=>{setUser(u);setPersonal(s);setAuth(false);notify(tr('أهلاً بك!','Welcome!'));}}/>}</AnimatePresence>
    <AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0}} role="status"><CheckCircle2 size={20}/><span>{toast}</span><button onClick={()=>setToast('')} aria-label={tr('إغلاق','Close')}><X size={17}/></button></motion.div>}</AnimatePresence>
  </Ctx.Provider>;
}
function AuthModal({close,success}:{close:()=>void;success:(u:User,p:Personal)=>void}){
  const {tr}=useHub();const [register,setRegister]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setError('');setBusy(true);const data=Object.fromEntries(new FormData(e.currentTarget));try{const r=await api<{user:User;state:Personal}>(register?'/register':'/login','POST',data);success(r.user,r.state)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
  return <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><motion.section className="modal" role="dialog" aria-modal="true" aria-label={tr('حساب الطالب','Student account')} initial={{scale:.97,y:10}} animate={{scale:1,y:0}}><button className="icon-button modal-close" aria-label={tr('إغلاق','Close')} onClick={close}><X/></button><span className="brand-mark large"><GraduationCap size={32}/></span><h2>{register?tr('ابدأ رحلتك','Start your journey'):tr('أهلاً بعودتك','Welcome back')}</h2><p>{tr('مساحتك الدراسية، على كل أجهزتك.','Your study workspace, across all your devices.')}</p><form className="form-stack" onSubmit={submit}>{register&&<label>{tr('اسمك','Your name')}<input autoFocus required name="name" maxLength={80}/></label>}<label>{tr('البريد الإلكتروني','Email')}<input autoFocus={!register} required type="email" name="email" autoComplete="email"/></label><label>{tr('كلمة المرور','Password')}<input required name="password" type="password" minLength={register?10:1} maxLength={128} autoComplete={register?'new-password':'current-password'} placeholder={register?tr('10 أحرف على الأقل','At least 10 characters'):''}/></label>{error&&<div className="error-message" role="alert">{error}</div>}<Btn type="submit" disabled={busy}>{busy?tr('انتظر…','Please wait…'):register?tr('إنشاء الحساب','Create account'):tr('تسجيل الدخول','Sign in')}</Btn></form><button className="link-button" onClick={()=>{setRegister(!register);setError('')}}>{register?tr('لديك حساب؟ سجل الدخول','Already have an account? Sign in'):tr('ليس لديك حساب؟ أنشئ حسابًا','New here? Create an account')}</button></motion.section></motion.div>
}

