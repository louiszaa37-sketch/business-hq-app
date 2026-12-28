import {isOwner,reply} from './_lib.js';
export async function POST(req){if(!await isOwner(req))return reply({error:'Not allowed'},403);
if(!process.env.HOOK_URL)return reply({skipped:true});
const r=await fetch(process.env.HOOK_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(await req.json())});
return reply({ok:r.ok},r.ok?200:502)}
