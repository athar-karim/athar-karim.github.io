/* Portfolio demo guard: the core screens run live; the rest of the app is described and shown in the gallery. */
(function(){
  var LIVE=new Set(['home','plans','budgets','payables11','entries','forecast','savings','comparisons','recurring','debts','accounts']);
  var INFO={
    more:['More menu','Accounts and ledgers, salary and payslips, subscriptions, categories with tax labels, reports and tax, backup and restore, guided historical import and assistant settings live here in the Android app.'],
    salary:['Salary & payslips','Monthly payslips built from base pay, bonus rate, allowances, holiday hours, retirement fund, pension and withholding tax. Each deposit is matched to the bank entry it produced.'],
    tax:['Tax review & PDF','A tax-year working copy: income and exemptions, withholding certificates, wealth reconciliation and the payable or refund, with every expense mapped to a tax heading. Exports a detailed PDF.'],
    ai:['AI assistant','Saved conversations with an offline Qwen model on the phone, or an eligible ChatGPT plan after you review exactly what context is shared. Ask "can I afford this next month?" or tell it to add entries; Hisab validates, saves and offers Undo.'],
    capture:['Quick Capture','Speak an expense offline (English speech recognised on the phone), or photograph a receipt and read it with on-device OCR. Every draft is reviewed before it is saved.'],
    data:['Backup, import & setup','Guided eight-step setup, bank CSV import with column mapping and duplicate review, a historical-data template, full JSON backup and restore, and optional scheduled Google Drive backups.'],
    help:['Guide & settings','A searchable guide to all 62 features, an illustrated welcome tour, the developer log and privacy controls, including a full reset.']
  };
  var MAP={more:'more',salary:'salary',taxPreview:'tax',taxDetail9:'tax',taxMappings:'tax',reports25:'tax',assistant13:'ai',aiSettings15:'ai',capture:'capture',cloud13:'data',backup25:'data',history13:'data',setup30:'data',archive:'data',featuresGuide9:'help',welcome10:'help',help25:'help',about25:'help',log13:'help',privacy25:'help',categories:'help'};
  var ACTIONS={openGpt17:'ai',captureHomeVoice9:'capture',captureHomeCamera9:'capture'};
  var last='home';
  function locked(key){
    var info=INFO[key]||INFO.more, box=document.getElementById('demoLock');
    if(!box){box=document.createElement('div');box.id='demoLock';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.append(box);
      box.addEventListener('click',function(e){if(e.target===box||e.target.closest('[data-demo-close]'))box.hidden=true;});}
    box.innerHTML='<div class="demo-lock-card"><span class="demo-lock-tag">In the Android app</span><h2></h2><p></p>'+
      '<div class="demo-lock-actions"><a class="demo-lock-link" href="../#gallery" target="_top">See it in the gallery</a><button type="button" data-demo-close>Back to the live demo</button></div></div>';
    box.querySelector('h2').textContent=info[0];box.querySelector('p').textContent=info[1];box.hidden=false;
    try{window.parent.postMessage({hisabLocked:key},'*')}catch(e){}
  }
  var before=render;
  render=function(){
    if(!LIVE.has(view)){var v=view;view=last;before();locked(MAP[v]||'more');return;}
    last=view;before();
  };
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-action]');
    if(b&&ACTIONS[b.dataset.action]){e.preventDefault();e.stopImmediatePropagation();locked(ACTIONS[b.dataset.action]);}
  },true);
  window.hisabDemoLocked=locked;
  var reset=document.createElement('button');reset.id='demoReset';reset.type='button';reset.textContent='Reset demo';
  reset.addEventListener('click',function(){sessionStorage.removeItem('hisab-demo-state');location.reload();});
  document.body.append(reset);
})();
