import {db,reply,notify} from './_lib.js';
export async function POST(req){const f=await req.formData();if(f.get('website'))return reply({ok:true});
const key=String(f.get('key'));if(!/^[0-9a-f-]{36}$/.test(key))return reply({error:'Bad key'},400);
const[w]=await(await db('workspaces?select=user_id&form_key=eq.'+key)).json();if(!w)return reply({error:'Unknown form'},404);
const get=(k,n)=>String(f.get(k)||'').slice(0,n);
const r=await db('leads_in',{method:'POST',body:JSON.stringify({user_id:w.user_id,name:get('name',100),contact:get('contact',100),message:get('message',1000)})});
if(r.ok)await notify(w.user_id,`New website lead: ${get('name',100)}, ${get('contact',100)}`);
return r.ok?new Response('Thank you, we will be in touch.'):reply({error:'Could not save'},500)}
