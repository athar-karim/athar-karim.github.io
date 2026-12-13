if(window.Android?.nativeSnapshot29){
 const refs=new Map(),occurrences=new Map();let queued=0,revision=0,last='',rebuilding=false;
 const text=e=>String(e?.textContent||'').replace(/\s+/g,' ').trim();
 const own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();
 function serialize(e,path='root',depth=0){
  if(!e||e.nodeType!==1||depth>35||['SCRIPT','STYLE','SVG','PATH','BR','OPTION'].includes(e.tagName)||e.hidden||e.type==='hidden')return null;
  const style=getComputedStyle(e);if(style.display==='none'||style.visibility==='hidden')return null;
  const tag=e.tagName.toLowerCase(),cl=String(e.className||'');let id=e.id||(e.dataset.action?path.split('.')[0]+':'+e.dataset.action+':'+(e.dataset.value||''):e.type==='submit'&&e.form?'submit:'+e.form.dataset.form+':'+(e.form.dataset.value||'')+':'+path:path);
  if(!e.id&&e.dataset.action){const count=occurrences.get(id)||0;occurrences.set(id,count+1);id+=':'+count;}
  if(tag==='label'&&e.htmlFor&&$(e.htmlFor)&&!e.contains($(e.htmlFor)))return null;
  refs.set(id,e);
  const n={id,tag,cls:cl,text:own(e),label:e.getAttribute('aria-label')||'',disabled:!!e.disabled,action:e.dataset.action||'',value:e.value??'',children:[]};
  if(tag==='input'||tag==='select'||tag==='textarea'){
   const label=e.closest('label')||e.labels?.[0];n.label=e.getAttribute('aria-label')||(label?[...label.childNodes].filter(c=>c.nodeType===3).map(c=>c.textContent).join(' ').trim():'')||e.placeholder||e.name||'Value';n.type=e.type||tag;n.checked=!!e.checked;n.required=!!e.required;n.readonly=!!e.readOnly;n.min=e.min||'';n.max=e.max||'';n.placeholder=e.placeholder||'';
   if(tag==='select')n.options=[...e.options].map(o=>({value:o.value,label:o.textContent,disabled:o.disabled}));return n;
  }
  if(tag==='label'&&e.querySelector('input:not([type=hidden]),select,textarea')){n.tag='fields';n.text='';}
  if(tag==='button'){
   n.text=text(e)||n.label||'Open';
   if(e.type==='submit'&&!e.dataset.action)n.submit=true;
   if(cl.split(' ').includes('card-link')||cl.split(' ').includes('tax-section9')){n.tag='card-action';n.text=own(e);n.children=[...e.children].map((x,i)=>serialize(x,path+'.'+i,depth+1)).filter(Boolean);return n;}
   if(cl.split(' ').includes('entry')){n.tag='entry';const body=e.firstElementChild,detail=e.querySelector('.small');n.title=text(body?.querySelector('strong'))||own(body)||text(body).replace(text(detail),'').trim();n.balance=text(e.querySelector('.entry-balance31'));n.detail=text(detail);const amount=e.querySelector('.amount')||e.lastElementChild;n.amount=text(amount);n.amountTone=Number(n.amount.replace(/[^0-9.\-]/g,''))===0?'neutral':amount?.classList.contains('negative')?'debit':amount?.classList.contains('positive')?'credit':'neutral';return n;}
   if(cl.includes('more25-item')){n.tag='menu';n.title=text(e.querySelector('.more25-label strong'))||text(e.querySelector('strong'));n.detail=text(e.querySelector('.more25-label small'));return n;}
   if(e.closest('#categoryResults18')){n.tag='choice';n.title=text(e.querySelector('strong'));n.detail=text(e.querySelector('small'));return n;}
   if(e.querySelector('strong')&&e.querySelector('small')&&!e.querySelector('input,select')){n.tag='choice';n.title=text(e.querySelector('strong'));n.detail=text(e.querySelector('small'));return n;}
  }
  if(cl.split(' ').includes('payment-row11')){const info=e.querySelector('.payment-info11'),amount=e.querySelector('.payment-end11>strong');n.tag='payment';n.title=text(info?.querySelector('strong'));n.detail=text(info?.querySelector('small'));n.amount=text(amount);n.info=serialize(info,path+'.info',depth+1);n.buttons=[...e.querySelectorAll('.payment-end11 button')].map((x,i)=>serialize(x,path+'.action'+i,depth+1));return n;}
  if(tag==='details'){n.open=e.open;const summary=e.querySelector(':scope>summary');n.summary=serialize(summary,path+'.summary',depth+1);if(cl.includes('planning-category11')){n.title=text(summary?.querySelector('strong'));n.detail=own(summary?.querySelector('span'));n.count=text(summary?.querySelector('small'));}n.children=[...e.children].filter(x=>x.tagName!=='SUMMARY').map((x,i)=>serialize(x,path+'.'+i,depth+1)).filter(Boolean);return n;}
  if(cl.includes('chart-track')){const b=e.firstElementChild;n.tag='progress';n.progress=Number(String(b?.className||'').match(/\bw(\d+)/)?.[1]||0)/100;n.budget=String(b?.className||'').includes('budget');return n;}
  if(tag==='img'){n.src=e.getAttribute('src')||'';n.label=e.alt||n.label;return n;}
  if(['h1','h2','h3','h4','p','small','strong','pre','summary','li','th','td'].includes(tag)&&!e.querySelector('button,input,select,textarea,details,img')){n.text=tag==='pre'?String(e.textContent||''):text(e);return n;}
  n.children=[...e.children].map((x,i)=>serialize(x,path+'.'+i,depth+1)).filter(Boolean);return n;
 }
 function publish(){queued=0;if(!window.hisabStartupComplete28){if(window.hisabStartupFailed28){refs.clear();occurrences.clear();Android.nativeSnapshot29(JSON.stringify({view:"startupError29",revision:++revision,content:serialize($("startup28"),"startup"),showNav:false,nav:[],dialog:null,drawer:null,toast:"",chat:false}));}return;}refs.clear();occurrences.clear();const editor=$('editor'),drawer=document.querySelector('.drawer17');const snapshot={view,revision:++revision,content:serialize($('content'),'screen'),dialog:editor.open?serialize(editor,'dialog'):null,drawer:drawer?serialize(drawer,'drawer'):null,nav:[...$('nav').querySelectorAll('button')].map(b=>({key:b.dataset.view,title:b.textContent.trim(),selected:b.classList.contains('active')})),showNav:getComputedStyle($('nav')).display!=='none',toast:getComputedStyle($('toast')).display!=='none'?text($('toast')):'',chat:view==='assistant13',composer:view==='assistant13'?serialize(document.querySelector('.chat-compose17'),'composer'):null,chatBar:view==='assistant13'?serialize(document.querySelector('.chat-bar17'),'chatBar'):null,chatStatus:view==='assistant13'?serialize(document.querySelector('.chat-state17'),'chatStatus'):null,chatMessages:view==='assistant13'?serialize($('chatScroll17'),'messages'):null};const raw=JSON.stringify(snapshot);if(raw.length>2000000)return;const key=raw.replace(/"revision":\d+/, '"revision":0');if(key===last)return;last=key;Android.nativeSnapshot29(raw);}
 function schedule(){if(!queued)queued=setTimeout(publish,32);}
 window.nativeAction29=function(raw){try{const a=JSON.parse(raw),e=refs.get(a.id)||$(a.id),editor=$("editor");if(a.kind==='nav'){filterAccount='';filterKind='';query='';go(a.value);schedule();return;}if(a.kind==='action'){handle(a.action,a.value||'');schedule();return;}if(a.kind==='dismiss'){if(editor.open)editor.close();schedule();return;}if(!e)return;if(a.kind==='click'){if(e.disabled)return;if(e.tagName==='SUMMARY'){e.parentElement.open=!e.parentElement.open;}else if(e.type==='submit'&&!e.dataset.action){const f=e.closest('form');if(!f.checkValidity()){const x=[...f.elements].find(x=>!x.checkValidity());toast((x?.closest('label')?.childNodes[0]?.textContent||'Entry')+': '+(x?.validationMessage||'Check required fields'));}else f.requestSubmit(e);}else e.click();}else if(a.kind==='input'){if(e.type==='checkbox')e.checked=!!a.checked;else e.value=a.value||'';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}else if(a.kind==='enter'){e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));}else if(a.kind==='dismiss'){if(editor.open)editor.close();}schedule();}catch(e){toast('Could not complete that action: '+e.message);schedule();}};
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','open','class','style','disabled']});
 document.addEventListener('input',schedule);document.addEventListener('change',schedule);
 schedule();
}
