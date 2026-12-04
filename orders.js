var C=window.ZCFG||{},$=function(i){return document.getElementById(i)},T="zct",OK="zq_orders";
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function post(o){return fetch(C.backendUrl,{method:"POST",body:JSON.stringify(o)}).then(function(r){return r.json()})}
function pay(t){try{return JSON.parse(decodeURIComponent(escape(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")))))}catch(e){return null}}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function tok(){var t=null;try{t=localStorage.getItem(T)||sessionStorage.getItem(T)}catch(e){}if(!t)return null;var p=pay(t);if(p&&p.exp*1000>Date.now()+60000)return t;clr();return null}
function clr(){ls(T,null);try{sessionStorage.removeItem(T)}catch(e){}}
function cache(){try{return JSON.parse(ls(OK)||"null")}catch(e){return null}}
/* header, same as the shop */
function head(){var n=ls("zq_user")||"";$("nacl").textContent=n?"Hi, "+n.split(" ")[0].slice(0,12):"Sign in";document.documentElement.classList.toggle("zin",!!n);
var q=0;try{(JSON.parse(ls("zq_bag_v1")||"[]")||[]).forEach(function(x){q+=(x&&x.q)|0})}catch(e){}var b=document.querySelector("#bagb .bdg");if(b){b.textContent=q||"";b.classList.toggle("on",q>0)}}
["sbx","msb","nsr"].forEach(function(id){var e=$(id);if(e)e.onclick=function(){location.href="index.html#search"}});
$("bagb").onclick=function(){location.href="index.html#bag"};
head();
/* page */
function gate(m){$("list").style.display="none";$("gate").style.display="block";$("err").textContent=m||"";var so=$("gso");if(so)so.style.display=ls("zq_user")?"inline-block":"none"}
function skel(){$("os").innerHTML='<div class="qo qsk"></div><div class="qo qsk"></div>'}
function showList(p){$("gate").style.display="none";$("list").style.display="block";$("tools").style.display=p?"flex":"none";$("who").textContent=p&&p.email||"";var n=(p&&(p.given_name||p.name))||ls("zq_user");$("hi").textContent=n?"Hi "+n.split(" ")[0]:"My orders"}
function stale(on){var s=$("stale");if(!on){s.style.display="none";return}s.style.display="block";s.innerHTML='Showing your saved orders. <a href="#" id="rs" style="color:var(--b)">Sign in to refresh</a>';$("rs").onclick=function(e){e.preventDefault();gate()}}
function load(){var t=tok();if(!t){gate();return}var p=pay(t)||{};showList(p);stale(false);ls("zq_user",p.given_name||p.name||"");head();
var c=cache();c=c&&c.e===p.email?c.o:null;if(c)render(c);else skel();
post({action:"myOrders",idToken:t}).then(function(j){if(!j.ok){clr();ls(OK,null);gate("Please sign in again. "+(j.error||""));return}
var a=j.orders||[];ls(OK,JSON.stringify({e:p.email,o:a}));render(a)}).catch(function(){if(!c)$("os").innerHTML='<div class="qempty">Could not load your orders. Please check your connection.<br><br><button class="qgb p" type="button" onclick="load()">Try again</button></div>'})}
function init(){if(!C.googleClientId||!C.backendUrl)return;
google.accounts.id.initialize({client_id:C.googleClientId,auto_select:true,callback:function(r){try{localStorage.setItem(T,r.credential);sessionStorage.setItem(T,r.credential)}catch(e){}load()}});
google.accounts.id.renderButton($("gs"),{theme:"filled_black",size:"large",shape:"pill",text:"signin_with"});
if(!tok()&&ls("zq_user")){try{google.accounts.id.prompt()}catch(e){}}}
function render(a){
if(!a.length){$("os").innerHTML='<div class="qempty">No orders yet.<br><br><a class="qgb p" href="index.html">Start shopping</a></div>';return}
var N=["Confirmed","Printing","Shipped","Delivered"],IX={New:0,Printing:1,Shipped:2,Delivered:3};
$("os").innerHTML=a.map(function(o){var s=o.status==="Cancelled"?-1:(IX[o.status]||0);var d=new Date(o.time);var ds=isNaN(d)?"":d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
var tr=s<0?'<div class="qbox" style="color:#ff6b8a">This order was cancelled.</div>':'<div class="qtr">'+N.map(function(n,i){return '<div class="'+(i<=s?"on":"")+'"><i></i>'+n+'</div>'}).join("")+'</div>';
var info=(o.tracking||o.note)?'<div class="qbox">'+(o.tracking?'<b>Tracking:</b> '+esc(o.tracking):'')+(o.note?'<br>'+esc(o.note):'')+'</div>':'';
return '<div class="qo"><div class="qoh"><div><h3>'+esc(o.product)+' &times; '+esc(o.qty)+'</h3><div class="qm">Order '+esc(o.order)+' &middot; '+ds+' &middot; &#8377;'+esc(o.amount)+'</div></div><span class="qbd">'+esc(o.status==="New"?"Confirmed":o.status)+'</span></div>'+tr+info+'<div class="qad">Ship to: '+esc(o.address)+'</div><div class="qad">Questions about this order? <a href="contact.html">Contact us</a></div></div>'}).join("")}
$("ref").onclick=function(){load()};
$("gso").onclick=function(){$("out").onclick()};
$("out").onclick=function(){clr();ls("zq_user",null);ls(OK,null);try{google.accounts.id.disableAutoSelect()}catch(e){}location.reload()};
var yr=$("yr");if(yr)yr.textContent=new Date().getFullYear();
(function(){if(!C.googleClientId||!C.backendUrl){gate("Accounts open soon.");return}
if(tok()){load();return}
var c=cache();if(ls("zq_user")&&c&&c.o){showList(null);render(c.o);stale(true);return}
if(ls("zq_user")){showList(null);skel();setTimeout(function(){if(!tok())gate()},5000);return}
gate()})();
