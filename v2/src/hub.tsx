import React,{useEffect,useState,useMemo,useRef,createContext,useContext} from 'react';
import {motion,AnimatePresence} from 'motion/react';
import {GraduationCap,LayoutDashboard,LibraryBig,ClipboardList,CalendarDays,Layers3,Calculator,FlaskConical,Sparkles,Bookmark,Bell,Search,Sun,Moon,Menu,X,ArrowUpLeft,ArrowUpRight,ChevronLeft,ChevronRight,BookOpen,FileText,CheckCircle2,Clock,Plus,Trash2,LogIn,LogOut,ShieldCheck,RefreshCw,ArrowRight,ArrowLeft,Settings2,Check,ExternalLink,PanelRightClose,Atom,Code2,MessageCircle,Globe2,BrainCircuit,Languages,Lightbulb,PenTool,Users,FolderOpen,Target,TrendingUp,Send,RotateCcw,Filter,ChevronDown,Download,AlertCircle,Eye,UserRound} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {api,blank} from './types';
import type {Catalog,User,Personal,FileItem,Subject,Question,Review,Notice} from './types';

export type Page='discovery'|'dashboard'|'search'|'academy'|'focus'|'library'|'saved'|'planner'|'flashcards'|'exams'|'gpa'|'labs'|'tutor'|'alerts'|'admin';
import type {GuestProgress} from './guestProgress';

export type Context={lang:'ar'|'en';tr:(ar:string,en:string)=>string;catalog:Catalog;user:User|null;personal:Personal;guest:GuestProgress;saveGuest:<K extends keyof GuestProgress>(key:K,value:GuestProgress[K])=>void;setPersonal:React.Dispatch<React.SetStateAction<Personal>>;navigate:(page:Page,subject?:string)=>void;guard:()=>boolean;notify:(message:string)=>void;run:<T>(work:()=>Promise<T>)=>Promise<T|undefined>;refresh:()=>Promise<void>};
export const Ctx=createContext<Context>(null!);export const useHub=()=>useContext(Ctx);
