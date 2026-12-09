/* ZELQIO trending engine. Used by index.html and trending.html.
   There is no sales data yet, so "trending" is a score built from:
     - how new the design is
     - Gen Z appeal (Hinglish, typography, phone cases, hoodies, aesthetic words ...)
     - what is in season this month (winter, Christmas, Sankranti, Holi ...)
     - category popularity, discount and price
     - a small weekly shuffle so the list feels alive
   To pin a product by hand, add  "trending": 1  (rank 1, 2, 3 ...) or  "trending": true  to it in products.json. */
(function(){
var DAY=864e5;
function mrp(p){return Number(p.mrp||p.price)}
function offer(p,d){return p.offerPrice?Number(p.offerPrice):Math.round(mrp(p)*(1-(d==null?15:d)/100))}
function txt(p){return (" "+p.name+" "+(p.tags||[]).join(" ")+" "+p.id.replace(/-/g," ")+" ").toLowerCase()}
function has(t,a){for(var i=0;i<a.length;i++)if(t.indexOf(a[i])>=0)return true;return false}
function when(p){var t=Date.parse(p.updatedAt||p.updated||"");return isNaN(t)?0:t}
var GZ=[["hinglish",14],["typography",9],["oversized",10],["hoodie",9],["sweatshirt",6],["y2k",10],["aesthetic",8],["zodiac",7],["astro",5],["iphone",8],[" case",5],["sticker",6],["chrome",8],["cherry",8],["matcha",9],["social battery",12],["playlist",8],["vinyl",6],["cassette",6],["slang",9],["chai",5],["kal kar lenge",12],["alarm bajne",10],["paani peete",8],["shaadi",8],["adda",6],["compounding",6],["sip karo",9],["clean girl",8],["butterfly",6],["neon",6],["ronin",6],["truck art",9],["horn ok",9],["bookworm",6],["wifi",7],["stack overflow",7],["could have been an email",9],["headphones",7],["main character",9],["agli local",9],["secret santa",8],["couple",6],["star",3],["moon",3],["celestial",5],["gloss",5],["floof",5],["beach please",7]];
var CAT={apparel:14,accessories:12,drinkware:10,totes:9,"wall-art":8,"desk-mats":8,planners:6,cushions:6,puzzles:4,cards:4,dining:3};
var SEASON={0:["sankranti","pongal","kolam","republic","winter","hoodie","sweatshirt","2027","planner","lohri","new year"],1:["valentine","couple","love","saraswati","barnamala","planner"],2:["holi","splash","colour","summer","bottle","tumbler"],3:["summer","bottle","tumbler","paani","tote"],4:["summer","bottle","tumbler","paani","tote","tee"],5:["monsoon","chai","mug","tee"],6:["monsoon","chai","mug","rakhi"],7:["rakhi","independence","mera bharat","school"],8:["school","study","desk mat","planner"],9:["durga","puja","bengali","diwali","festive","alpana","kolam"],10:["diwali","festive","shaadi","kolam","alpana","gift","winter"],11:["winter","hoodie","sweatshirt","christmas","santa","new year","2027","cosy","cozy","cushion","star","planner","shaadi"]};
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
function week(t){var d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+3-(d.getDay()+6)%7);var y=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-y)/DAY-3+(y.getDay()+6)%7)/7)}
function rank(list,disc,now){
now=now||Date.now();var wk=new Date(now).getFullYear()+"-"+week(now),mo=new Date(now).getMonth(),newest=0;
list.forEach(function(p){newest=Math.max(newest,when(p))});
list.forEach(function(p){var t=txt(p),s=CAT[p.category]||4,g=0,se=0;
GZ.forEach(function(k){if(t.indexOf(k[0])>=0)g+=k[1]});s+=Math.min(26,g);
(SEASON[mo]||[]).forEach(function(k){if(t.indexOf(k)>=0)se++});s+=Math.min(2,se)*7;
var age=newest&&when(p)?(newest-when(p))/DAY:30;p._age=age;s+=Math.max(0,22-age*.8);
var o=offer(p,disc),m=mrp(p);p._off=m>0?Math.round((1-o/m)*100):0;p._price=o;s+=p._off*.25;
if(o<500)s+=5;else if(o<800)s+=2;
if(typeof p.trending==="number")s+=220-p.trending*6;else if(p.trending===true||p.trending==="true")s+=60;
s+=hash(p.id+wk)*9;p._score=s});
var pool=list.slice().sort(function(a,b){return b._score-a._score}),out=[],seen={};
/* Diversity: each earlier pick from the same category lowers the next one's score, so the top mixes mugs, cases, tees ... */
while(pool.length){var bi=0,bv=-1e9;for(var i=0;i<Math.min(pool.length,40);i++){var v=pool[i]._score-(seen[pool[i].category]||0)*7;if(v>bv){bv=v;bi=i}}var x=pool.splice(bi,1)[0];seen[x.category]=(seen[x.category]||0)+1;out.push(x)}
var hi=out.length?out[0]._score:1,lo=out.length?out[out.length-1]._score:0;
out.forEach(function(p,i){p._rank=i+1;p._heat=Math.max(58,Math.round(99-i*.7));p._new=p._age<=4});
return out}
function isTypo(t){return has(t,["typography","hinglish","hindi","bengali","bangla","marathi","tamil","varnamala","barnamala","mulakshare","uyir","slang","languages","barakhadi"])}
var FOLK=["warli","madhubani","kolam","gond","kantha","alpana","bandhani","chikankari","block print","truck art","mehrab","folk","rangoli","paisley"];
var VIBES=[
{id:"hinglish",e:"😂",l:"Hinglish Humour",s:"Desi jokes, wearable",g:"linear-gradient(140deg,#ff3ec9,#ff8a3d)",f:function(p,t){return has(t,["hinglish","kal kar","alarm","paani","shaadi","sip karo","social battery","agli local","paise","slang","could have been","office humour","wifi","stack overflow","cloud is just"])}},
{id:"folk",e:"🪷",l:"Folk Art Core",s:"Warli, Madhubani, Kolam",g:"linear-gradient(140deg,#ff8a3d,#ffd23d)",f:function(p,t){return has(t,FOLK)}},
{id:"cosy",e:"☕",l:"Cosy Era",s:"Hoodies, mugs, cushions",g:"linear-gradient(140deg,#7c5cff,#00c2ff)",f:function(p,t){return has(t,["hoodie","sweatshirt","mug","cushion","winter","tumbler","chai"])}},
{id:"desk",e:"💻",l:"Desk Setup Goals",s:"Mats, planners, notebooks",g:"linear-gradient(140deg,#00d9a0,#0095ff)",f:function(p){return p.category==="desk-mats"||p.category==="planners"}},
{id:"main",e:"🕶️",l:"Main Character Fit",s:"Tees, caps, phone cases",g:"linear-gradient(140deg,#b13dff,#ff3ec9)",f:function(p,t){return p.category==="apparel"||has(t,[" case","cap"])}},
{id:"gift",e:"🎁",l:"Gift the Bestie",s:"Under ₹699, zero stress",g:"linear-gradient(140deg,#ff5f6d,#ffc371)",f:function(p,t,o){return o<700&&has(t,["mug","sticker","card","tote","case","cap","bottle","tumbler","couple","notebook","secret santa","poster"])}}
];
var TABS=[
{id:"hot",l:"🔥 Hot this week",f:function(){return true}},
{id:"new",l:"✨ New drops",sort:function(a,b){return a._age-b._age},f:function(){return true}},
{id:"u499",l:"💸 Under ₹499",f:function(p){return p._price<500}},
{id:"gift",l:"🎁 Giftable",f:function(p,t){return VIBES[5].f(p,t,p._price)}},
{id:"typo",l:"🔤 Desi Typography",f:function(p,t){return isTypo(t)}},
{id:"folk",l:"🪷 Folk Art Core",f:function(p,t){return has(t,FOLK)}},
{id:"fit",l:"🕶️ Fits & Cases",f:function(p,t){return VIBES[4].f(p,t)}}
];
/* Upcoming moments. Orders take about 5-8 days, so the "order by" date is 8 days before. */
var EVENTS=[["2026-12-25","🎄","Christmas & Secret Santa"],["2027-01-01","🎆","New Year 2027"],["2027-01-14","🪁","Sankranti, Pongal & Lohri"],["2027-01-26","🇮🇳","Republic Day"],["2027-02-11","📚","Saraswati Puja"],["2027-02-14","💘","Valentine's Day"],["2027-03-22","🎨","Holi"],["2027-08-17","🧵","Raksha Bandhan"],["2027-10-16","🪔","Durga Puja"],["2027-10-29","🪔","Diwali"],["2027-12-25","🎄","Christmas & Secret Santa"]];
function nextEvent(now){now=now||Date.now();for(var i=0;i<EVENTS.length;i++){var e=EVENTS[i],at=new Date(e[0]+"T00:00:00+05:30").getTime(),by=at-8*DAY;if(by>now)return {date:at,by:by,e:e[1],l:e[2]}}return null}
function thumb(u,w){var m=/^(?:https:\/\/raw\.githubusercontent\.com\/[^\/]+\/[^\/]+\/main\/|\/)(.+)\.[A-Za-z0-9]+$/.exec(u||"");if(!m)return u;var r=m[1];try{r=decodeURIComponent(r)}catch(e){}return "t/"+w+"/"+r.replace(/\//g,"__")+".webp"}
function imgs(p){var a=[p.image].concat(p.images||[]).filter(Boolean);return a.filter(function(v,i){return a.indexOf(v)===i})}
window.ZTREND={rank:rank,offer:offer,mrp:mrp,txt:txt,vibes:VIBES,tabs:TABS,nextEvent:nextEvent,week:week,thumb:thumb,imgs:imgs};
})();
