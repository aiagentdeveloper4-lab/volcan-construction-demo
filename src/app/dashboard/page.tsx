import { redirect } from 'next/navigation';
import { user } from '@/lib/auth';
import { snapshot } from '@/lib/service';
import { db } from '@/lib/db';
import Workspace from '@/components/workspace';
export const dynamic='force-dynamic';
export default async function Dashboard(){const u=await user();if(!u)redirect('/login');const sites=await snapshot(u.role==='SUPERVISOR'?u.siteId!:undefined);const shares=['ADMIN','OWNER'].includes(u.role)?await db.share.findMany({select:{id:true,siteId:true,expiresAt:true,revoked:true},orderBy:{createdAt:'desc'}}):[];return <Workspace data={JSON.parse(JSON.stringify(sites))} role={u.role} name={u.name} shares={JSON.parse(JSON.stringify(shares))}/>;}
