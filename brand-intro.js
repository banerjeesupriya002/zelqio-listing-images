/* ZELQIO brand intro.
   First visit: full motion intro (about 3 s). Returning visitor in a new session: short version (about 1 s).
   Same session, deep links (#something), reduced motion: no intro.
   Load this as the first thing inside <body>, without defer, so the page never flashes before it. */
(function(){
var d=document,w=window,full=1;
try{
if(sessionStorage.getItem("zi"))return;
if(location.hash.length>1)return;
if(w.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(localStorage.getItem("zls"))full=0;
sessionStorage.setItem("zi","1");localStorage.setItem("zls","1");
}catch(e){}
var T=full?2900:1050;
var K=[["👕","#7c5cff"],["☕","#ff8a3d"],["🧩","#00e5ff"],["🛋️","#ff3ec9"],["📓","#3dffb0"],["👜","#00c2ff"],["📱","#ffd23d"],["🖼️","#ff5f6d"]];
var L="ZELQIO".split(""),h='<div class="zbg"><div class="zsun"></div><div class="zfl"></div><div class="zgr"></div></div><div class="zs">'+
'<svg class="zfr" viewBox="0 0 320 320" aria-hidden="true"><defs><linearGradient id="zgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00e5ff"/><stop offset=".5" stop-color="#7c5cff"/><stop offset="1" stop-color="#ff3ec9"/></linearGradient><linearGradient id="zgrad2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#00e5ff"/></linearGradient></defs><rect class="g" x="8" y="8" width="304" height="304" rx="62" pathLength="1"/><rect x="8" y="8" width="304" height="304" rx="62" pathLength="1"/></svg>';
if(full)K.forEach(function(k,i){var a=(i/K.length)*Math.PI*2-Math.PI/2+.3,r=.62;h+='<i class="zk" style="--c:'+k[1]+';--x:calc(var(--S) * '+(Math.cos(a)*r).toFixed(3)+');--y:calc(var(--S) * '+(Math.sin(a)*r).toFixed(3)+');--r:'+(((i%2)?1:-1)*(8+i*3))+'deg;--d:'+(1.5+i*.06).toFixed(2)+'s">'+k[0]+'</i>'});
h+='<div class="zw" aria-hidden="true">'+L.map(function(c,i){return '<span data-c="'+c+'" style="--i:'+i+'"'+(c==="Q"?' class="zq"':'')+'>'+c+(c==="Q"?'<svg viewBox="0 0 40 40"><path pathLength="1" d="M2 38 C12 32 22 22 36 4"/><path pathLength="1" d="M24 4 H36 V16"/></svg><i></i>':'')+'</span>'}).join("")+'</div>'+
'<div class="ztg"></div></div><button class="zsk" type="button">SKIP</button><div class="zbar"><i></i></div>';
var o=d.createElement("div");o.id="zin";if(!full)o.className="zshort";o.setAttribute("role","presentation");o.innerHTML=h;
o.style.setProperty("--T",T+"ms");
(d.body||d.documentElement).appendChild(o);
d.documentElement.classList.add("zlock");
var bg=o.querySelector(".zbg"),wm=o.querySelector(".zw"),tg=o.querySelector(".ztg"),gone=0,timers=[];
function at(ms,f){timers.push(setTimeout(f,ms))}
if(full){
var msg="Made for your everyday",n=0;
at(1150,function ty(){tg.innerHTML=msg.slice(0,n)+"<b></b>";if(n++<msg.length)timers.push(setTimeout(ty,34))});
at(1380,function(){wm.classList.add("gl")});
at(1720,function(){wm.classList.remove("gl")});
}
function target(){var c=d.querySelectorAll("#mtop .logo,nav .logo,.tlogo"),i,r;for(i=0;i<c.length;i++){r=c[i].getBoundingClientRect();if(r.width>0&&r.height>0&&r.bottom>0)return c[i]}return null}
function exit(fast){
if(gone)return;gone=1;timers.forEach(clearTimeout);
o.classList.add("zout");o.style.pointerEvents="none";
var t=target(),r=wm.getBoundingClientRect();
if(t){var q=t.getBoundingClientRect(),s=Math.max(.08,(q.height*.95)/r.height);
wm.style.transform="translate("+((q.left+q.width/2)-(r.left+r.width/2))+"px,"+((q.top+q.height/2)-(r.top+r.height/2))+"px) translateY(-62%) scale("+s+")";}
wm.style.opacity="0";
var R=Math.hypot(innerWidth,innerHeight)/2+20,t0=performance.now(),D=fast?520:820;
(function step(now){var k=Math.min(1,(now-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;bg.style.setProperty("--hole",(e*R).toFixed(1)+"px");if(k<1)requestAnimationFrame(step);else done()})(t0);
function done(){d.documentElement.classList.remove("zlock");if(t){t.classList.add("zland");setTimeout(function(){t.classList.remove("zland")},1000)}o.remove();try{w.dispatchEvent(new Event("zintro"))}catch(e){}}
}
at(T,function(){exit(0)});
o.addEventListener("click",function(){exit(1)});
d.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key===" "||e.key==="Enter")exit(1)},{once:true});
setTimeout(function(){if(d.getElementById("zin")){d.documentElement.classList.remove("zlock");o.remove()}},7000);
})();
