import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
const root=path.resolve('.runtime/postgres');
const bin=path.resolve('../../.tools/postgresql-17.11/pgsql/bin');
fs.mkdirSync(root,{recursive:true});
function run(name,args){const r=spawnSync(path.join(bin,name+'.exe'),args,{encoding:'utf8',windowsHide:true});if(r.status!==0)throw new Error(r.stderr);return r.stdout;}
if(!fs.existsSync(path.join(root,'PG_VERSION'))){run('initdb',['-D',root,'-U','construction_test','-A','trust','--encoding=UTF8','--locale=C']);fs.appendFileSync(path.join(root,'postgresql.conf'),"\nlisten_addresses='127.0.0.1'\nport=15440\n");}
if(spawnSync(path.join(bin,'pg_ctl.exe'),['-D',root,'status'],{stdio:'ignore',windowsHide:true}).status!==0){const started=spawnSync(path.join(bin,'pg_ctl.exe'),['-D',root,'-l',path.resolve('.runtime/postgres.log'),'-w','start'],{stdio:'ignore',windowsHide:true});if(started.status!==0)throw new Error('Local test PostgreSQL failed to start');}
if(!fs.existsSync('.env')){fs.writeFileSync('.env',`DATABASE_URL="postgresql://construction_test@127.0.0.1:15440/postgres"\nAPP_ORIGIN="http://localhost:3300"\nADMIN_PASSWORD="${randomBytes(24).toString('base64url')}"\nOWNER_PASSWORD="${randomBytes(24).toString('base64url')}"\nSUPERVISOR_PASSWORD="${randomBytes(24).toString('base64url')}"\n`);}
console.log('Isolated construction test PostgreSQL ready. Credentials saved in ignored .env.');
