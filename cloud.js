const sb=supabase.createClient(SB_URL,SB_ANON);
let uid,calKey,formKey,timer,ready=false,answer='';
window.cloudSave=()=>{if(!ready)return;clearTimeout(timer);timer=setTimeout(async()=>{const{error}=await sb.from('workspaces').update({data:S}).eq('user_id',uid);if(error)alert('Cloud save failed: '+error.message)},600)};
const gate=document.createElement('div');
gate.style.cssText='position:fixed;inset:0;background:var(--bg);display:grid;place-content:center;z-index:20';
gate.innerHTML='<form id="auth" style="flex-direction:column;width:280px"><h1>Business HQ</h1><input name="email" type="email" placeholder="Email" required><input name="password" type="password" minlength="8" placeholder="Password" required><button class="b">Sign in</button><button class="b s" name="up" value="1">Create account</button></form>';
document.body.append(gate);
gate.onsubmit=async e=>{e.preventDefault();e.stopPropagation();const o=Object.fromEntries(new FormData(e.target));const c={email:o.email,password:o.password};const{data,error}=e.submitter.name?await sb.auth.signUp(c):await sb.auth.signInWithPassword(c);if(error)alert(error.message);else if(!data.session)alert('Check your email to confirm, then sign in.');else start(data.session)};
async function start(session){uid=session.user.id;let{data,error}=await sb.from('workspaces').select().eq('user_id',uid).maybeSingle();if(error)return alert(error.message);
if(!data){({data,error}=await sb.from('workspaces').insert({user_id:uid,data:{open:0,auto:1}}).select().single());if(error)return alert(error.message)}
S=data.data;formKey=data.form_key;calKey=data.cal_key;ready=true;gate.remove();draw();pull();setInterval(pull,60000)}
async function pull(){if(document.activeElement.matches('input,textarea,select'))return;const{data}=await sb.from('leads_in').select().order('id');if(!data?.length)return;
data.forEach(l=>R('Leads').push([l.name||l.contact,[l.message,l.contact].filter(Boolean).join(' | '),0,day(0),'New']));
save();await sb.from('leads_in').delete().in('id',data.map(l=>l.id));draw()}
async function api(path,body){const{data}=await sb.auth.getSession();const r=await fetch('/api/'+path,{method:'POST',headers:{authorization:'Bearer '+data.session.access_token,'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw Error(j.error);return j}
const btn=(t,fn)=>{const b=document.createElement('button');b.className='b s';b.textContent=t;b.onclick=e=>{e.stopPropagation();fn()};return b};
const csv=rows=>rows.map(r=>r.map(c=>{let t=String(c??'');if(/^[=+\-@]/.test(t))t="'"+t;return'"'+t.replace(/"/g,'""')+'"'}).join(',')).join('\n');
function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv([F(v).map(f=>f.n),...R(v).map(r=>r.slice(0,F(v).length))])],{type:'text/csv'}));a.download=v+'.csv';a.click()}
function importBank(){const i=document.createElement('input');i.type='file';i.accept='.csv';i.onchange=async()=>{let n=0,skip=0;for(const line of (await i.files[0].text()).split(/\r?\n/)){const[d,desc,amt]=line.split(',').map(x=>x.replace(/"/g,'').trim());const a=Number(amt);if(!/^\d{4}-\d\d-\d\d$/.test(d)||!a){skip++;continue}
if(R('Transactions').some(r=>r[3]==d&&r[0]==desc&&r[2]==Math.abs(a))){skip++;continue}R('Transactions').push([desc,'Bank',Math.abs(a),d,a>0?'Income':'Expense']);n++}save();draw();alert(`${n} imported, ${skip} skipped`)};i.click()}
function printInvoice(r){const w=open('');w.document.write(`<body style="font:16px sans-serif;padding:40px"><h1>Payment request</h1><p>To: ${esc(r[0])}</p><h2>₪${esc(r[1])}</h2><p>Due: ${esc(r[2])}</p><p>This is not a tax invoice.</p>`);w.document.close();w.print()}
const note=r=>`Hello ${r[0]}, a reminder that ₪${r[1]} was due on ${r[2]}. Thank you.${S.payLink?' Pay here: '+S.payLink:''}`;
const baseAuto=auto;
auto=function(k,r){baseAuto(k,r);if(ready)api('hook',{section:k,record:Object.fromEntries(F(k).map((f,i)=>[f.n,r[i]]))}).catch(()=>{})};
const base=draw;
draw=function(){base();if(!ready)return;const bar=document.createElement('div');
if(M[v])bar.append(btn('Export CSV',download));
if(v=='Transactions')bar.append(btn('Import bank CSV (date,description,amount)',importBank));
if(v=='Invoices')main.querySelectorAll('[data-del]').forEach(d=>{const r=R(v)[d.dataset.del];d.parentNode.append(btn('PDF',()=>printInvoice(r)),btn('WhatsApp',()=>open('https://wa.me/?text='+encodeURIComponent(note(r)))),btn('Email',async()=>{const to=prompt('Customer email');if(to)try{await api('email',{to,text:note(r)});alert('Sent')}catch(e){alert(e.message)}}))});
if(v=='Leads'){const t=document.createElement('textarea');t.rows=6;t.style.width='100%';t.readOnly=true;t.value=`<form method="post" action="${location.origin}/api/lead">\n<input type="hidden" name="key" value="${formKey}">\n<input name="website" style="display:none">\n<input name="name" placeholder="Name" required> <input name="contact" placeholder="Phone" required>\n<textarea name="message"></textarea><button>Send</button>\n</form>`;bar.append('Paste into your website to capture leads:',t)}
if(v=='Home'){const i=document.createElement('input'),p=document.createElement('p');i.placeholder='Ask about your business';p.style.whiteSpace='pre-wrap';p.textContent=answer;bar.append(i,btn('Ask AI',async()=>{p.textContent='Thinking…';try{answer=(await api('ai',{question:i.value,data:S})).text}catch(e){answer=e.message}p.textContent=answer}),p)}
if(v=='Settings'){const p=document.createElement('input'),c=document.createElement('input');p.placeholder='Your payment link (https://…)';p.value=S.payLink||'';p.onchange=e=>{e.stopPropagation();S.payLink=p.value.trim();save()};c.readOnly=true;c.value=location.origin+'/api/calendar?key='+calKey;c.style.width='100%';bar.append(p,' Calendar link (keep private): ',c)}
bar.append(btn('Sign out',async()=>{await sb.auth.signOut();localStorage.clear();location.reload()}));main.append(bar)};
sb.auth.getSession().then(({data})=>data.session&&start(data.session));
