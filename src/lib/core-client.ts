export const money=(paisa:number)=>new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(paisa/100);
export const date=(value:string|Date)=>new Intl.DateTimeFormat('en-PK',{timeZone:'Asia/Karachi',day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
export const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function can(role:string, action:string){return role==='ADMIN'||(role==='OWNER'&&['read','payment','share','export'].includes(action))||(role==='SUPERVISOR'&&['read','stock','attendance','purchase','worker','import','export'].includes(action));}
