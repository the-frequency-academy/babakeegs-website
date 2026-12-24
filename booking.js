(function(){
// [id, name, length, where, price note]
const GROUPS=[
 ['Start here',[['intro-call','Free intro call','20 min','Phone or video','Free']]],
 ['In person',[
  ['reiki-frequency','The Reiki Immersion','90 min','In person','Breathwork, Reiki & live music · case by case, around $111/hr'],
  ['scalar-rife','Scalar & Rife Frequency Session','60 min','In person','Case by case, around $111/hr'],
  ['sound-ceremony','Sound Healing Ceremony','90 min','In person','Case by case, around $111/hr'],
  ['breathwork','Breathwork Ceremony','2 hr','In person','Case by case, around $111/hr'],
  ['reiki-group','Group Reiki Immersion','2 hr','In person','Group rates vary'],
  ['workshop','Workshop session or workshop tour','2 hr','In person · Lexington','Build a tool side by side, or tour the workshop']]],
 ['Remote · recorded for you',[
  ['distance-reiki','Remote Reiki Immersion','75 min','Video','$111 · first-timers $87'],
  ['virtual-breathwork','Virtual Breathwork Journey','90 min','Video','$111 · first-timers $87'],
  ['mentorship','1:1 Mentorship','60 min','Zoom or phone','From $222 · minimum 2 sessions'],
  ['integration','Medicine Preparation & Integration','60 min','Video','Priced personally']]],
 ['Calls & consultations',[
  ['medicine-consult','Plant medicine consultation','30 min','Phone or video','Free · after the intake form'],
  ['training-consult','Training or attunement consultation','30 min','Phone or video','Free'],
  ['device-consult','Custom device consultation','30 min','Video','Free'],
  ['event','Retreat, event or ceremonial music inquiry','30 min','Phone or video','Free']]],
 ['Students',[['dva-live','Dragon Voice Activation live session','60 min','Video','For enrolled students']]],
];
const OFF=[];GROUPS.forEach(([,l])=>l.forEach(o=>OFF.push(o)));
const $=s=>document.querySelector(s);
const sel=$('#offering'); if(!sel) return;
sel.innerHTML=GROUPS.map(([g,l])=>`<optgroup label="${g}">${l.map(o=>`<option value="${o[0]}">${o[1]} · ${o[2]}</option>`).join('')}</optgroup>`).join('');
const q=new URLSearchParams(location.search).get('offering'); if(q&&OFF.some(o=>o[0]===q)) sel.value=q;
const where=$('#where');
const cur=()=>OFF.find(o=>o[0]===sel.value);
const fmtT=t=>{let[h,m]=t.split(':').map(Number);return `${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const longDay=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
let closed=[], avail={}, today=null, maxDate=null, view=null, chosen={date:null,start:null,weekend:false};

function info(){
  const o=cur(); $('#offinfo').innerHTML=`<span>⏱ ${o[2]}</span><span>◈ ${o[3]}</span><span>✦ ${o[4]}</span>`;
  const note=$('#offnote');
  if(o[0]==='medicine-consult'){note.style.display='block';note.innerHTML='Please complete the <a href="https://form.jotform.com/252025815238050" target="_blank" rel="noopener">plant medicine intake</a> before this call.';} else note.style.display='none';
  const inPerson=/In person/.test(o[3]);
  where.innerHTML=(inPerson?['On Keegan\'s land in Lexington, SC','At my place (travel)','Not sure yet']:['Zoom','Phone','Google Meet','Not sure yet']).map(x=>`<option>${x}</option>`).join('');
}
async function load(){
  info(); chosen={date:null,start:null,weekend:false}; times(); summary();
  $('#calGrid').innerHTML='<span class="muted" style="grid-column:1/-1;padding:20px;text-align:center">Loading open days…</span>';
  try{
    const d=await fetch('/api/availability?offering='+sel.value).then(r=>r.json());
    avail={}; d.days.forEach(x=>avail[x.date]=x.slots);
    closed=d.closed||[]; today=d.today||new Date().toISOString().slice(0,10); maxDate=d.until||Object.keys(avail).sort().pop()||today;
    if(!view){view=today.slice(0,7);}
    cal();
  }catch(e){$('#calGrid').innerHTML='<span class="muted" style="grid-column:1/-1;padding:20px">Could not load the calendar. Please refresh.</span>';}
}
function cal(){
  const [y,m]=view.split('-').map(Number);
  const first=new Date(Date.UTC(y,m-1,1)), days=new Date(Date.UTC(y,m,0)).getUTCDate();
  $('#calTitle').textContent=first.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
  $('#calPrev').disabled=view<=today.slice(0,7); $('#calNext').disabled=view>=maxDate.slice(0,7);
  let h='';for(let i=0;i<first.getUTCDay();i++)h+='<span></span>';
  for(let d=1;d<=days;d++){
    const ds=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`, wd=(first.getUTCDay()+d-1)%7;
    const past=ds<=today||closed.includes(ds), beyond=ds>maxDate, wk=wd===0||wd===6;
    let cls='off', ok=false;
    if(!past&&!beyond){ if(avail[ds]&&avail[ds].length){cls='open';ok=true;} else if(wk){cls='wk';ok=true;} }
    if(ds===chosen.date) cls+=' on';
    h+=`<button type="button" class="cal-d ${cls}" ${ok?'':'disabled'} data-d="${ds}" aria-label="${longDay(ds)}">${d}</button>`;
  }
  $('#calGrid').innerHTML=h;
  $('#calGrid').querySelectorAll('.cal-d:not([disabled])').forEach(b=>b.onclick=()=>{
    chosen.date=b.dataset.d; chosen.start=null; chosen.weekend=!avail[chosen.date]; cal(); times(); summary();
    if(innerWidth<800) $('#times').scrollIntoView({behavior:'smooth',block:'center'});
  });
}
function times(){
  const t=$('#times');
  if(!chosen.date){t.innerHTML='<span class="muted">Choose a day above.</span>';return;}
  if(chosen.weekend){
    const opts=['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];
    t.innerHTML=`<p class="muted" style="margin:0 0 8px">Weekends are by request. Pick a rough start time and Keegan will confirm.</p><select id="wkt">${opts.map(o=>`<option value="${o}">${fmtT(o)}</option>`).join('')}</select>`;
    chosen.start=opts[0]; $('#wkt').onchange=e=>{chosen.start=e.target.value;summary();}; summary(); return;
  }
  const s=avail[chosen.date]||[], am=s.filter(x=>+x.slice(0,2)<12), pm=s.filter(x=>+x.slice(0,2)>=12);
  const row=(lab,l)=>l.length?`<div class="bk-trow"><span class="bk-tlab">${lab}</span><div class="bk-tgrid">${l.map(x=>`<button type="button" class="chip" data-t="${x}">${fmtT(x)}</button>`).join('')}</div></div>`:'';
  t.innerHTML=row('Morning',am)+row('Afternoon',pm);
  t.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{t.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));b.classList.add('on');chosen.start=b.dataset.t;summary();});
}
function summary(){
  const o=cur(), el=$('#summary');
  if(chosen.date&&chosen.start) el.innerHTML=`<strong>${o[1]}</strong> · ${o[2]}<br>${longDay(chosen.date)} at ${fmtT(chosen.start)} Eastern${chosen.weekend?' <em>(weekend request)</em>':''}`;
  else el.textContent=chosen.date?'Now choose a time.':'Choose a session, day and time.';
  el.classList.toggle('ready',!!(chosen.date&&chosen.start));
}
$('#calPrev').onclick=()=>{const [y,m]=view.split('-').map(Number);const d=new Date(Date.UTC(y,m-2,1));view=d.toISOString().slice(0,7);cal();};
$('#calNext').onclick=()=>{const [y,m]=view.split('-').map(Number);const d=new Date(Date.UTC(y,m,1));view=d.toISOString().slice(0,7);cal();};
sel.onchange=load;

