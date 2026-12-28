import {db} from './_lib.js';
const dates={Leads:3,Invoices:2,Bills:2,Tasks:2,Projects:3,Appointments:2};
const done=/^(Won|Lost|Paid|Done|Cancelled)$/;
export async function GET(req){const key=new URL(req.url).searchParams.get('key')||'';
if(!/^[0-9a-f-]{36}$/.test(key))return new Response('no',{status:400});
const[w]=await(await db('workspaces?select=data&cal_key=eq.'+key)).json();if(!w)return new Response('no',{status:404});
const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BusinessHQ//EN'];
for(const[k,i]of Object.entries(dates))(w.data[k]||[]).forEach((r,n)=>{const d=r[i];if(!d||r.slice(0,6).some(x=>done.test(x)))return;
const end=new Date(d+'T00:00:00Z');end.setUTCDate(end.getUTCDate()+1);
out.push('BEGIN:VEVENT',`UID:${k}-${n}-${d}@businesshq`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d{3}/g,''),'DTSTART;VALUE=DATE:'+d.replace(/-/g,''),'DTEND;VALUE=DATE:'+end.toISOString().slice(0,10).replace(/-/g,''),'SUMMARY:'+`${k}: ${r[0]}`.replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,' '),'END:VEVENT')});
out.push('END:VCALENDAR');return new Response(out.join('\r\n'),{headers:{'content-type':'text/calendar; charset=utf-8'}})}
