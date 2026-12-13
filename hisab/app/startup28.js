window.hisabStartupComplete28=false;window.hisabStartupFailed28=false;
function startupFailure28(event){if(event?.type==="error"&&event.target!==window&&!["SCRIPT","LINK"].includes(event.target?.tagName))return;if(window.hisabStartupComplete28)return;window.hisabStartupFailed28=true;const text=document.getElementById('startupMessage28');if(text)text.textContent='Hisab could not finish opening. Retry, or contact the developer if this continues. Your saved data has not been reset.';const retry=document.getElementById('startupRetry28');if(retry)retry.hidden=false;}
window.addEventListener('error',startupFailure28,true);
window.addEventListener('unhandledrejection',startupFailure28);
document.getElementById('startupRetry28').onclick=()=>location.reload();
window.hisabStartupTimer28=setTimeout(startupFailure28,15000);
