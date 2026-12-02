import { cookies } from 'next/headers';
import { db } from './db';
import { hash,can } from './core';
export async function user(){const value=(await cookies()).get('volcan_session')?.value;if(!value)return null;const session=await db.session.findUnique({where:{hash:hash(value)},include:{user:true}});return session&&session.expiresAt>new Date()?session.user:null;}
export async function requireUser(action='read'){const u=await user();if(!u)throw new Error('Unauthorized');if(!can(u.role,action))throw new Error('Forbidden');return u;}
export function siteScope(u:{role:string;siteId:string|null},siteId:string){if(u.role==='SUPERVISOR'&&u.siteId!==siteId)throw new Error('Forbidden');}
