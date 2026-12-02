import { db } from '../src/lib/db';
import { passwordHash,token,hash } from '../src/lib/core';
import { movement,payment } from '../src/lib/service';
async function main(){
const credentials=[['admin@volcan.demo','Ayesha Khan','ADMIN',process.env.ADMIN_PASSWORD],['owner@volcan.demo','Hamza Malik','OWNER',process.env.OWNER_PASSWORD],['supervisor@volcan.demo','Bilal Ahmed','SUPERVISOR',process.env.SUPERVISOR_PASSWORD]];
for(const [, , ,p] of credentials)if(!p||p.length<12)throw new Error('Set all three staff passwords to at least 12 characters before seeding');
await db.$executeRawUnsafe('ALTER TABLE "Material" DROP CONSTRAINT IF EXISTS material_nonnegative');
await db.$executeRawUnsafe('ALTER TABLE "Material" ADD CONSTRAINT material_nonnegative CHECK (stock >= 0)');
await db.$executeRawUnsafe('ALTER TABLE "Bill" DROP CONSTRAINT IF EXISTS bill_balances');
await db.$executeRawUnsafe('ALTER TABLE "Bill" ADD CONSTRAINT bill_balances CHECK (amount > 0 AND paid >= 0 AND paid <= amount)');
await db.$executeRawUnsafe('ALTER TABLE "Payment" DROP CONSTRAINT IF EXISTS payment_positive');
await db.$executeRawUnsafe('ALTER TABLE "Payment" ADD CONSTRAINT payment_positive CHECK (amount > 0)');
const definitions=[{id:'site-gulberg',name:'Gulberg Residence',location:'Gulberg III, Lahore',budget:4500000000,progress:42},{id:'site-bahria',name:'Bahria Commercial Plaza',location:'Bahria Town, Rawalpindi',budget:8500000000,progress:26}];
for(const s of definitions)await db.site.upsert({where:{id:s.id},create:s,update:{}});
for(const [email,name,role,password] of credentials)await db.user.upsert({where:{email:email!},update:{},create:{email:email!,name:name!,role:role!,password:passwordHash(password!),siteId:role==='SUPERVISOR'?'site-gulberg':null}});
for(const [index,s] of definitions.entries()){
const prefix=index===0?'GR':'BC';
const specs=[['cement','Cement · 50kg','bags',index===0?500:350,145000,index===0?310:250,60],['steel','Grade 60 steel','kg',index===0?2500:4000,26500,index===0?1800:3200,1000],['sand','Ravi sand','cft',index===0?1800:2400,8500,index===0?1200:1700,500]] as const;
for(const [key,name,unit,qty,rate,used,minimum] of specs){const id=`${prefix}-${key}`;await db.material.upsert({where:{id},update:{},create:{id,siteId:s.id,name,unit,minimum}});const billId=`${prefix}-bill-${key}`;await db.bill.upsert({where:{id:billId},update:{},create:{id:billId,siteId:s.id,reference:`${prefix}-INV-${key.toUpperCase()}-01`,supplier:key==='cement'?'Falcon Cement Traders (fictional)':key==='steel'?'Punjab Steel Supply (fictional)':'Ravi Aggregates (fictional)',category:'Materials',amount:qty*rate,date:new Date('2026-11-24T09:00:00+05:00')}});if(!await db.movement.findUnique({where:{reference:`${prefix}-GRN-${key}`}}))await movement(id,qty,`${prefix}-GRN-${key}`,billId);if(!await db.movement.findUnique({where:{reference:`${prefix}-USE-${key}`}}))await movement(id,-used,`${prefix}-USE-${key}`);if(!await db.payment.findUnique({where:{reference:`${prefix}-PAY-${key}`}}))await payment(billId,Math.round(qty*rate*.6),`${prefix}-PAY-${key}`);}
const transportId=prefix+'-transport';await db.bill.upsert({where:{id:transportId},update:{},create:{id:transportId,siteId:s.id,reference:prefix+'-TR-001',supplier:'City Haulage (fictional)',category:'Transport',amount:3500000,date:new Date('2026-11-26T10:00:00+05:00')}});
for(const [i,[name,trade,rate]] of ([['Imran Ali','Mason',250000],['Shahid Raza','Steel fixer',280000],['Usman Akram','Helper',150000]] as const).entries()){const id=`${prefix}-worker-${i}`;await db.worker.upsert({where:{id},update:{},create:{id,siteId:s.id,name,trade,dailyRate:rate}});for(const day of ['2026-11-27','2026-11-28','2026-11-30'])await db.attendance.upsert({where:{workerId_day:{workerId:id,day}},update:{},create:{workerId:id,day,units:i===2&&day==='2026-11-28'?0:1,rate}});}}
console.log('Seed complete: two fictional sites, three roles, stock receipts/usage, bills, partial payments and attendance.');
}
main().finally(()=>db.$disconnect());
