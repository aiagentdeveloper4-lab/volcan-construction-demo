import fs from 'node:fs';
import path from 'node:path';
const auth=JSON.parse(fs.readFileSync(path.join(process.env.APPDATA,'com.vercel.cli','Data','auth.json'),'utf8'));
const project=JSON.parse(fs.readFileSync('.vercel/project.json','utf8'));
const r=await fetch(`https://api.vercel.com/v9/projects/${project.projectId}?teamId=${project.orgId}`,{method:'PATCH',headers:{Authorization:`Bearer ${auth.token}`,'Content-Type':'application/json'},body:JSON.stringify({framework:'nextjs',buildCommand:'npm run build',ssoProtection:null})});
if(!r.ok)throw new Error(`Project configuration failed: ${r.status}`);
console.log('Construction project configured for Next.js and signed-out client link access. Application staff authentication remains enabled.');
