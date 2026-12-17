import { careerChapters as C } from './career-data.js';
(function(){
var tabs=[].slice.call(document.querySelectorAll('.seg')),box=document.getElementById('chap');
function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function show(i){var c=C[i];tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===i?'true':'false');t.tabIndex=j===i?0:-1});
var r=c.roles.map(function(x){return '<li><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></li>'}).join('');
var d=c.did.map(function(x){return '<li>'+esc(x)+'</li>'}).join('');
var L=c.links.slice(0,6);var g=c.links.length?'<div class="grew"><h4>Systems that grew from this</h4><div class="pills">'+L.map(function(l){return '<a href="'+l[0]+'">'+esc(l[1])+'</a>'}).join('')+(c.links.length>6?'<a href="#systems">+'+(c.links.length-6)+' more in Systems</a>':'')+'</div></div>':'';
var ph=c.photos.length?'<div class="phs n'+c.photos.length+'">'+c.photos.map(function(x){return '<figure class="ph"><img src="'+x[0]+'" alt="'+esc(x[1])+'" loading="lazy"><figcaption>'+esc(x[1])+'<small>'+esc(x[2])+'</small></figcaption></figure>'}).join('')+'</div>':'';
var k=c.kept?'<p class="kept"><b>What I carried forward:</b> '+esc(c.kept)+'</p>':'';
box.setAttribute('aria-labelledby','t-'+tabs[i].id.slice(2));
box.innerHTML='<div class="card"><div class="eyebrow">Chapter '+(i+1)+' of '+C.length+'</div><h3>'+esc(c.org)+'</h3><div class="yrs">'+esc(c.years)+'</div><ul class="roles">'+r+'</ul><div class="q"><small>The question I carried</small>'+esc(c.q)+'</div></div>'+
'<div class="card"><ul class="did">'+d+'</ul>'+k+g+'<div class="steps"><button type="button" data-s="-1"'+(i?'':' disabled')+'>← Earlier</button><button type="button" data-s="1"'+(i<C.length-1?'':' disabled')+'>Later →</button></div></div>'+ph;
box.querySelectorAll('.steps button').forEach(function(b){b.onclick=function(){show(i+(+b.getAttribute('data-s')));tabs[i+(+b.getAttribute('data-s'))].focus()}});
cur=i}
var cur=C.length-1;
tabs.forEach(function(t,j){t.addEventListener('click',function(){show(j)});t.addEventListener('keydown',function(e){var n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(n&&C[cur+n]){e.preventDefault();show(cur+n);tabs[cur].focus()}})});
show(cur);
var fb=[].slice.call(document.querySelectorAll('.filters button')),areas=[].slice.call(document.querySelectorAll('.area'));
document.querySelectorAll('.more').forEach(function(b){b.onclick=function(){b.closest('.list').classList.add('open')}});
(function(){var s=document.getElementById('strip'),bar=document.querySelector('#moments .sbar');if(!s||!bar)return;var lbl=bar.querySelector('span'),btns=bar.querySelectorAll('.sb');function upd(){var over=s.scrollWidth>s.clientWidth+2;lbl.textContent=s.querySelectorAll('figure').length+' career highlights'+(over?' \u00b7 scroll sideways':'');btns.forEach(function(b){b.hidden=!over});}upd();window.addEventListener('resize',upd);window.addEventListener('load',upd);if(window.ResizeObserver){new ResizeObserver(upd).observe(s);}})();var st=document.getElementById('strip');document.querySelectorAll('.sb').forEach(function(b){b.onclick=function(){st.scrollBy({left:(+b.getAttribute('data-d'))*Math.max(300,st.clientWidth*.8),behavior:'smooth'})}});
fb.forEach(function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f');fb.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});areas.forEach(function(a){a.hidden=!(f==='all'||a.getAttribute('data-c')===f)})})});
})();
