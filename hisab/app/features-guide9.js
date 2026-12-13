const featureGuide9=[
['Capture & entries','Quick Capture','Speak, scan or type a transaction, then review before saving.','capture','mic'],
['Capture & entries','Offline English voice','Record up to 60 seconds; speech is transcribed locally. Urdu voice is not supported yet.','capture','mic'],
['Capture & entries','Receipt camera','Take a full-size photo and read English receipt text offline.','capture','camera'],
['Capture & entries','Receipt import','Read an existing receipt image from your phone.','capture','image'],
['Capture & entries','Voice-note import','Transcribe supported audio files locally, up to two minutes.','capture','file'],
['Capture & entries','Review captured drafts','Check amount, date, account, category and reference; nothing posts automatically.','capture','check'],
['Capture & entries','Expenses, income and transfers','Record spending, receipts or account-to-account money movement.','entries','text'],
['Capture & entries','Receipt / invoice numbers','Save a reference manually or correct a suggested OCR reference.','entries','file'],
['Capture & entries','Amount calculator','Show or hide arithmetic calculations inside the entry form.','entries','text'],
['Capture & entries','Transaction search and sorting','Filter by month, account or category; search notes and sort entries.','entries','file'],
['Capture & entries','Compact transaction details','Tap an entry for its details and edit actions.','entries','file'],
['Planning & budgets','Month-end forecast','Review actual standing plus unpaid plans and the expected closing balance.','forecast','file'],
['Planning & budgets','Next-month forecast','Change months to see future closing positions.','forecast','file'],
['Planning & budgets','Confirmed / Tentative / Wishlist','Separate expected payments, possible payments and unpriced reminders.','plans','check'],
['Planning & budgets','Tentative scenarios','Optionally include tentative plans; wishlist items stay outside forecasts.','forecast','check'],
['Planning & budgets','Overdue plans','Unpaid included plans carry forward until paid, deferred or removed.','plans','file'],
['Planning & budgets','Partial plan payments','Settle part of an unpaid plan and keep its remaining amount.','plans','file'],
['Planning & budgets','Recurring entries','Create daily, weekly, monthly, annual or custom repeats with an end date.','recurring','file'],
['Planning & budgets','Subscription history','Inspect recorded payments and changes in amounts; edit or stop schedules.','recurring','file'],
['Planning & budgets','Monthly category budgets','Set allowances and compare actual spending, remaining budget and confirmed plans.','budgets','file'],
['Planning & budgets','Budget savings allowance','Track unused closed-month budget allowance; it is virtual savings, not a transfer.','savings','file'],
['Accounts, categories & salary','Bank, cash and wallet ledgers','Maintain separate accounts, balances and internal transfers. No live bank connection.','accounts','file'],
['Accounts, categories & salary','Balance reconciliation','Enter a checked balance through a dated adjustment while retaining history.','accounts','check'],
['Accounts, categories & salary','Category and subcategory groups','Organize categories under parents and rename them independently of tax headings.','categories','file'],
['Accounts, categories & salary','Active / inactive categories','Filter category management and hide inactive categories from new entry selection.','categories','check'],
['Accounts, categories & salary','Category ledgers and charts','Inspect spending and compare actuals with applicable monthly budgets.','categories','file'],
['Accounts, categories & salary','Linked loans and debts','Record loan receipts and repayments; inspect history and outstanding principal.','debts','file'],
['Accounts, categories & salary','Principal and noncash repayments','Separate principal from interest and avoid deducting payroll-withheld repayments twice.','debts','check'],
['Accounts, categories & salary','Salary history and payslips','Review monthly salary breakdowns and edit payroll components, deductions and deposits.','salary','file'],
['Reports & tax','Month comparisons','Compare actual category spending across months against recorded budgets.','comparisons','file'],
['Reports & tax','Tax review and drilldown','Review section totals, then tap income, withholding, wealth or expenses to adjust details.','taxPreview','file'],
['Reports & tax','Tax-year working copies','Keep editable inputs and source notes separately for each tax year.','taxPreview','file'],
['Reports & tax','Tax classification labels','Map expenses to tax headings independently of everyday category names.','taxMappings','file'],
['Reports & tax','Withholding and payment working','Record certificate base/tax/regime; review provisional payable or refund arithmetic.','taxPreview','file'],
['Reports & tax','Wealth reconciliation','Review dated assets, liabilities, previous wealth and inflow/outflow adjustments.','taxPreview','check'],
['Reports & tax','Tax PDF export','Use Android Print / Save as PDF to export the detailed working copy.','taxPreview','file'],
['Data & privacy','Excel export','Export ledgers, salary, debts, category mappings and tax working copies.','more','file'],
['Data & privacy','Full JSON backup and restore','Back up the complete app state and restore it when needed. Personal backups contain your data.','more','file'],
['Data & privacy','Optional original source archive','Inspect imported workbook reference tabs, or remove the archive while keeping ledgers.','more','file'],
['Data & privacy','Full reset','Type RESET to erase current app records and private recovery snapshots. External backups stay.','more','check'],
['Data & privacy','Clean installs and sharing','This release bundles no personal financial records. New installs start empty.','more','check'],
['Data & privacy','Offline dark interface','Use the app offline in dark mode. Google Drive backup and sign-in are optional.','home','check']
];
featureGuide9.push(['Data & privacy','Welcome tour','An illustrated introduction to capture, planning and financial records. Reopen it any time.','welcome10','image']);
featureGuide9.push(['Planning & budgets','Unified planning','Category budgets, spending and individual plans in one place, with a month-end forecast.','plans','check'],['Planning & budgets','Payables','Record full or partial payments, defer plans, and inspect lender balances and payment ledgers.','payables11','file']);
let featureQuery9='';
function featureList9(){const q=featureQuery9.toLowerCase();return[...new Set(featureGuide9.map(f=>f[0]))].map(group=>{const matches=featureGuide9.map((f,i)=>({f,i})).filter(({f})=>f[0]===group&&(!q||f.slice(0,3).join(' ').toLowerCase().includes(q)));return matches.length?`<section class="feature-group9"><h2>${esc(group)}</h2>${matches.map(({f,i})=>`<button class="feature-item9" data-action="featureInfo9" data-value="${i}"><span class="capture-icon9">${icon9(f[4])}</span><span><strong>${esc(f[1])}</strong><small>${esc(f[2])}</small></span>${icon9('arrow')}</button>`).join('')}</section>`:'';}).join('')||'<p class="empty">No feature matches that search.</p>';}
function renderFeatures9(){$('content').innerHTML=heading('Features guide')+`<p class="hint">Explore ${featureGuide9.length} features in Hisab. Tap one for its description and a shortcut.</p><label>Find a feature<input id="featureSearch9" type="search" placeholder="Try voice, budget, tax or backup" value="${esc(featureQuery9)}"></label><div id="featureList9">${featureList9()}</div><p class="hint">Not included yet: live bank/SMS integration, Urdu voice, an unrestricted general-purpose chatbot, an annual planning workspace or an interactive walkthrough. Play Store publication is separate from this clean APK.</p>`;$('featureSearch9').oninput=e=>{featureQuery9=e.target.value;$('featureList9').innerHTML=featureList9();};}
const renderBeforeGuide9=render;render=function(){renderBeforeGuide9();if(view==='more')$('content').insertAdjacentHTML('afterbegin',button('Features guide \u2192','go','featuresGuide9','menu'));if(view==='featuresGuide9')renderFeatures9();};
const handleBeforeGuide9=handle;handle=function(action,value){if(action==='featureInfo9'){const f=featureGuide9[Number(value)];if(!f)return;modal(esc(f[1]),`<div class="feature-modal9">${icon9(f[4])}<p>${esc(f[2])}</p></div>`+button('Open this area','go',f[3],'primary'));return;}handleBeforeGuide9(action,value);};render();

