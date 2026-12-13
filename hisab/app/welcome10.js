const welcomeSlides10=[
{image:'capture',eyebrow:'WELCOME TO HISAB',title:'Your finances. Your way.',body:'Speak an expense, photograph a receipt or type an entry. Review the draft before saving.',tags:['Offline English voice','Receipt capture','Quick entry']},
{image:'planning',eyebrow:'SEE WHAT IS AHEAD',title:'Know where the month ends.',body:'Bring actual spending and remaining plans together. Follow category budgets, overdue payments and your expected closing balance.',tags:['Month-end forecast','Budgets & savings','Recurring plans']},
{image:'records',eyebrow:'KEEP THE WHOLE PICTURE',title:'From daily spending to tax review.',body:'Explore account and debt ledgers, monthly salary details and editable tax working copies. Keep Excel exports and full backups.',tags:['Detailed ledgers','Salary & tax review','Excel & JSON backup']}
];
let welcomeStep10=0,welcomeReturn10='home';
function showWelcome10(){if(view!=='welcome10')welcomeReturn10=view;welcomeStep10=0;go('welcome10');}
function finishWelcome10(){
 const before=JSON.stringify(state.preferences||{});state.preferences=state.preferences||{};state.preferences.welcomeSeen10=true;
 if(!saveState()){state.preferences=JSON.parse(before);return;}
 go(welcomeReturn10==='welcome10'?'home':welcomeReturn10);
}
function renderWelcome10(){
 const s=welcomeSlides10[welcomeStep10];
 $('content').innerHTML=`<section class="welcome10" aria-label="Welcome to Hisab"><div class="welcome-top10"><span>WELCOME TOUR</span>${button('Skip','welcomeFinish10','','welcome-skip10')}</div><img class="welcome-art10" src="welcome/${s.image}.png" alt="${esc(s.tags.join(', '))} illustration"><div class="welcome-copy10" aria-live="polite"><p class="welcome-eyebrow10">${s.eyebrow}</p><h1>${s.title}</h1><p class="welcome-body10">${s.body}</p><div class="welcome-tags10">${s.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div><footer class="welcome-footer10"><div class="welcome-dots10" aria-label="Tour pages">${welcomeSlides10.map((_,i)=>`<button data-action="welcomePage10" data-value="${i}" aria-label="Page ${i+1}" aria-current="${i===welcomeStep10?'step':'false'}" class="${i===welcomeStep10?'selected':''}"></button>`).join('')}<span>${welcomeStep10+1} / 3</span></div><div class="welcome-actions10">${welcomeStep10?button('Back','welcomeBack10'):''}${button(welcomeStep10===2?'Get started':'Next','welcomeNext10','','primary')}</div><p class="welcome-note10">Offline on your phone. Reopen this tour from More.</p></footer></section>`;
}
const renderBeforeWelcome10=render;render=function(){
 renderBeforeWelcome10();document.body.classList.toggle('in-welcome10',view==='welcome10');
 if(view==='welcome10')renderWelcome10();
 if(view==='more')$('content').insertAdjacentHTML('afterbegin',button('Welcome to Hisab \u2192','welcomeOpen10','','menu'));
};
const handleBeforeWelcome10=handle;handle=function(action,value){
 if(action==='go'&&value==='welcome10'){document.getElementById("editor").close();showWelcome10();return;}
 if(action==='welcomeOpen10'){showWelcome10();return;}
 if(action==='welcomeFinish10'){finishWelcome10();return;}
 if(action==='welcomeNext10'){if(welcomeStep10===2)finishWelcome10();else{welcomeStep10++;render();window.scrollTo(0,0);}return;}
 if(action==='welcomeBack10'){welcomeStep10=Math.max(0,welcomeStep10-1);render();window.scrollTo(0,0);return;}
 if(action==='welcomePage10'){const page=Number(value);if(Number.isInteger(page)&&page>=0&&page<3){welcomeStep10=page;render();window.scrollTo(0,0);}return;}
 handleBeforeWelcome10(action,value);
};
if(!loadFailed&&!state.preferences?.welcomeSeen10)showWelcome10();else render();


