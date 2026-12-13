/* Portfolio demo: stands in for Hisab's Android bridge. Data stays in this browser tab. */
(function(){
  var KEY='hisab-demo-state';
  var seed=window.HISAB_DEMO_SEED?JSON.stringify(window.HISAB_DEMO_SEED):'';
  var mem=sessionStorage.getItem(KEY)||seed;
  window.Android={
    getState:function(){return mem},
    saveState:function(s){mem=s;try{sessionStorage.setItem(KEY,s)}catch(e){}return 'OK'},
    getAppVersion:function(){return '0.32.2 (web demo)'},
    getAppVersion25:function(){return '0.32.2 (web demo)'},
    isMotionReduced26:function(){return false},
    assistantState:function(){return JSON.stringify({models:[],busy:false})},
    chatGptStatus:function(){return JSON.stringify({accounts:[],models:[],busy:false})},
    cloudStatus:function(){return JSON.stringify({})},
    getWorkbookUpdate:function(){return ''}
  };
  function phoneOnly(key){return function(){if(window.hisabDemoLocked)window.hisabDemoLocked(key);return ''}}
  ['importBackup','exportData','exportTemplate','importStatement','restoreReviewedBackup','resetAll'].forEach(function(m){window.Android[m]=phoneOnly('data')});
  ['captureCamera','captureImage','captureAudio','startVoice'].forEach(function(m){window.Android[m]=phoneOnly('capture')});
  window.Android.printTaxPreview=phoneOnly('tax');
})();
