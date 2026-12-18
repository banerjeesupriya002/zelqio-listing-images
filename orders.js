var C=window.ZCFG||{},$=function(i){return document.getElementById(i)},T="zct",OK="zq_orders";
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function post(o){return fetch(C.backendUrl,{method:"POST",body:JSON.stringify(o)}).then(function(r){return r.json()})}
function pay(t){try{return JSON.parse(decodeURIComponent(escape(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")))))}catch(e){return null}}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
var A=window.ZAUTH;
function tok(){return A?A.token(60):null}
function prof(){return A?A.prof():null}
function clr(){ls(T,null);try{sessionStorage.removeItem(T)}catch(e){}}
function cache(){try{return JSON.parse(ls(OK)||"null")}catch(e){return null}}
/* header, same as the shop */
function head(){var n=ls("zq_user")||"";$("nacl").textContent=n?"Hi, "+n.split(" ")[0].slice(0,12):"Sign in";document.documentElement.classList.toggle("zin",!!n);
var q=0;try{(JSON.parse(ls("zq_bag_v1")||"[]")||[]).forEach(function(x){q+=(x&&x.q)|0})}catch(e){}var b=document.querySelector("#bagb .bdg");if(b){b.textContent=q||"";b.classList.toggle("on",q>0)}}
["sbx","msb","nsr"].forEach(function(id){var e=$(id);if(e)e.onclick=function(){location.href="index.html#search"}});
$("bagb").onclick=function(){location.href="index.html#bag"};
head();
/* page */
function gate(m){$("list").style.display="none";$("gate").style.display="block";$("err").textContent=m||"";var so=$("gso");if(so)so.style.display=prof()?"inline-block":"none";if(A)A.button($("gs"),"signin_with")}
function skel(){$("os").innerHTML='<div class="qo qsk"></div><div class="qo qsk"></div>'}
function showList(p){$("gate").style.display="none";$("list").style.display="block";$("tools").style.display=p?"flex":"none";$("who").textContent=p&&p.email||"";var n=(p&&(p.given_name||p.name))||ls("zq_user");$("hi").textContent=n?"Hi "+n.split(" ")[0]:"My orders"}
/* still signed in, but Google wants a quick confirm before showing new updates */
function stale(on){var s=$("stale");if(!on){s.style.display="none";return}s.style.display="block";s.innerHTML='Showing your saved orders. Tap below to get the latest updates.<div id="rsb" style="display:flex;justify-content:center;margin-top:10px"></div>';if(A)A.button($("rsb"),"continue_with")}
function offline(){var p=prof();if(!p){gate();return}showList(p);var c=cache();c=c&&c.e===p.email?c.o:null;if(c)render(c);else $("os").innerHTML="";stale(true)}
var busy=false;
function load(){var t=tok();if(!t){var p=prof();if(!p||!A){gate();return}showList(p);var c=cache();c=c&&c.e===p.email?c.o:null;if(c)render(c);else skel();
if(busy)return;busy=true;A.fresh().then(function(t){busy=false;if(t)load();else offline()});return}
var p=pay(t)||{};showList(p);stale(false);head();
var c=cache();c=c&&c.e===p.email?c.o:null;if(c)render(c);else skel();
post({action:"myOrders",idToken:t}).then(function(j){if(!j.ok){clr();offline();return}
var a=j.orders||[];ls(OK,JSON.stringify({e:p.email,o:a}));render(a)}).catch(function(){if(!c)$("os").innerHTML='<div class="qempty">Could not load your orders. Please check your connection.<br><br><button class="qgb p" type="button" onclick="load()">Try again</button></div>'})}
function init(){}
function render(a){
if(!a.length){$("os").innerHTML='<div class="qempty">No orders yet.<br><br><a class="qgb p" href="index.html">Start shopping</a></div>';return}
var N=["Confirmed","Printing","Shipped","Delivered"],IX={New:0,Printing:1,Shipped:2,Delivered:3};
$("os").innerHTML=a.map(function(o){var s=o.status==="Cancelled"?-1:(IX[o.status]||0);var d=new Date(o.time);var ds=isNaN(d)?"":d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
var tr=s<0?'<div class="qbox" style="color:#ff6b8a">This order was cancelled.</div>':'<div class="qtr">'+N.map(function(n,i){return '<div class="'+(i<=s?"on":"")+'"><i></i>'+n+'</div>'}).join("")+'</div>';
var info=(o.tracking||o.note)?'<div class="qbox">'+(o.tracking?'<b>Tracking:</b> '+esc(o.tracking):'')+(o.note?'<br>'+esc(o.note):'')+'</div>':'';
return '<div class="qo"><div class="qoh"><div><h3>'+esc(o.product)+' &times; '+esc(o.qty)+'</h3><div class="qm">Order '+esc(o.order)+' &middot; '+ds+' &middot; &#8377;'+esc(o.amount)+'</div></div><span class="qbd">'+esc(o.status==="New"?"Confirmed":o.status)+'</span></div>'+tr+info+'<div class="qad">Ship to: '+esc(o.address)+'</div><div class="qad">Questions about this order? <a href="contact.html">Contact us</a></div></div>'}).join("")}
$("ref").onclick=function(){load()};
$("gso").onclick=function(){$("out").onclick()};
$("out").onclick=function(){if(A)A.out();else{clr();ls("zq_user",null);ls(OK,null);location.href="index.html"}};
if(A)A.on(function(){load()});
var yr=$("yr");if(yr)yr.textContent=new Date().getFullYear();
(function(){if(!C.googleClientId||!C.backendUrl||!A){gate("Accounts open soon.");return}
load()})();
