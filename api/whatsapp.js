import crypto from 'node:crypto';
import {db,notify} from './_lib.js';
export function GET(req){const q=new URL(req.url).searchParams;return process.env.WA_VERIFY&&q.get('hub.verify_token')===process.env.WA_VERIFY?new Response(q.get('hub.challenge')):new Response('no',{status:403})}
export async function POST(req){const raw=await req.text();
if(!process.env.WA_APP_SECRET)return new Response('not set up',{status:503});
const want=Buffer.from('sha256='+crypto.createHmac('sha256',process.env.WA_APP_SECRET).update(raw).digest('hex'));
const got=Buffer.from(req.headers.get('x-hub-signature-256')||'');
if(want.length!==got.length||!crypto.timingSafeEqual(want,got))return new Response('bad signature',{status:401});
for(const e of JSON.parse(raw).entry||[])for(const c of e.changes||[])for(const m of c.value.messages||[]){
const r=await db('leads_in',{method:'POST',body:JSON.stringify({user_id:process.env.OWNER_ID,name:c.value.contacts?.[0]?.profile?.name,contact:m.from,message:(m.text?.body||m.type).slice(0,1000)})});
if(!r.ok)return new Response('retry',{status:500});
await notify(process.env.OWNER_ID,`New WhatsApp message from ${m.from}`)}
return new Response('ok')}
