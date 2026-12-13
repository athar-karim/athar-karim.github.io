if(!window.hisabStartupFailed28){
 try{
  render();
  const reveal28=()=>{
   if(window.hisabStartupFailed28)return;
   decorate26();
   window.hisabStartupComplete28=true;
   clearTimeout(window.hisabStartupTimer28);
   window.removeEventListener('error',startupFailure28,true);
   window.removeEventListener('unhandledrejection',startupFailure28);
   document.documentElement.classList.remove('hisab-starting28');
   document.getElementById('startup28')?.remove();
  };
  if(window.Android?.nativeSnapshot29)reveal28();else requestAnimationFrame(reveal28);
 }catch(e){startupFailure28();}
}
