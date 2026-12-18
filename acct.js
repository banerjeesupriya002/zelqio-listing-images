/* ZELQIO account: stay signed in until the customer taps Sign out.
   Google's sign-in pass (ID token) only lasts 1 hour, so we keep the customer's
   profile (name + email) saved on the device and quietly get a fresh pass from
   Google (auto sign-in, no popup) only when the backend needs one.
   Also builds the "Hi, name" menu with My orders / Sign out. */
(function(){
var C=window.ZCFG||{},T="zct",P="zq_prof",U="zq_user";
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{if(v==null){localStorage.removeItem(k);sessionStorage.removeItem(k)}else localStorage.setItem(k,v)}catch(e){}}
function jwt(t){try{return JSON.parse(decodeURIComponent(escape(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")))))}catch(e){return null}}
function rawTok(){var t=g(T);if(!t){try{t=sessionStorage.getItem(T)}catch(e){}}return t}
/* saved profile; also upgrades customers who signed in before this change */
function prof(){var p=null;try{p=JSON.parse(g(P)||"null")}catch(e){}
if(p&&p.email)return p;
var j=jwt(rawTok()||"");
if(j&&j.email){p={email:j.email,name:j.name||"",given_name:j.given_name||""};s(P,JSON.stringify(p));return p}
return null}
function token(sec){var t=rawTok(),j=t&&jwt(t);return j&&j.exp*1000>Date.now()+(sec||120)*1000?t:null}
var L=[],pend=null;
function save(cred){var j=jwt(cred);if(!j)return;s(T,cred);try{sessionStorage.setItem(T,cred)}catch(e){}
var o=prof();if(o&&o.email&&j.email&&o.email!==j.email)s("zq_orders",null);
s(P,JSON.stringify({email:j.email||"",name:j.name||"",given_name:j.given_name||""}));
s(U,j.given_name||j.name||"");nav();
if(pend)pend(cred);L.forEach(function(f){try{f(cred,jwt(cred))}catch(e){}})}
var gp=null;
function gsi(){if(gp)return gp;gp=new Promise(function(res,rej){
function go(){try{google.accounts.id.initialize({client_id:C.googleClientId,auto_select:true,cancel_on_tap_outside:false,itp_support:true,use_fedcm_for_prompt:true,callback:function(r){if(r&&r.credential)save(r.credential)}});res()}catch(e){rej(e)}}
if(window.google&&google.accounts&&google.accounts.id)return go();
var x=document.createElement("script");x.src="https://accounts.google.com/gsi/client";x.async=true;x.onload=go;x.onerror=function(){gp=null;rej()};document.head.appendChild(x)});return gp}
/* fresh pass without asking again: resolves with a token, or null if Google can't do it quietly */
var fp=null;
function fresh(){var t=token(120);if(t)return Promise.resolve(t);if(!prof()||!C.googleClientId)return Promise.resolve(null);if(fp)return fp;
fp=new Promise(function(res){var done=false;function fin(v){if(done)return;done=true;fp=null;pend=null;res(v)}
pend=fin;setTimeout(function(){fin(token(60))},12000);
gsi().then(function(){google.accounts.id.prompt(function(n){try{
if((n.isNotDisplayed&&n.isNotDisplayed())||(n.isSkippedMoment&&n.isSkippedMoment()))fin(token(60));
else if(n.isDismissedMoment&&n.isDismissedMoment()&&n.getDismissedReason&&n.getDismissedReason()!=="credential_returned")fin(token(60))}catch(e){}})}).catch(function(){fin(null)})});
return fp}
function button(el,text){if(!el)return;gsi().then(function(){el.innerHTML="";google.accounts.id.renderButton(el,{theme:"filled_black",size:"large",shape:"pill",text:text||"signin_with"})}).catch(function(){el.textContent="Could not load Google sign-in. Please check your connection."})}
function out(){s(T,null);s(P,null);s(U,null);s("zq_orders",null);try{google.accounts.id.disableAutoSelect()}catch(e){}location.href="index.html"}
function nav(){var n=g(U)||"";var el=document.getElementById("nacl");if(el)el.textContent=n?"Hi, "+n.split(" ")[0].slice(0,12):"Sign in";document.documentElement.classList.toggle("zin",!!n)}
/* keep the header name in step with the saved profile */
(function(){var p=prof();if(p&&!g(U)&&(p.given_name||p.name))s(U,p.given_name||p.name)})();
window.ZAUTH={prof:prof,token:token,fresh:fresh,button:button,out:out,on:function(f){L.push(f)},jwt:jwt};

/* ---- "Hi, name" menu ---- */
var a=document.getElementById("nac");if(!a)return;
var st=document.createElement("style");
st.textContent='#acm{position:fixed;z-index:85;display:none;min-width:200px;max-width:calc(100vw - 16px);background:#14142a;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:6px;box-shadow:0 14px 40px rgba(0,0,0,.55)}#acm.on{display:block;animation:acin .18s ease-out}@keyframes acin{from{opacity:0;transform:translateY(-4px)}}#acm a,#acm button{display:block;width:100%;text-align:left;padding:11px 12px;border-radius:10px;color:#f4f4fb;background:none;border:0;font:inherit;font-size:.92rem;text-decoration:none;cursor:pointer}#acm a:hover,#acm button:hover{background:rgba(255,255,255,.08)}#acm .em{color:#9a9ab5;font-size:.78rem;padding:8px 12px 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#acm .so{color:#ff8fa8}';
document.head.appendChild(st);
var m=document.createElement("div");m.id="acm";m.setAttribute("role","menu");document.body.appendChild(m);
function close(){m.classList.remove("on")}
function open(){var p=prof(),e=p&&p.email||"";m.innerHTML=(e?'<div class="em">'+e.replace(/</g,"&lt;")+'</div>':'')+'<a href="orders.html" role="menuitem">My orders</a><button type="button" class="so" role="menuitem">Sign out</button>';
m.querySelector(".so").onclick=out;
var r=a.getBoundingClientRect();m.style.top=m.style.bottom="auto";m.style.left="auto";
m.classList.add("on");var w=m.offsetWidth;
var left=Math.min(Math.max(8,r.right-w),innerWidth-w-8);m.style.left=left+"px";
if(r.top>innerHeight/2)m.style.bottom=(innerHeight-r.top+8)+"px";else m.style.top=(r.bottom+8)+"px"}
a.addEventListener("click",function(e){if(!g(U))return;e.preventDefault();e.stopPropagation();m.classList.contains("on")?close():open()});
document.addEventListener("click",function(e){if(!m.contains(e.target))close()});
addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("scroll",close,{passive:true});addEventListener("resize",close);
nav();
})();
