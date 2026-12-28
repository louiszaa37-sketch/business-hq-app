import {isOwner,reply} from './_lib.js';
export async function POST(req){if(!await isOwner(req))return reply({error:'Not allowed. Check OWNER_ID.'},403);
const{to,text}=await req.json();
const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+process.env.RESEND_KEY,'content-type':'application/json'},body:JSON.stringify({from:process.env.MAIL_FROM,to,subject:'Payment reminder',text})});
return r.ok?reply({ok:true}):reply({error:'Email failed. Check Resend setup.'},502)}
