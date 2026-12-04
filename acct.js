/* Account menu: click "Hi, name" for My orders / Sign out (shop + orders page) */
(function(){
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function rm(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch(e){}}
var a=document.getElementById("nac");if(!a)return;
var st=document.createElement("style");
st.textContent='#acm{position:fixed;z-index:85;display:none;min-width:200px;max-width:calc(100vw - 16px);background:#14142a;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:6px;box-shadow:0 14px 40px rgba(0,0,0,.55)}#acm.on{display:block;animation:acin .18s ease-out}@keyframes acin{from{opacity:0;transform:translateY(-4px)}}#acm a,#acm button{display:block;width:100%;text-align:left;padding:11px 12px;border-radius:10px;color:#f4f4fb;background:none;border:0;font:inherit;font-size:.92rem;text-decoration:none;cursor:pointer}#acm a:hover,#acm button:hover{background:rgba(255,255,255,.08)}#acm .em{color:#9a9ab5;font-size:.78rem;padding:8px 12px 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#acm .so{color:#ff8fa8}';
document.head.appendChild(st);
var m=document.createElement("div");m.id="acm";m.setAttribute("role","menu");document.body.appendChild(m);
function email(){var t=g("zct");if(!t)return"";try{return JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).email||""}catch(e){return""}}
function close(){m.classList.remove("on")}
function open(){var e=email();m.innerHTML=(e?'<div class="em">'+e.replace(/</g,"&lt;")+'</div>':'')+'<a href="orders.html" role="menuitem">My orders</a><button type="button" class="so" role="menuitem">Sign out</button>';
m.querySelector(".so").onclick=function(){rm("zct");rm("zq_user");rm("zq_orders");try{google.accounts.id.disableAutoSelect()}catch(x){}location.href="index.html"};
var r=a.getBoundingClientRect();m.style.top=m.style.bottom="auto";m.style.left="auto";
m.classList.add("on");var w=m.offsetWidth;
var left=Math.min(Math.max(8,r.right-w),innerWidth-w-8);m.style.left=left+"px";
if(r.top>innerHeight/2)m.style.bottom=(innerHeight-r.top+8)+"px";else m.style.top=(r.bottom+8)+"px"}
a.addEventListener("click",function(e){if(!g("zq_user"))return;e.preventDefault();e.stopPropagation();m.classList.contains("on")?close():open()});
document.addEventListener("click",function(e){if(!m.contains(e.target))close()});
addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("scroll",close,{passive:true});addEventListener("resize",close);
})();