async function submitBooking(p){
  const r=await fetch('/api/book',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(p)});
  const d=await r.json(); if(!r.ok||!d.ok) throw new Error(d.error||'Something went wrong.'); return d;
}
function showOk(d){
  $('#bk').style.display='none'; const ok=$('#bkok'); ok.style.display='block';
  ok.innerHTML=`<h3>Request received ✦</h3><p style="color:var(--muted)">Reference <strong>${d.id}</strong><br>${d.when}</p><p style="color:var(--muted);margin-top:10px">Keegan will confirm by email personally${d.paymentUrl?'.':' and share payment details, including pay-later options.'}</p><p style="margin-top:14px">First session with Keegan? <a class="btn btn-line" href="/intake/">Fill Out the Client Intake</a></p>${d.paymentUrl?`<p style="margin-top:14px"><a class="btn btn-gold" href="${d.paymentUrl}" target="_blank" rel="noopener">Pay or Pay Later</a></p>`:''}`;
  ok.scrollIntoView({behavior:'smooth',block:'center'});
}
$('#bk').onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target), err=$('#bkerr'); err.style.display='none';
  if(!chosen.date||!chosen.start){err.textContent='Please choose a day and a time.';err.style.display='block';return;}
  const p={offering:sel.value,name:f.get('name'),email:f.get('email'),phone:f.get('phone'),location:f.get('location'),notes:f.get('notes'),website:f.get('website'),weekend:chosen.weekend,date:chosen.date,start:chosen.start,source:'booking page'};
  const b=$('#bkbtn'); b.disabled=true; b.textContent='Sending…';
  try{showOk(await submitBooking(p));}catch(x){err.textContent=x.message;err.style.display='block';b.disabled=false;b.textContent='Request This Time ✦'; if(!chosen.weekend) load();}
};
load();

