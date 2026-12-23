/* Agency Stack 2026 calculator. All prices from vendor pricing pages, verified Dec 22, 2026. */
(function(){
  var P = {
    hl: {Starter:97, Unlimited:297, Founder:497},
    sys: {Free:0, Startup:17, Webinar:47, Unlimited:97},
    hs: {free:0, starterSeat:7, proAnnual:800, proMonthly:890, proOnboarding:3000, ent:3600, entOnboarding:7000},
    kartra: {Essentials:59, Starter:119},
    aiEmp: {Growth:50, Unlimited:97},
    cb: {Free:0, BusinessCore:97, Agency:397, perMsg:0.012}
  };
  function $(id){return document.getElementById(id);}
  function num(id, d){var v=parseFloat($(id).value); return isFinite(v)&&v>=0?v:d;}
  function money(v){var s=v<0?'-':'';v=Math.abs(v);return s+'$'+v.toLocaleString('en-US',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  function crmRows(c, hsSeats, hsTier){
    var rows=[];
    Object.keys(P.hl).forEach(function(k){var m=P.hl[k];rows.push({name:'HighLevel '+k+(k==='Founder'?' ($497 plan)':''),monthly:m,year:m*12,basis:'Flat per account; unlimited contacts and users',note:k==='Founder'?'SaaS mode with unlimited reselling':(k==='Unlimited'?'White-label desktop app, basic API, pass-through billing':'One business or a few clients')});});
    Object.keys(P.sys).forEach(function(k){var m=P.sys[k];rows.push({name:'systeme.io '+k,monthly:m,year:m*12,basis:'Flat plan; unlimited sub-accounts on every plan',note:'Tier caps contacts/funnels; no agency SMS/calling/reputation focus'});});
    rows.push({name:'HubSpot free tools (up to 2 users)',monthly:0,year:0,basis:'Free',note:'CRM + basic tools only'});
    rows.push({name:'HubSpot Starter ('+hsSeats+' seat'+(hsSeats>1?'s':'')+' × from $7)',monthly:7*hsSeats,year:7*hsSeats*12,basis:'Per seat; $20/mo/seat also shown depending on billing',note:'Lower-bound estimate using the $7 listed price'});
    if(hsTier==='annual'){rows.push({name:'HubSpot Marketing Hub Professional (annual commitment)',monthly:800,year:800*12+3000,basis:'Per hub + seats/contacts; 3 Core Seats included',note:'12-month total includes required $3,000 onboarding'});}
    else{rows.push({name:'HubSpot Marketing Hub Professional (monthly billing)',monthly:890,year:890*12+3000,basis:'Per hub + seats/contacts; 3 Core Seats included',note:'12-month total includes required $3,000 onboarding'});}
    rows.push({name:'HubSpot Marketing Hub Enterprise',monthly:3600,year:3600*12+7000,basis:'Per hub',note:'12-month total includes required $7,000 onboarding'});
    rows.push({name:'Kartra Essentials (monthly billing)',monthly:59,year:59*12,basis:'Up to 500 contacts, 5% transaction fees',note:'Funnels + memberships; $52/mo on annual billing'});
    rows.push({name:'Kartra Starter (monthly billing)',monthly:119,year:119*12,basis:'Up to 2,500 contacts, 0% transaction fees',note:'$99/mo on annual billing'});
    rows.push({name:'ActiveCampaign',monthly:null,year:null,basis:'Priced by plan and contact-list size',note:'No single list price verified; check vendor pricing'});
    return rows;
  }

  function calcCrm(){
    var c=Math.max(1,Math.round(num('clients',5))), price=num('price',297);
    var seats=Math.max(1,Math.round(num('hsSeats',1))), tier=$('hsTier').value;
    var rev=c*price, rows=crmRows(c, seats, tier);
    lastRows=rows; lastRev=rev; lastHl=null;
    var hlPlan = $('saas').checked ? 'Founder' : ((c>3 || $('whitelabel').checked) ? 'Unlimited' : 'Starter');
    if($('saas').checked) hlPlan='Founder';
    var tbody=$('crmBody'); tbody.innerHTML='';
    rows.forEach(function(r){
      var tr=document.createElement('tr');
      if(r.name.indexOf('HighLevel '+hlPlan)===0) tr.className='best';
      var per = r.monthly===null?'—':money(r.monthly/c);
      var margin = r.monthly===null?'—':money(rev-r.monthly);
      var m12 = r.year===null?'—':money(rev*12-r.year);
      var cls = (r.monthly!==null && rev-r.monthly<0)?'neg':'pos';
      tr.innerHTML='<td>'+esc(r.name)+'</td><td>'+(r.monthly===null?'Varies':money(r.monthly))+'</td><td>'+per+'</td><td class="'+cls+'">'+margin+'</td><td>'+m12+'</td><td>'+esc(r.basis)+'. '+esc(r.note)+'</td>';
      tbody.appendChild(tr);
    });
    $('revOut').textContent=money(rev);
    var fCost=P.hl.Founder, uCost=P.hl.Unlimited;
    $('founderMargin').textContent=money(rev-fCost);
    $('founderMargin').className=(rev-fCost<0?'neg':'pos');
    $('unlimitedMargin').textContent=money(rev-uCost);
    var be = price>0 ? Math.ceil(fCost/price) : '—';
    $('breakeven').textContent = be===('—')?'—':(be+' client'+(be>1?'s':''));
    $('crmSummary').innerHTML='With <b>'+c+'</b> client'+(c>1?'s':'')+' paying <b>'+money(price)+'/mo</b> each, monthly revenue is <b>'+money(rev)+'</b>. HighLevel '+hlPlan+' costs <b>'+money(P.hl[hlPlan])+'/mo</b> flat, leaving <b>'+money(rev-P.hl[hlPlan])+'/mo</b> before SMS, phone, AI usage and your labor. HighLevel does not charge per contact or per user.';
    if($('hlPick')) $('hlPick').textContent='HighLevel '+hlPlan;
    lastHl=hlPlan; renderViz(rev, rows, hlPlan);
  }

  function calcAi(){
    var c=Math.max(1,Math.round(num('aiClients',5))), msgs=num('msgs',300);
    var replies=c*msgs;
    var growth=P.aiEmp.Growth*c, unl=P.aiEmp.Unlimited*c;
    var cbag=P.cb.Agency + P.cb.perMsg*replies;
    var rows=[
      ['CloseBot Free','$0','Only 100 AI replies/month total; testing'],
      ['CloseBot Business Core (from)','from '+money(97),'Scales with replies: $97 (≤500), $147 (1K), $197 (2K), $297 (5K), $497 (20K), $797 (50K), $997 (100K). Message costs included'],
      ['CloseBot Agency ($397 + $0.012 × messages)','$397 + '+money(P.cb.perMsg*replies)+' = '+money(cbag),'Unlimited messages; white-label client portal and rebilling included'],
      ['HighLevel AI Employee Growth ($50 × sub-accounts)','$50 × '+c+' = '+money(growth),'1,000 replies per sub-account; extra usage pauses or bills pay-per-use'],
      ['HighLevel AI Employee Unlimited ($97 × sub-accounts)','$97 × '+c+' = '+money(unl),'Unlimited Conversation AI per sub-account, subject to fair use'],
      ['HighLevel Conversation AI pay-per-use','Token-based','Rate depends on model and conversation length; check usage report']
    ];
    var tb=$('aiBody'); tb.innerHTML='';
    rows.forEach(function(r){var tr=document.createElement('tr');tr.innerHTML='<td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td>';tb.appendChild(tr);});
    var verdict;
    if(c===1){verdict = msgs<=100 ? 'At low volume on one account, CloseBot\'s free plan (100 replies) or HighLevel pay-per-use can cost close to nothing.' : 'For one HighLevel sub-account with steady or heavy volume, AI Employee Unlimited ($97/mo) gives predictable unlimited Conversation AI. CloseBot Business Core is worth a side-by-side test if you want a setter built only for qualifying and booking.';}
    else if(cbag<unl){verdict='Across '+c+' client accounts, CloseBot Agency ('+money(cbag)+'/mo at '+replies.toLocaleString('en-US')+' messages) is lower than HighLevel AI Employee Unlimited on every sub-account ('+money(unl)+'/mo), and it adds white label and rebilling. Compare booked appointments per 100 conversations before switching.';}
    else {verdict='Across '+c+' client accounts, HighLevel AI Employee Unlimited on each sub-account ('+money(unl)+'/mo) is lower than or equal to CloseBot Agency ('+money(cbag)+'/mo at '+replies.toLocaleString('en-US')+' messages). CloseBot Agency may still win if you need a white-label client portal, rebilling, or a setter that isn\'t tied to HighLevel.';}
    $('aiSummary').textContent=verdict;
    $('aiReplies').textContent=replies.toLocaleString('en-US');
  }

  function recommend(){
    var c=Math.max(1,Math.round(num('recClients',3)));
    var need={sms:$('needSms').checked, wl:$('needWl').checked, saas:$('needSaas').checked, b2b:$('needB2b').checked, budget:$('needBudget').checked, email:$('needEmail').checked, courses:$('needCourses').checked};
    var pick, why, link='', linkText='';
    if(need.saas){pick='HighLevel Founder ($497/mo)';why='SaaS mode with unlimited reselling, flat price, unlimited contacts and users.';link='https://affiliates.gohighlevel.com/?fp_ref=thrive-media';linkText='Try HighLevel free for 14 days';}
    else if(c>1 && (need.sms||need.wl)){pick=need.wl?'HighLevel Unlimited ($297/mo)':'HighLevel Starter ($97/mo) or Unlimited ($297/mo)';why='Flat pricing with unlimited contacts and users, client sub-accounts, two-way SMS, calling, booking and reputation management.';link='https://affiliates.gohighlevel.com/?fp_ref=thrive-media';linkText='Try HighLevel free for 14 days';}
    else if(need.b2b){pick='HubSpot';why='Deep B2B CRM, reporting and a large integration marketplace. Free tools for up to 2 users; price out Professional ($800/mo annual + $3,000 onboarding) before committing.';link='https://www.hubspot.com';linkText='Start with HubSpot';}
    else if(need.budget || need.courses){pick='systeme.io (free, or $17/$47/$97 per month)';why='Lowest-cost all-in-one here for funnels, email and courses, with 0% transaction fees.';link='https://systeme.io/?sa=sa02894218973b0f47f4ea04bdcbbbc5ec435b3731';linkText='Try systeme.io free';}
    else if(need.email){pick='ActiveCampaign';why='Email-first marketing automation; price scales with plan and contact-list size.';}
    else if(c===1 && need.sms){pick='HighLevel Starter ($97/mo)';why='Two-way SMS, calling, booking and funnels in one flat fee.';link='https://affiliates.gohighlevel.com/?fp_ref=thrive-media';linkText='Try HighLevel free for 14 days';}
    else {pick='Start with the cheapest tool that covers your core job';why='systeme.io free plan for funnels/email, HubSpot free tools for a basic CRM, or HighLevel Starter if you need SMS and booking.';}
    var out=$('recOut');
    out.innerHTML='<b>Suggested fit: '+esc(pick)+'</b><br>'+esc(why)+(link?'<br><a class="btn" rel="sponsored nofollow noopener" target="_blank" href="'+link+'">'+esc(linkText)+'</a>':'')+'<br><small class="note">Rule-based suggestion from published pricing and features, not a guarantee. Test on one real client workflow first.</small>';
  }


  /* ---- Redesign additions: range sliders + pure CSS/SVG-free bar visuals ---- */
  var lastRows=null, lastRev=0, lastHl=null;
  function renderViz(rev, rows, hlPlan){
    var costEl=$('ratioCost'); if(!costEl) return;
    var fCost=P.hl.Founder, margin=rev-fCost;
    var costPct = rev>0 ? Math.min(100, fCost/rev*100) : 100;
    var mPct = rev>0 ? Math.max(0, margin/rev*100) : 0;
    costEl.style.width=(margin<0? (rev>0? rev/fCost*100 : 0) : costPct)+'%';
    var mEl=$('ratioMargin'); mEl.className='seg '+(margin<0?'loss':'margin');
    mEl.style.width=(margin<0? (100-(rev>0? rev/fCost*100 : 0)) : mPct)+'%';
    $('ratioCostLbl').textContent=money(fCost);
    $('ratioMarginLbl').textContent=money(margin);
    $('ratioMarginName').textContent=margin<0?'Shortfall':'Margin';
    $('ratioMarginSw').className=margin<0?'c-loss':'c-margin';
    $('ratioPct').textContent = rev>0 ? (margin<0 ? 'Plan costs more than revenue' : Math.round(mPct)+'% kept as margin') : '';
    var pick=['HighLevel Starter','HighLevel Unlimited','HighLevel Founder','systeme.io Unlimited','HubSpot Starter','HubSpot Marketing Hub Professional','Kartra Starter'];
    var list=rows.filter(function(r){return r.monthly!==null && pick.some(function(p){return r.name.indexOf(p)===0;});});
    var max=Math.max.apply(null, list.map(function(r){return r.monthly;}).concat([1]));
    var box=$('costBars'); box.innerHTML='';
    list.forEach(function(r){
      var row=document.createElement('div');
      var isHl=r.name.indexOf('HighLevel')===0;
      row.className='bar-row'+(isHl?' hl':'');
      var label=r.name.replace(' ($497 plan)','').replace(' (annual commitment)','').replace(/ \(\d+ seats? × from \$7\)/,'');
      row.innerHTML='<span class="lbl" title="'+esc(r.name)+'">'+esc(label)+'</span><span class="bar-track"><span class="bar-fill" style="display:block;width:'+(r.monthly/max*100)+'%"></span></span><span class="val">'+money(r.monthly)+'</span>';
      box.appendChild(row);
    });
  }
  function fillRange(r){var mn=parseFloat(r.min)||0, mx=parseFloat(r.max)||100, v=parseFloat(r.value)||0; var pct=Math.max(0,Math.min(100,(v-mn)/(mx-mn)*100)); r.style.setProperty('--fill',pct+'%');}
  function bindRanges(){
    document.querySelectorAll('input[type=range][data-sync]').forEach(function(r){
      var n=$(r.getAttribute('data-sync')); if(!n) return;
      r.setAttribute('aria-label', (n.labels&&n.labels[0]?n.labels[0].textContent:'')+' slider');
      function fromNum(){var v=parseFloat(n.value); if(!isFinite(v)) return; r.value=Math.min(parseFloat(r.max), Math.max(parseFloat(r.min), v)); fillRange(r);}
      r.addEventListener('input',function(){n.value=r.value; fillRange(r); n.dispatchEvent(new Event('input',{bubbles:true}));});
      n.addEventListener('input',fromNum);
      fromNum();
    });
  }

  function all(){calcCrm();calcAi();recommend();}
  document.addEventListener('DOMContentLoaded',function(){
    if(!$('crmBody')) return;
    bindRanges();
    document.querySelectorAll('.tool input, .tool select').forEach(function(el){el.addEventListener('input',all);el.addEventListener('change',all);});
    all();
  });
})();
