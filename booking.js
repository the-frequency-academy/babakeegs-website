(function(){
const OFF=[
 ['intro-call','Free intro call (20 min)'],
 ['reiki-frequency','The Reiki Immersion (breathwork, Reiki & live music) · in person · 90 min'],
 ['scalar-rife','Scalar & Rife Frequency Session · in person · 60 min'],
 ['reiki-group','Group Reiki Immersion · in person · 2 hr · group rates vary'],
 ['sound-ceremony','Sound Healing Ceremony · in person · 90 min'],
 ['breathwork','Breathwork Ceremony · in person · 2 hr'],
 ['distance-reiki','Remote Reiki Immersion · video · 75 min · $111 · recorded for you'],
 ['virtual-breathwork','Virtual Breathwork Journey · video · 90 min · $111 · recorded for you'],
 ['mentorship','1:1 Mentorship · Zoom or phone · from $222 (minimum 2 sessions) · recorded for you'],
 ['integration','Medicine Preparation & Integration · video · 60 min · recorded for you'],
 ['medicine-consult','Plant medicine consultation (after intake) · 30 min'],
 ['training-consult','Training / attunement consultation · 30 min'],
 ['dva-live','Dragon Voice Activation live session (enrolled students) · video · 60 min'],
 // MYCO-HIDDEN ['mycology-lesson','Mushroom Cultivation Lesson · in person · 2 hr'],
 ['device-consult','Custom Device Consultation · video · 30 min · free'],
 ['event','Retreat, event or ceremonial music inquiry · 30 min'],
];
const $=s=>document.querySelector(s);
const sel=$('#offering'); if(!sel) return;
OFF.forEach(([v,t])=>sel.insertAdjacentHTML('beforeend',`<option value="${v}">${t}</option>`));
const q=new URLSearchParams(location.search).get('offering'); if(q&&OFF.some(o=>o[0]===q)) sel.value=q;
let chosen={date:null,start:null};
const fmtDay=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
const fmtT=t=>{let[h,m]=t.split(':').map(Number);return `${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
async function loadDays(){
  chosen={date:null,start:null}; $('#days').innerHTML='<span class="muted">Loading open times…</span>'; $('#times').innerHTML='<span class="muted">Choose a date first.</span>';
  const note=$('#offnote');
  if(sel.value==='medicine-consult'){note.style.display='block';note.innerHTML='Please complete the <a href="https://form.jotform.com/252025815238050" target="_blank" rel="noopener">plant medicine intake</a> before this call.';} else note.style.display='none';
  try{const r=await fetch('/api/availability?offering='+sel.value);const d=await r.json();
    if(!d.days.length){$('#days').innerHTML='<span class="muted">No open weekday times right now. Try a weekend request or message Keegan.</span>';return;}
    $('#days').innerHTML=d.days.map(x=>`<button type="button" class="chip" data-d="${x.date}">${fmtDay(x.date)}</button>`).join('');
    $('#days').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ $('#days').querySelectorAll('.chip').forEach(c=>c.classList.remove('on')); b.classList.add('on'); chosen.date=b.dataset.d; chosen.start=null;
      const day=d.days.find(x=>x.date===chosen.date); $('#times').innerHTML=day.slots.map(t=>`<button type="button" class="chip" data-t="${t}">${fmtT(t)}</button>`).join('');
      $('#times').querySelectorAll('.chip').forEach(tb=>tb.onclick=()=>{ $('#times').querySelectorAll('.chip').forEach(c=>c.classList.remove('on')); tb.classList.add('on'); chosen.start=tb.dataset.t; });
    });
  }catch(e){$('#days').innerHTML='<span class="muted">Could not load times. Please refresh.</span>';}
}
sel.onchange=loadDays;
$('#weekend').onchange=e=>{ $('#pick').style.display=e.target.checked?'none':'block'; $('#wk').style.display=e.target.checked?'grid':'none'; };
async function submitBooking(p){
  const r=await fetch('/api/book',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(p)});
  const d=await r.json(); if(!r.ok||!d.ok) throw new Error(d.error||'Something went wrong.'); return d;
}
function showOk(d){
  $('#bk').style.display='none'; const ok=$('#bkok'); ok.style.display='block';
  ok.innerHTML=`<h3>Request received ✦</h3><p style="color:var(--muted)">Reference <strong>${d.id}</strong><br>${d.when}</p><p style="color:var(--muted);margin-top:10px">Keegan will confirm by email personally${d.paymentUrl?'.':' and share payment details, including pay-later options.'}</p>${d.paymentUrl?`<p style="margin-top:14px"><a class="btn btn-gold" href="${d.paymentUrl}" target="_blank" rel="noopener">Pay or Pay Later</a></p>`:''}`;
  ok.scrollIntoView({behavior:'smooth',block:'center'});
}
$('#bk').onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target), err=$('#bkerr'); err.style.display='none';
  const weekend=$('#weekend').checked;
  const p={offering:sel.value,name:f.get('name'),email:f.get('email'),phone:f.get('phone'),location:f.get('location'),notes:f.get('notes'),website:f.get('website'),weekend,source:'booking page'};
  if(weekend){p.date=$('#wkdate').value;p.start=$('#wktime').value; const wd=p.date?new Date(p.date+'T12:00:00Z').getUTCDay():-1; if(!(wd===0||wd===6)){err.textContent='Please choose a Saturday or Sunday for a weekend request.';err.style.display='block';return;}}
  else{ if(!chosen.date||!chosen.start){err.textContent='Please choose a date and time.';err.style.display='block';return;} p.date=chosen.date;p.start=chosen.start; }
  const b=$('#bkbtn'); b.disabled=true; b.textContent='Sending…';
  try{showOk(await submitBooking(p));}catch(x){err.textContent=x.message;err.style.display='block';b.disabled=false;b.textContent='Request This Time ✦'; if(!weekend) loadDays();}
};
loadDays();

// Assistant
const log=$('#chatlog'), cf=$('#chatf'), ci=$('#chatin'); const msgs=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function add(role,text,html){const d=document.createElement('div');d.className='msg '+role;d.innerHTML=html||esc(text).replace(/\n/g,'<br>');log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}
add('assistant',"Hi, I'm the BabaKeegs booking assistant. What are you looking for, and when are you free?");
cf.onsubmit=async e=>{
  e.preventDefault(); const t=ci.value.trim(); if(!t) return; ci.value=''; add('user',t); msgs.push({role:'user',content:t});
  const wait=add('assistant','…');
  try{const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:msgs})});const d=await r.json();
    wait.remove(); add('assistant',d.reply||'Sorry, could you say that again?'); msgs.push({role:'assistant',content:d.reply||''});
    if(d.booking){const bk=d.booking;const card=add('assistant','',`<div class="bkcard"><strong>${esc(OFF.find(o=>o[0]===bk.offering)?.[1]||bk.offering)}</strong><br>${esc(bk.date)} ${bk.weekend?'(weekend request)':'at '+esc(fmtT(bk.start||'00:00'))} Eastern<br>${esc(bk.name)} · ${esc(bk.email)}<br><button class="btn btn-gold" style="margin-top:10px">Confirm Request</button></div>`);
      card.querySelector('button').onclick=async ev=>{ev.target.disabled=true;ev.target.textContent='Sending…';
        try{const res=await submitBooking({...bk,source:'assistant'});ev.target.replaceWith(Object.assign(document.createElement('p'),{innerHTML:`Request sent ✦ Reference <strong>${res.id}</strong>. Keegan will confirm by email.`}));msgs.push({role:'user',content:'(I confirmed the booking request. Reference '+res.id+')'});}
        catch(x){ev.target.disabled=false;ev.target.textContent='Confirm Request';add('assistant',x.message);}};
    }
  }catch(x){wait.remove();add('assistant','The assistant is unavailable right now. You can use the booking form on this page.');}
};
})();