// Assistant
const log=$('#chatlog'), cf=$('#chatf'), ci=$('#chatin'); if(!log) return; const msgs=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function add(role,text,html){const d=document.createElement('div');d.className='msg '+role;d.innerHTML=html||esc(text).replace(/\n/g,'<br>');log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}
add('assistant',"Hi, I'm the BabaKeegs booking assistant. What are you looking for, and when are you free?");
cf.onsubmit=async e=>{
  e.preventDefault(); const t=ci.value.trim(); if(!t) return; ci.value=''; add('user',t); msgs.push({role:'user',content:t});
  const wait=add('assistant','…');
  try{const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:msgs})});const d=await r.json();
    wait.remove(); add('assistant',d.reply||'Sorry, could you say that again?'); msgs.push({role:'assistant',content:d.reply||''});
    if(d.booking){const bk=d.booking;const name=(OFF.find(o=>o[0]===bk.offering)||[,bk.offering])[1];const card=add('assistant','',`<div class="bkcard"><strong>${esc(name)}</strong><br>${esc(bk.date)} ${bk.weekend?'(weekend request)':'at '+esc(fmtT(bk.start||'00:00'))} Eastern<br>${esc(bk.name)} · ${esc(bk.email)}<br><button class="btn btn-gold" style="margin-top:10px">Confirm Request</button></div>`);
      card.querySelector('button').onclick=async ev=>{ev.target.disabled=true;ev.target.textContent='Sending…';
        try{const res=await submitBooking({...bk,source:'assistant'});ev.target.replaceWith(Object.assign(document.createElement('p'),{innerHTML:`Request sent ✦ Reference <strong>${res.id}</strong>. Keegan will confirm by email.`}));msgs.push({role:'user',content:'(I confirmed the booking request. Reference '+res.id+')'});}
        catch(x){ev.target.disabled=false;ev.target.textContent='Confirm Request';add('assistant',x.message);}};
    }
  }catch(x){wait.remove();add('assistant','The assistant is unavailable right now. You can use the booking form on this page.');}
};
})();
