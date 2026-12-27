import type {Personal} from './types';

// Device-only guest state. Never copied into the authenticated account or sent to the API.
export type GuestProgress=Pick<Personal,'tasks'|'attempts'|'watched'>;
export const guestKeys={tasks:'fcai-guest-tasks-v1',attempts:'fcai-guest-attempts-v1',watched:'fcai-v3-watched'} as const;
function array(key:string):unknown[]{try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch{return []}}
function record(v:unknown):v is Record<string,unknown>{return !!v&&typeof v==='object'&&!Array.isArray(v)}
export function readGuestProgress():GuestProgress{
 const tasks=array(guestKeys.tasks).filter((t):t is GuestProgress['tasks'][number]=>record(t)&&Number.isSafeInteger(t.id)&&typeof t.title==='string'&&typeof t.subject==='string'&&typeof t.due==='string'&&(t.done===0||t.done===1)).slice(0,500);
 const attempts=array(guestKeys.attempts).filter((a):a is GuestProgress['attempts'][number]=>record(a)&&Number.isSafeInteger(a.id)&&typeof a.subject==='string'&&typeof a.score==='number'&&Number.isInteger(a.score)&&typeof a.total==='number'&&Number.isInteger(a.total)&&a.total>0&&a.score>=0&&a.score<=a.total&&typeof a.created==='string'&&Number.isFinite(Date.parse(a.created))).slice(0,25);
 const watched=[...new Set(array(guestKeys.watched).filter((v):v is string=>typeof v==='string'&&/^[\w-]{11}$/.test(v)))];
 return {tasks,attempts,watched};
}
