/* Mode Knob: seluruh menu dikendalikan satu encoder */
(function(){
const A=window.PBapi,q=id=>document.getElementById(id),hasA=!!window.Android;
const css=document.createElement("style");css.textContent=`
#hw{position:fixed;inset:0;z-index:99;background:var(--case,#1b1d21);display:none;flex-direction:column;padding:10px;gap:8px;box-sizing:border-box;touch-action:none;user-select:none;font:14px monospace}
#hwlcd{flex:0 0 28vh;min-height:0;display:flex;background:var(--lcd,#062a5e);color:var(--lt,#cfe6ff);border:6px solid #000;border-radius:8px;overflow:hidden}
#hwl,#hwr{overflow:hidden;padding:4px}#hwl{width:31%;border-right:2px solid var(--lt,#cfe6ff)}#hwr{flex:1}
#hw .it{display:flex;justify-content:space-between;gap:6px;padding:3px 4px;white-space:nowrap}
#hw .cur{background:var(--lt,#cfe6ff);color:var(--lcd,#062a5e)}#hw .dim{opacity:.45}#hw .ed b{background:#ffd34d;color:#000;padding:0 3px}
#hwst{margin-top:auto;color:#ffd34d;text-align:center;min-height:18px}
#hwk{width:min(52vw,30vh);aspect-ratio:1;margin:0 auto 12px;border-radius:50%;background:radial-gradient(circle,#555 0 55%,#222 57%,#777 68%,#111);position:relative}
#hwk i{position:absolute;left:47%;top:9%;width:6%;height:17%;border-radius:4px;background:#fff}`;
css.textContent+=`#hwg{flex:1;min-width:0;display:none;flex-direction:column;overflow:hidden}
#hwpv{pointer-events:none;flex:1;min-height:0;overflow:hidden}#hwpv .rkh,#hwpv .rkb>:nth-child(n+4){display:none}#hwpv .rkb{padding:3px}#hwpv .lcd{font-size:11px;padding:3px;margin:0 0 3px}#hwpv canvas{height:calc(28vh - 122px)!important;min-height:70px;margin:0}#hwpv .chips{margin:3px 0 0}#hwpv .chips *{padding:2px 0;min-height:0;height:24px}#hwpv .rk{margin:0;border:0}
#hwc{display:flex;gap:4px;overflow:hidden;padding:4px;flex:none}#hwc span{white-space:nowrap;padding:5px 7px;border:1px solid var(--lt,#cfe6ff)}#hwc .cur{background:var(--lt,#cfe6ff);color:var(--lcd,#062a5e)}#hwc .ed{background:#ffd34d;color:#000}
#hwsp{width:100%;height:100%}`;
document.head.append(css);
const root=document.createElement("div");root.id="hw";root.innerHTML='<div id="hwlcd"><div id="hwl"></div><div id="hwr"></div><div id="hwg"></div><div id="hwst"></div></div><div id="hwk"><i></i></div>';
document.body.append(root);
css.textContent+=`#hwpv.gq{display:flex;gap:2px;padding:6px 4px 2px}.gb{flex:1;display:flex;flex-direction:column;align-items:center;min-width:0}
.gb i{flex:1;width:2px;position:relative;margin:4px 0;background:var(--lt,#cfe6ff);opacity:.9}.gb s{position:absolute;left:-7px;width:16px;height:7px;margin-bottom:-3px;background:var(--lt,#cfe6ff)}
.gb small{font-size:8px}.gb.cur{background:#ffffff2a}.gb.ed{background:#ffd34d55}.gb.ed s{background:#ffd34d}`;
css.textContent+=`#hw.hz #hwlcd{flex-direction:column;position:relative;background:radial-gradient(circle,#ffffff14 1px,transparent 1.5px) 0 0/14px 14px,linear-gradient(160deg,var(--lcd,#062a5e),#000)}
#hw.hz #hwl{width:auto;flex:none;display:flex;position:relative;border:0;border-bottom:1px solid var(--lt,#cfe6ff);padding:4px 40%}
#hw.hz #hwl .it{flex:none;flex-direction:column;align-items:center;gap:0;width:66px;padding:2px;background:none;color:var(--lt,#cfe6ff);font-size:11px}
#hw.hz #hwl .it::before{content:attr(data-i);font-size:22px;line-height:28px}
#hw.hz #hwl .cur,#hw.hz #hwl .on{opacity:1;font-weight:bold;text-shadow:0 0 8px var(--lt,#cfe6ff)}
#hw.hz #hwr,#hw.hz #hwg{min-height:0;padding:4px 8%}#hw.hz #hwg{padding:0}
#hw.hz #hwr .it{border-radius:14px;padding:3px 12px}
#hw.hz #hwl .cur::before,#hw.hz #hwl .on::before{transform:scale(1.25);transition:transform .15s}
#hwlcd{position:relative}#hwlcd>div{position:relative;z-index:1}
#hw.anim #hwlcd::before{content:"";position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;opacity:.22;
background:radial-gradient(circle at 30% 40%,var(--lt,#cfe6ff) 0 2px,transparent 7px) 0 0/97px 89px,radial-gradient(circle at 70% 60%,var(--lt,#cfe6ff) 0 1px,transparent 5px) 0 0/61px 71px;animation:hwfloat 24s linear infinite}
@keyframes hwfloat{from{background-position:0 0,0 0}to{background-position:97px -534px,-61px -426px}}`;
let side=0,m=0,stack=[],editing=false,armed=null;
/* warna latar: [nama, latar, panel, garis, layar LCD, teks LCD, badan mode knob] */
const THEMES=[["Bawaan"],["Hitam","#000000","#121212","#2a2a2a","#000000","#e8e8e8","#0a0a0a"],
 ["Biru","#08162e","#102341","#27436e","#062a5e","#cfe6ff","#0d1b33"],["Hijau","#07180f","#0f2a1b","#24523a","#0b2a17","#9dffb0","#0c1f14"],
 ["Merah","#1c0809","#2e1012","#5a2528","#3a0a0d","#ffd0cc","#220b0d"],["Ungu","#140a22","#231238","#46286b","#25104a","#e5d4ff","#180d2a"],
 ["Amber","#171003","#281c06","#5a420f","#2b1c00","#ffc14d","#1d1404"]];
let theme="Bawaan";try{theme=localStorage.getItem("dlms_bg")||theme}catch(e){}
function setTheme(name){
 const c=THEMES.find(x=>x[0]==name)||THEMES[0],h=document.documentElement.style,base=c[0]=="Bawaan";theme=c[0];
 const set=(k,v)=>v?h.setProperty(k,v):h.removeProperty(k);
 set("--bg",c[1]);set("--pn",c[2]);set("--gr",c[1]);set("--bd",c[3]);set("--grid",c[3]);set("--tx",base?"":"#eef0f4");set("--mu",base?"":"#a4adbd");
 set("--lcd",c[4]);set("--lt",c[5]);set("--case",c[6]);
 try{localStorage.setItem("dlms_bg",theme)}catch(e){}
 readC();render();if(window.PB)PB.enter();
}
const colors=()=>[act((anim=="1"?"[x] ":"[ ] ")+"Animasi",()=>setAnim(anim=="1"?"":"1"))].concat([["","Model: Klasik"],["hz","Model: Horizontal"]].map(([v,l])=>act((model==v?"(•) ":"( ) ")+l,()=>setModel(v))).concat(THEMES.map(c=>act((c[0]==theme?"(•) ":"( ) ")+c[0],()=>setTheme(c[0])))));
/* model menu: Klasik (kiri-kanan) atau Horizontal (kategori di atas, isi di bawah) */
let model="";try{model=localStorage.getItem("dlms_model")||""}catch(e){}
const ICON=["⌂","⇄","▦","★","◐","⏻"];
function setModel(v){model=v;root.classList.toggle("hz",v=="hz");try{localStorage.setItem("dlms_model",v)}catch(e){}}
/* animasi: geser saat ganti menu, partikel cahaya melayang di latar */
let anim="1",prevM=null;try{anim=localStorage.getItem("dlms_anim")??"1"}catch(e){}
function setAnim(v){anim=v;root.classList.toggle("anim",v=="1");try{localStorage.setItem("dlms_anim",v)}catch(e){}}
function slide(l,r){
 const d=prevM==null?0:m-prevM;prevM=m;
 if(!d||anim!="1"||!l.animate)return;
 const o={duration:150,easing:"ease-out"},hz=model=="hz";
 [...l.children].forEach(e=>e.animate([{transform:hz?`translateX(${d*66}px)`:`translateY(${d*8}px)`},{transform:"none"}],{...o,composite:"add"}));
 r.animate([{opacity:0,transform:hz?`translateX(${d*30}px)`:`translateY(${d*14}px)`},{opacity:1,transform:"none"}],o);
}
const MENU=["HOME","ROUTE","MODUL","PRESET","WARNA","KELUAR"];
const go=fn=>{stack.push({fn,i:0});editing=false};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const STEPS={f:{n:"Frekuensi",u:"Hz",o:[1,10,100,1000],d:10},g:{n:"Gain",u:"dB",o:[.1,.5,1,3],d:.5},t:{n:"Delay",u:"ms",o:[.05,.1,1,10],d:.1},q:{n:"Q",u:"",o:[.1,.5,1],d:.1}};
let ST={};try{ST=JSON.parse(localStorage.getItem("dlms_step"))||{}}catch(e){}
let sc="xo";
const stepOf=(k,s)=>STEPS[k].o.includes(ST[s+k])?ST[s+k]:STEPS[k].d;
function cat(l,d){
 if(/delay/i.test(l))return"t";
 if(/(^| )Q$/.test(l))return"q";
 if(d.u=="db")return"g";
 if(d.u=="hz"||/hz|freq/i.test(l))return d.max>100?"f":undefined;
 if(d.u=="db"||/gain|limiter|threshold|makeup|\bdB\b/i.test(l))return"g";
}
function withSteps(items,s){
 const cats=[...new Set(items.map(x=>x.cat).filter(Boolean))];
 const r=[...cats.map(k=>({t:"STEP "+STEPS[k].n,v:()=>stepOf(k,s)+" "+STEPS[k].u,turn:n=>{
  const o=STEPS[k].o;ST[s+k]=o[clamp(o.indexOf(stepOf(k,s))+Math.sign(n),0,o.length-1)];
  try{localStorage.setItem("dlms_step",JSON.stringify(ST))}catch(e){}}})),...items];
 r.peq=items.peq;r.geq=items.geq;return r;
}
function num(label,get,set,d){const lg=d.log&&d.max>100,s=sc,c=cat(label,d);return{cat:c,t:label,hint:()=>c?"STEP "+stepOf(c,s)+" "+STEPS[c].u:"",v:()=>{const v=get();return lg?Math.round(v)+" Hz":String(+v.toFixed(2))},turn:n=>{
 let v=get();
 if(c){set(clamp(+(v+Math.sign(n)*stepOf(c,s)).toFixed(3),d.min,d.max));return}
 if(lg){const x=Math.round(v*Math.pow(1.03,n));v=x==v?v+Math.sign(n):x}else v=+(v+n*d.step).toFixed(3);set(clamp(v,d.min,d.max))}}}
const act=(t,press,v)=>({t,press,v:v&&(()=>v)});
const apply=()=>act("► TERAPKAN",()=>A.doApply());
const nodes=()=>A.G.nodes.filter(n=>!A.SCH[n.type].io);
const nname=n=>A.title(n)+" #"+A.num(n);

function params(n){return()=>{
 if(!A.G.nodes.includes(n))return[act("Modul sudah dihapus",()=>{})];
 sc=n.id;if(/^peq/.test(n.type))return withSteps(peqItems(n),n.id);
 const items=A.SCH[n.type].p.map(d=>num(d.l.replace(/ (\d=|0=).*/,""),()=>n.p[d.k],v=>{n.p[d.k]=v;A.changed(false)},d));
 if(/^geq/.test(n.type)){items.forEach(x=>x.t=x.t.replace(/^GEQ | Hz dB$/g,""));items.geq=n}
 items.push(num("Nomor #",()=>A.num(n),v=>A.setLabel(n,n.name,v),{min:1,max:999,step:1}));
 if(/^peq/.test(n.type))items.push(act("Muat preset PEQ",()=>go(()=>list("peqpresets",d=>{Object.assign(n.p,A.cleanPeq(d));A.changed(false)}))),
  act("Simpan preset PEQ",()=>save("peqpresets",Object.assign({},n.p))));
 items.push(apply(),act(armed==n?"Tekan lagi: HAPUS":"Hapus modul",()=>{if(armed!=n){armed=n;return}armed=null;A.del(n);stack.pop()}));
 return withSteps(items,n.id);
}}
function peqItems(n){
 const b=()=>A.band(n),d=k=>A.SCH.peq.p.find(x=>x.k==k+b()),p=(l,k,o)=>num(l,()=>n.p[k+b()],v=>{n.p[k+b()]=v;A.changed(false)},o||d(k));
 /* titik grafik diatur dengan knob: pilih ATUR, putar, tekan lagi untuk selesai */
 const items=[num("BAND",b,v=>A.band(n,Math.round(v)),{min:1,max:6,step:1}),p("ATUR FREQ","f"),p("ATUR GAIN","g"),p("ATUR Q","q"),p("TIPE","t",{min:0,max:2,step:1}),
  act("RESET",()=>{n.p["g"+b()]=0;n.p["q"+b()]=1;A.changed(false)}),
  act("MUAT",()=>go(()=>list("peqpresets",x=>{Object.assign(n.p,A.cleanPeq(x));A.changed(false)}))),
  act("SIMPAN",()=>save("peqpresets",Object.assign({},n.p))),apply(),
  num("NO #",()=>A.num(n),v=>A.setLabel(n,n.name,v),{min:1,max:999,step:1}),
  act(armed==n?"YAKIN?":"HAPUS",()=>{if(armed!=n){armed=n;return}armed=null;A.del(n);stack.pop()})];
 items.peq=n;return items;
}
/* spektrum: data dari Visualizer Android, tidak disimulasikan */
let spT=null;
function spStop(){clearInterval(spT);spT=null;if(hasA&&Android.spectrumStop)Android.spectrumStop()}
function spDraw(){
 const c=q("hwsp");if(!c||document.hidden)return;
 const r=c.getBoundingClientRect(),g=c.getContext("2d");c.width=r.width;c.height=r.height;g.font="12px monospace";g.fillStyle=getComputedStyle(root).getPropertyValue("--lt").trim()||"#cfe6ff";
 const s=hasA&&Android.spectrum?Android.spectrum():"err";
 if(s=="perm"){g.fillText("Izinkan akses mikrofon/audio",8,20);return}
 const v=s.split(",").map(Number);
 if(s=="err"||v.length<2){g.fillText("Spektrum tidak tersedia",8,20);return}
 const w=c.width/v.length;v.forEach((x,i)=>{const h=Math.min(1,x)*(c.height-18);g.fillRect(i*w+1,c.height-14-h,w-2,h)});
 [["40",0],["250",.3],["1k",.52],["4k",.74],["16k",.93]].forEach(([t,x])=>g.fillText(t,x*c.width,c.height-2));
}
/* MODUL: efek dikumpulkan dalam submenu EFEK */
const adder=fx=>()=>Object.keys(A.SCH).filter(k=>!A.SCH[k].io&&A.isFx(k)==fx).map(k=>act(A.SCH[k].t,()=>{A.addNode(k);stack.pop()}));
const owned=fx=>nodes().filter(n=>A.isFx(n.type)==fx).map(n=>act(nname(n),()=>go(params(n))));
const efek=()=>[act("+ Tambah efek",()=>go(adder(true))),...owned(true),apply()];
const modul=()=>[act("+ Tambah modul",()=>go(adder(false))),act("EFEK ▸",()=>go(efek)),...owned(false),apply()];
function route(){
 const out=[apply()];
 A.G.nodes.forEach(a=>A.SCH[a.type].outs.forEach(p=>{
  const label=nname(a)+(A.SCH[a.type].outs.length>1?":"+p:"");
  out.push(act(label,()=>go(()=>{const r=[act("Dari "+label,()=>{})];
   A.G.nodes.filter(b=>b!==a).forEach(b=>A.SCH[b.type].ins.forEach(i=>{
    const on=A.G.edges.some(e=>e.f[0]==a.id&&e.f[1]==p&&e.t[0]==b.id&&e.t[1]==i);
    r.push(act((on?"[x] ":"[ ] ")+nname(b)+(A.SCH[b.type].ins.length>1?":"+i:""),()=>A.toggle(a.id,p,b.id,i)))}));
   r.push(apply());return r})))}));
 return out;
}
const read=key=>{try{const s=hasA?Android.loadStore(key):localStorage.getItem("dlms_"+key);return s?JSON.parse(s):{}}catch(e){return null}};
function save(key,data){
 const all=read(key);if(!all){A.say("Data preset tidak terbaca");return}
 let i=1;while(Object.prototype.hasOwnProperty.call(all,"Knob "+i))i++;
 all["Knob "+i]=data;const s=JSON.stringify(all);
 if(hasA)Android.saveStore(key,s);else localStorage.setItem("dlms_"+key,s);
 A.say("Tersimpan: Knob "+i);
}
function list(key,load){
 const all=read(key)||{},r=Object.keys(all).sort().map(n=>act(n,()=>{load(all[n]);stack.pop();A.say("Dimuat: "+n)}));
 return r.length?r:[act("Belum ada preset",()=>{})];
}
const preset=()=>[
 act("Muat patchbay",()=>go(()=>list("pbpresets",d=>A.loadGraph(d)))),
 act("Simpan patchbay",()=>save("pbpresets",A.G)),apply()];
const PAGES=[()=>[],route,modul,preset,colors,()=>[act("► Kembali ke tampilan biasa",()=>show_(false))]];

function items(){
 const top=stack[stack.length-1],list=(top?top.fn:PAGES[m])();
 if(!side)return list;
 const r=[act("◄ KEMBALI",()=>{stack.pop();if(!stack.length)side=0}),...list];r.peq=list.peq;r.geq=list.geq;return r;
}
function draw(){
 const l=q("hwl"),r=q("hwr");l.innerHTML=r.innerHTML="";
 const row=(box,text,val,cls)=>{const d=document.createElement("div"),a=document.createElement("span");d.className="it "+cls;a.textContent=text;d.append(a);
  if(val!=null){const b=document.createElement("b");b.textContent=val;d.append(b)}box.append(d);if(cls=="cur"||cls=="ed")d.scrollIntoView({block:"nearest"})};
 const G_=q("hwg"),list0=items(),home=m==0&&!side,peq=side&&list0.peq,gq=side&&list0.geq,gfx=peq||gq;
 l.style.display=gfx?"none":"";r.style.display=gfx||home?"none":"";G_.style.display=gfx||home?"flex":"none";
 if(home){if(!q("hwsp")){G_.innerHTML='<canvas id="hwsp"></canvas>';spT=setInterval(spDraw,100)}}else{if(spT)spStop();G_.innerHTML=""}
 MENU.forEach((t,i)=>row(l,t,null,i==m?(side?"on":"cur"):"dim"));
 [...l.children].forEach((e,i)=>e.dataset.i=ICON[i]);
 if(model=="hz")l.scrollLeft=l.children[m].offsetLeft-l.clientWidth/2+l.children[m].offsetWidth/2;
 slide(l,r);
 const tp=stack[stack.length-1],ci=side&&tp?list0[tp.i]:null;
 q("hwst").textContent=editing&&ci&&ci.hint&&ci.hint()||q("st").textContent;
 const list=list0,top=stack[stack.length-1],cur=side&&top?top.i=clamp(top.i,0,list.length-1):-1;
 if(gfx){
  const pv=document.createElement("div"),c=document.createElement("div");pv.id="hwpv";c.id="hwc";if(peq)pv.append(A.peqUI(list.peq));else{
   const sel=list[cur];
   A.SCH.geq.p.forEach(d=>{const v=gq.p[d.k]||0,f=d.l.replace(/^GEQ | Hz dB$/g,""),on=sel.t==f,b=document.createElement("div");
    b.className="gb"+(on?(editing?" ed":" cur"):"");b.innerHTML='<i><s></s></i><small></small>';
    b.querySelector("s").style.bottom=(v-d.min)/(d.max-d.min)*100+"%";b.querySelector("small").textContent=f>=1000?f/1000+"k":f;pv.append(b)});
   pv.className="gq";
  }
  list.forEach((it,i)=>{const s=document.createElement("span");s.textContent=it.t+(it.v&&i==cur&&(editing||gq)?" "+it.v():"");if(i==cur)s.className=editing?"ed":"cur";c.append(s)});
  G_.append(pv,c);c.scrollLeft=c.children[cur].offsetLeft-c.offsetLeft-60;return}
 list.forEach((it,i)=>row(r,it.t,it.v?it.v():null,i==cur?(editing?"ed":"cur"):""));
}
function turn(n){
 if(!side)m=clamp(m+Math.sign(n),0,MENU.length-1);
 else{const top=stack[stack.length-1];if(editing)items()[top.i].turn(n);else{top.i+=Math.sign(n);armed=null}}
 draw();
}
function press(){
 if(!side){if(m==MENU.length-1){show_(false);return}if(m==0)return;side=1;stack=[{fn:PAGES[m],i:1}]}
 else{const it=items()[stack[stack.length-1].i];if(it.turn)editing=!editing;else it.press()}
 draw();
}
/* putar = geser melingkar; ketuk tanpa memutar = tekan */
const k=q("hwk");let last=null,acc=0,moved=0,rot=0,t=0;
const ang=e=>{const b=k.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)*180/Math.PI};
k.onpointerdown=e=>{k.setPointerCapture(e.pointerId);last=ang(e);acc=moved=0};
k.onpointermove=e=>{if(last==null)return;let d=ang(e)-last;d=((d%360)+540)%360-180;last+=d;acc+=d;moved+=Math.abs(d);rot+=d;k.style.transform=`rotate(${rot}deg)`;
 while(Math.abs(acc)>=18){const s=Math.sign(acc);acc-=18*s;const now=Date.now(),fast=now-t<60;t=now;if(navigator.vibrate)navigator.vibrate(5);turn(editing&&fast?s*4:s)}};
k.onpointerup=()=>{if(last!=null&&moved<8)press();last=null};k.onpointercancel=()=>{last=null};
function show_(on){if(!on&&spT){spStop();q("hwg").innerHTML=""}root.style.display=on?"flex":"none";try{localStorage.setItem("dlms_knob",on?"1":"")}catch(e){}
 if(on){side=0;stack=[];editing=false;draw()}}
new MutationObserver(()=>{if(editing)return;q("hwst").textContent=q("st").textContent}).observe(q("st"),{childList:true,characterData:true,subtree:true});
const b=document.createElement("button");b.textContent="Mode Knob";b.onclick=()=>{q("dr").classList.remove("open");show_(true)};
document.querySelector(".drp").append(b);
const sw=document.createElement("select");sw.style.cssText="width:100%;margin-top:6px";
THEMES.forEach(c=>{const o=document.createElement("option");o.value=c[0];o.textContent="Latar: "+c[0];sw.append(o)});
sw.onchange=()=>setTheme(sw.value);document.querySelector(".drp").append(sw);
setAnim(anim);setModel(model);css.textContent+=`#hwlcd{position:relative;padding-bottom:19px}
#hwlcd>#hwst{position:absolute;left:0;right:0;bottom:0;z-index:2;height:19px;min-height:0;margin:0;font-size:12px;line-height:19px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;background:#000a}
#hwk{margin-top:auto}#hwpv canvas{height:calc(28vh - 141px)!important;min-height:60px}`;
setTheme(theme);sw.value=theme;
q("hb").addEventListener("click",()=>sw.value=theme);
window.HW={turn,press};
try{if(localStorage.getItem("dlms_knob"))show_(true)}catch(e){}
})();
