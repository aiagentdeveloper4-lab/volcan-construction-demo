import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser,siteScope } from '@/lib/auth';
import { hash,token } from '@/lib/core';
import { movement,payment } from '@/lib/service';
const text=z.string().trim().min(1).max(160),int=z.number().int().positive().max(10000000000);
const schemas={site:z.object({name:text,location:text,budget:int,progress:z.number().int().min(0).max(100)}),material:z.object({siteId:text,name:text,unit:text,minimum:z.number().int().min(0)}),stock:z.object({materialId:text,quantity:z.number().int().refine(n=>n!==0),reference:text,billId:z.string().optional()}),purchase:z.object({siteId:text,reference:text,supplier:text,category:z.enum(['Materials','Equipment','Transport','Other']),amount:int}),payment:z.object({billId:text,amount:int,reference:text}),worker:z.object({siteId:text,name:text,trade:text,dailyRate:int}),attendance:z.object({workerId:text,day:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),units:z.number().int().min(0).max(2)}),share:z.object({siteId:text,hours:z.number().int().min(1).max(168)}),revoke:z.object({id:text})};
export async function POST(req:NextRequest){try{if(req.headers.get('origin')!==req.nextUrl.origin)throw new Error('Forbidden');const body=await req.json();const action=body.action as keyof typeof schemas;if(!schemas[action])throw new Error('Unknown action');const permission=action==='revoke'?'share':action==='material'?'stock':action;const u=await requireUser(permission);const d=schemas[action].parse(body.data) as any;if(d.siteId)siteScope(u,d.siteId);let result:unknown;
if(action==='site')result=await db.site.create({data:d});
if(action==='material')result=await db.material.create({data:d});
if(action==='purchase')result=await db.bill.create({data:d});
if(action==='worker')result=await db.worker.create({data:d});
if(action==='stock'){const m=await db.material.findUniqueOrThrow({where:{id:d.materialId}});siteScope(u,m.siteId);result=await movement(d.materialId,d.quantity,d.reference,d.billId||undefined);}
if(action==='payment'){const b=await db.bill.findUniqueOrThrow({where:{id:d.billId}});siteScope(u,b.siteId);result=await payment(d.billId,d.amount,d.reference);}
if(action==='attendance'){const w=await db.worker.findUniqueOrThrow({where:{id:d.workerId}});siteScope(u,w.siteId);if(Number.isNaN(Date.parse(d.day))||new Date(d.day).toISOString().slice(0,10)!==d.day)throw new Error('Invalid attendance date');result=await db.attendance.upsert({where:{workerId_day:{workerId:d.workerId,day:d.day}},create:{...d,rate:w.dailyRate},update:{units:d.units}});}
if(action==='share'){const value=token();const share=await db.share.create({data:{hash:hash(value),siteId:d.siteId,expiresAt:new Date(Date.now()+d.hours*3600000)}});result={id:share.id,url:`${req.nextUrl.origin}/demo/${value}`,expiresAt:share.expiresAt};}
if(action==='revoke')result=await db.share.update({where:{id:d.id},data:{revoked:true}});
return NextResponse.json({ok:true,result});}catch(e){const message=e instanceof Error?e.message:'Request failed';const status=message==='Unauthorized'?401:message==='Forbidden'?403:400;return NextResponse.json({error:message.includes('Unique constraint')?'Reference already exists':message},{status});}}
