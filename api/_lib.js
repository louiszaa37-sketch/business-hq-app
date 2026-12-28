const E=process.env;
export const reply=(o,status=200)=>Response.json(o,{status});
export const db=(path,init={})=>fetch(E.SUPABASE_URL+'/rest/v1/'+path,{...init,headers:{apikey:E.SUPABASE_SERVICE_KEY,authorization:'Bearer '+E.SUPABASE_SERVICE_KEY,'content-type':'application/json'}});
export async function notify(userId,text){if(userId!==E.OWNER_ID||!E.TG_TOKEN)return;
try{await fetch(`https://api.telegram.org/bot${E.TG_TOKEN}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:E.TG_CHAT,text})})}catch(e){}}
export async function isOwner(req){const r=await fetch(E.SUPABASE_URL+'/auth/v1/user',{headers:{apikey:E.SUPABASE_SERVICE_KEY,authorization:req.headers.get('authorization')||''}});return r.ok&&(await r.json()).id===E.OWNER_ID}
