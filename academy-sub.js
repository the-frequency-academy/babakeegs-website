// PayPal subscription button for The Frequency Academy ($22/month)
(function(){
  const PLAN='P-1BR80909HV1679827NMVKCPA';
  const CLIENT='BAAPwAo7Kpb7HMufRQz9tj9iF8n2qK140BcHKaEcQNGvu-jEzEZ_xpfeIHnvhLuI0d2ec-SeywODqzgSqw';
  const boxes=[...document.querySelectorAll('.sub-btn')]; if(!boxes.length) return;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function thanks(box,id){
    box.innerHTML=`<div class="sub-ok"><strong>Welcome to The Frequency Academy ✦</strong><p>Your subscription is active. Where should Keegan send your private access link?</p>
      <form><input name="name" placeholder="Your name" required><input name="email" type="email" placeholder="Your email" required><button class="btn btn-gold" type="submit">Send My Access Link</button></form><p class="note" style="margin:6px 0 0">Reference ${esc(id)}</p></div>`;
    box.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);const b=e.target.querySelector('button');b.disabled=true;b.textContent='Sending…';
      try{const r=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:f.get('name'),email:f.get('email'),interest:'Academy Monthly subscription',message:'New $22/month Frequency Academy subscription.\nPayPal subscription ID: '+id+'\nPlease send their academy access link.'})});
        if(!r.ok) throw 0; box.innerHTML='<div class="sub-ok"><strong>You\'re all set ✦</strong><p>Keegan will email your access link, usually the same day.</p></div>';}
      catch(x){b.disabled=false;b.textContent='Send My Access Link';alert('Could not send. Please email Keegan your subscription reference: '+id);}};
  }
  const s=document.createElement('script');
  s.src=`https://www.paypal.com/sdk/js?client-id=${CLIENT}&vault=true&intent=subscription`;
  s.setAttribute('data-namespace','paypalSub'); s.setAttribute('data-sdk-integration-source','button-factory');
  s.onload=()=>boxes.forEach(box=>window.paypalSub.Buttons({style:{shape:'pill',color:'gold',layout:'vertical',label:'subscribe'},
    createSubscription:(d,a)=>a.subscription.create({plan_id:PLAN}),
    onApprove:d=>thanks(box,d.subscriptionID)}).render(box));
  document.head.appendChild(s);
})();
