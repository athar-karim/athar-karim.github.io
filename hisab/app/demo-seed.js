/* Hisab portfolio demo: a fictional household, generated relative to the visitor's today.
   Every name, account and amount here is synthetic. No real ledger data is included. */
(function(){
  var now=new Date(), Y=now.getFullYear(), Mo=now.getMonth(), D=now.getDate();
  function pad(n){return String(n).padStart(2,'0')}
  function ym(offset){var d=new Date(Y,Mo+offset,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)}
  function day(offset,dd){var d=new Date(Y,Mo+offset,1);var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return ym(offset)+'-'+pad(Math.min(dd,last))}
  var today=ym(0)+'-'+pad(D);
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
  function amt(n){return String(Math.round(n))}
  var n=0;function id(p){return 'demo-'+p+'-'+(++n)}

  var groups=['Household & Necessities','Entertainment & Subscriptions','Work-Related Costs','Debt Repayments','Others / Misc.','_Income'];
  var cats=[['Grocery',0],['Fuel',0],['Rent',0],['Utilities',0],['Internet',0],['Medical',0],['Schooling',0],['Travel',0],
    ['Personal',1],['Dining Out',1],['Outing',1],['Subscriptions',1],['Work expenses',2],['Car loan',3],['Family loan',3],['Interest',3],
    ['Family Support',4],['Gifts',4],['Home Upgrade',4],['Salary',5],['Freelance income',5],['Other income',5]];
  var categories=groups.map(function(g,i){return{id:'demo-group-'+i,name:g,parent:'',isGroup:true,archived:false}})
    .concat(cats.map(function(c,i){return{id:'demo-cat-'+i,name:c[0],parent:groups[c[1]],archived:false}}));

  var accounts=[
    {id:'main-bank',name:'Main bank account',opening:'185000',openingVerified30:true,reconciled:true},
    {id:'cash',name:'Cash',opening:'12000',openingVerified30:true},
    {id:'wallet',name:'Mobile Wallet',opening:'3500',openingVerified30:true},
    {id:'savings',name:'Savings Pot',opening:'150000',openingVerified30:true}
  ];

  var entries=[], salary=[];
  function actual(date,category,amount,account,remarks,extra){
    if(date>today)return;
    var r={id:id('a'),date:date,month:date.slice(0,7),budgetMonth:date.slice(0,7),expectedMonth:date.slice(0,7),account:account||'main-bank',category:category,amount:amt(amount),kind:amount<0?'expense':'income',status:'actual',remarks:remarks||'',planCertainty:'confirmed'};
    for(var k in extra||{})r[k]=extra[k];entries.push(r);return r;
  }
  function plan(month,date,category,amount,account,remarks,certainty,extra){
    var r={id:id('p'),date:date||'',month:month||'',budgetMonth:month||'',expectedMonth:month||'',account:account||'main-bank',category:category,amount:amt(amount),kind:amount<0?'expense':'income',status:'planned',remarks:remarks||'',planCertainty:certainty||'confirmed'};
    for(var k in extra||{})r[k]=extra[k];entries.push(r);return r;
  }
  function transfer(date,from,to,amount,remarks){
    if(date>today)return;
    entries.push({id:id('t'),date:date,month:date.slice(0,7),budgetMonth:date.slice(0,7),expectedMonth:date.slice(0,7),account:from,toAccount:to,category:'Transfer',amount:amt(-amount),kind:'transfer',status:'actual',remarks:remarks||'',planCertainty:'confirmed'});
  }

  var comp={basic:'200000',bonusRate:'10',extraPay:'0',holidayHours:'0',hoursPerDay:'9',daysPerMonth:'30',tax:'15000',pfRate:'5',socialSec:'500',pfLoan:'0'};
  var gross=220000, pf=10000, deductions=pf+500, net=gross-deductions-15000;
  var debts=[
    {id:'demo-car',name:'Car loan',balance:'480000',asOf:day(-6,1),account:'main-bank',linkCategory:'Car loan',linkedFrom:day(-6,1),needsReview:false},
    {id:'demo-family',name:'Family loan',balance:'90000',asOf:day(-6,1),account:'main-bank',linkCategory:'Family loan',linkedFrom:day(-6,1),needsReview:false}
  ];

  for(var m=-6;m<=0;m++){
    var M=ym(m);
    var pay=day(m,1);
    if(pay<=today){
      var sid='demo-salary-'+M;
      salary.push({id:sid,month:M,gross:String(gross),deductions:String(deductions),tax:'15000',pfLoan:'0',net:String(net),components:comp,payDate:pay,account:'main-bank',note:'Monthly payslip',payrollId:sid});
      entries.push({id:sid+'-deposit',payrollId:sid,category:'Salary',amount:String(net),kind:'income',status:'actual',account:'main-bank',date:pay,month:M,budgetMonth:M,expectedMonth:M,remarks:'Salary '+M});
    }
    actual(day(m,3),'Rent',-55000,'main-bank','Apartment rent');
    actual(day(m,8),'Internet',-4800,'main-bank','Fibre 50 Mbps');
    actual(day(m,12),'Utilities',-(7800+Math.round(rnd()*4200)),'main-bank','Electricity bill');
    actual(day(m,14),'Utilities',-(1600+Math.round(rnd()*900)),'wallet','Gas bill');
    actual(day(m,15),'Subscriptions',-1450,'main-bank','Music + video streaming');
    actual(day(m,10),'Schooling',-16500,'main-bank','Tuition fee');
    actual(day(m,6),'Car loan',-28000,'main-bank','Monthly instalment',{debtId:'demo-car',principalAmount:'23500'});
    if(m>=-4)actual(day(m,20),'Family loan',-15000,'main-bank','Repayment',{debtId:'demo-family'});
    transfer(day(m,2),'main-bank','savings',25000,'Monthly saving');
    transfer(day(m,2),'main-bank','wallet',8000,'Wallet top-up');
    transfer(day(m,4),'main-bank','cash',30000,'ATM withdrawal');
    [2,9,16,23].forEach(function(dd,i){actual(day(m,dd),'Grocery',-(6500+Math.round(rnd()*4500)),i===1?'cash':'main-bank',['Weekly shop','Fresh produce','Monthly stock-up','Weekly shop'][i],i===2?{receiptNumber:'INV-'+(48210+m*7+i),captureSource:'receipt'}:{});});
    [5,13,21,28].forEach(function(dd){actual(day(m,dd),'Fuel',-(3200+Math.round(rnd()*1600)),'cash','Fuel');});
    actual(day(m,11),'Dining Out',-(2800+Math.round(rnd()*3500)),'wallet','Dinner out',{captureSource:'voice'});
    actual(day(m,25),'Dining Out',-(1800+Math.round(rnd()*2500)),'main-bank','Lunch');
    actual(day(m,18),'Outing',-(3000+Math.round(rnd()*6000)),'main-bank','Weekend outing');
    actual(day(m,22),'Personal',-(2500+Math.round(rnd()*7000)),'main-bank','Clothing & care');
    if(m%2===0)actual(day(m,17),'Medical',-(2200+Math.round(rnd()*3000)),'cash','Pharmacy');
    if(m===-5||m===-2)actual(day(m,19),'Freelance income',45000,'main-bank','Dashboard consulting project');
    if(m===-3)actual(day(m,26),'Gifts',-12000,'main-bank','Wedding gift');
    if(m===-4)actual(day(m,24),'Travel',-38000,'main-bank','Family trip');
    if(m===-1)actual(day(m,27),'Work expenses',-6500,'main-bank','Course & books',{receiptNumber:'RC-2291'});
  }

  var recurring=[];
  function series(category,amount,dd,remarks,account){
    var start=day(0,dd)>today?day(0,dd):day(1,dd);var end=day(11,dd);
    var s={id:'demo-series-'+category.replace(/\W/g,''),start:start,end:end,unit:'month',interval:1,template:{category:category,amount:amt(amount),account:account||'main-bank',kind:'expense',remarks:remarks,planCertainty:'confirmed'},active:true};
    recurring.push(s);
    var d0=new Date(start+'T00:00:00');
    for(var i=0;i<12;i++){var dt=new Date(d0.getFullYear(),d0.getMonth()+i,1);var last=new Date(dt.getFullYear(),dt.getMonth()+1,0).getDate();var ds=dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(Math.min(dd,last));if(ds>end)break;
      entries.push({id:s.id+'@'+ds,seriesId:s.id,occurrenceDate:ds,date:ds,month:ds.slice(0,7),budgetMonth:ds.slice(0,7),expectedMonth:ds.slice(0,7),account:s.template.account,category:category,amount:s.template.amount,kind:'expense',status:'planned',remarks:remarks,planCertainty:'confirmed'});}
  }
  series('Rent',-55000,3,'Apartment rent');
  series('Internet',-4800,8,'Fibre 50 Mbps');
  series('Subscriptions',-1450,15,'Music + video streaming');
  series('Schooling',-16500,10,'Tuition fee');
  if(day(0,6)>today)plan(ym(0),day(0,6),'Car loan',-28000,'main-bank','Monthly instalment','confirmed',{debtId:'demo-car',principalAmount:'23500'});
  plan(ym(1),day(1,6),'Car loan',-28000,'main-bank','Monthly instalment','confirmed',{debtId:'demo-car',principalAmount:'23500'});
  if(day(0,20)>today)plan(ym(0),day(0,20),'Family loan',-15000,'main-bank','Repayment','confirmed',{debtId:'demo-family'});
  plan(ym(1),day(1,20),'Family loan',-15000,'main-bank','Repayment','confirmed',{debtId:'demo-family'});
  plan(ym(0),'','Utilities',-11000,'main-bank','Electricity estimate','confirmed');
  plan(ym(1),'','Medical',-8500,'main-bank','Annual check-up','confirmed');
  plan(ym(1),'','Travel',-9000,'main-bank','Car service','confirmed');
  plan(ym(1),'','Gifts',-15000,'main-bank','Cousin\'s wedding','tentative');
  plan(ym(0),'','Outing',-12000,'main-bank','Friends\' dinner at home','tentative');
  plan(ym(2),'','Freelance income',60000,'main-bank','Proposal sent: KPI dashboard build','tentative');
  plan('','','Home Upgrade',-85000,'main-bank','New phone','wishlist');
  plan('','','Travel',-120000,'main-bank','Northern areas trip','wishlist');
  plan(ym(1),day(1,1),'Salary',net,'main-bank','Expected salary','confirmed');

  var budgets=[['Grocery',36000],['Fuel',18000],['Dining Out',8000],['Outing',9000],['Personal',9000],['Utilities',15000],['Medical',5000]]
    .map(function(b){return{id:'demo-budget-'+b[0].replace(/\W/g,''),category:b[0],amount:String(b[1]),start:ym(-6),end:''}});

  window.HISAB_DEMO_SEED={schemaVersion:1,appVersion:2,featuresVersion:3,categoryConfigVersion5:1,uiVersion:5,
    meta:{currency:'PKR',cleanInstall:true,demo:true},
    entries:entries,categories:categories,accounts:accounts,salary:salary,salarySettings:comp,
    pfProposal:{amount:'0',outstanding:'0',combined:'0',installment:'0',lastInstallment:'0',months:40,status:'none'},
    budgets:budgets,debts:debts,recurring:recurring,sourceSheets:[],originalWorkbookBase64:'',taxReturns8:[],
    preferences:{welcomeSeen10:true,setup30:{completed:true,completedAt:today,step:7,started:true},includeTentative:false},
    aiChats15:[]};
})();
