import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
export const hash = (value:string) => createHash('sha256').update(value).digest('hex');
export const token = () => randomBytes(32).toString('base64url');
export function passwordHash(password:string){const salt=randomBytes(16).toString('hex');return `${salt}:${scryptSync(password,salt,64).toString('hex')}`;}
export function passwordMatches(password:string, stored:string){const [salt,key]=stored.split(':');const candidate=scryptSync(password,salt,64);return timingSafeEqual(candidate,Buffer.from(key,'hex'));}
export const money=(paisa:number)=>new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(paisa/100);
export const date=(value:string|Date)=>new Intl.DateTimeFormat('en-PK',{timeZone:'Asia/Karachi',day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
export const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function can(role:string, action:string){return role==='ADMIN'||(role==='OWNER'&&['read','payment','share','export'].includes(action))||(role==='SUPERVISOR'&&['read','stock','attendance','purchase','worker','import','export'].includes(action));}
export function balance(amount:number,paid:number,payment:number){if(!Number.isSafeInteger(payment)||payment<=0||paid+payment>amount)throw new Error('Payment must be positive and no greater than the outstanding balance');return paid+payment;}
export function stockAfter(stock:number,change:number){if(!Number.isSafeInteger(change)||change===0||stock+change<0)throw new Error('Insufficient stock or invalid quantity');return stock+change;}
export function csvCell(value:unknown){let s=String(value??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
