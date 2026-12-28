/* Mode Knob: seluruh menu dikendalikan satu encoder */
(function(){
const A=window.PBapi,q=id=>document.getElementById(id),hasA=!!window.Android;
const css=document.createElement("style");css.textContent=`
#hw{position:fixed;inset:0;z-index:99;background:#1b1d21;display:none;flex-direction:column;padding:10px;gap:8px;box-sizing:border-box;touch-action:none;user-select:none;font:14px monospace}
#hwlcd{flex:1;min-height:0;display:flex;background:#062a5e;color:#cfe6ff;border:6px solid #000;border-radius:8px;overflow:hidden}
#hwl,#hwr{overflow:hidden;padding:4px}#hwl{width:31%;border-right:2px solid #cfe6ff}#hwr{flex:1}
#hw .it{display:flex;justify-content:space-between;gap:6px;padding:4px;white-space:nowrap}
#hw .cur{background:#cfe6ff;color:#062a5e}#hw .dim{opacity:.45}#hw .ed b{background:#ffd34d;color:#000;padding:0 3px}
#hwst{color:#ffd34d;text-align:center;min-height:18px}
#hwk{width:min(52vw,30vh);aspect-ratio:1;margin:0 auto 12px;border-radius:50%;background:radial-gradient(circle,#555 0 55%,#222 57%,#777 68%,#111);position:relative}
#hwk i{position:absolute;left:47%;top:9%;width:6%;height:17%;border-radius:4px;background:#fff}`;
document.head.append(css);
const root=document.createElement("div");root.id="hw";root.innerHTML='<div id="hwlcd"><div id="hwl"></div><div id="hwr"></div></div><div id="hwst"></div><div id="hwk"><i></i></div>';
document.body.append(root);
let side=0,m=0,stack=[],editing=false,armed=null;
const MENU=["XOVER","ROUTE","MODUL","PRESET","KELUAR"];
const go=fn=>{stack.push({fn,i:0});editing=false};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function num(label,get,set,d){return{t:label,v:()=>{const v=get();return d.log?Math.round(v)+" Hz":String(+v.toFixed(2))},turn:n=>{
 let v=get();if(d.log){const x=Math.round(v*Math.pow(1.03,n));v=x==v?v+Math.sign(n):x}else v=+(v+n*d.step).toFixed(3);set(clamp(v,d.min,d.max))}}}
const act=(t,press,v)=>({t,press,v:v&&(()=>v)});
const apply=()=>act("► TERAPKAN",()=>A.doApply());
const nodes=()=>A.G.nodes.filter(n=>!A.SCH[n.type].io);
const nname=n=>A.title(n)+" #"+A.num(n);

function xover(){
 let ok=true;try{ok=JSON.parse(Android.getState()).params.some(p=>p.k=="xbyp")}catch(e){}
 if(!ok)return[act("► Aktifkan crossover",()=>q("xo-tpl").click())];
 let head="";try{head=Android.readAsset("Liveprog/dlms_pro.eel")}catch(e){}
 const items=[],re=/^\/\/(\w+):[^<\n]*<([-\d.]+),([-\d.]+),([-\d.]+)>(.*)$/gm;let x;
 while((x=re.exec(head))){const[,k,min,max,step,l]=x;if(!(k in P))continue;
  items.push(num(l.split(/ \d| dB per/)[0].replace("MidHigh","Hi").replace("polaritas","pol.").replace(" freq Hz"," freq").replace(" gain dB"," gain").slice(0,18),()=>P[k],v=>{P[k]=v;flush();render()},{min:+min,max:+max,step:+step,log:/^(fc|shpf|hlpf|[sh]\df)$/.test(k)}))}
 return items;
}
function params(n){return()=>{
 if(!A.G.nodes.includes(n))return[act("Modul sudah dihapus",()=>{})];
 const items=A.SCH[n.type].p.map(d=>num(d.l.replace(/ (\d=|0=).*/,""),()=>n.p[d.k],v=>{n.p[d.k]=v;A.changed(false)},d));
 items.push(num("Nomor #",()=>A.num(n),v=>A.setLabel(n,n.name,v),{min:1,max:999,step:1}));
 if(n.type=="peq")items.push(act("Muat preset PEQ",()=>go(()=>list("peqpresets",d=>{Object.assign(n.p,A.cleanPeq(d));A.changed(false)}))),
  act("Simpan preset PEQ",()=>save("peqpresets",Object.assign({},n.p))));
 items.push(apply(),act(armed==n?"Tekan lagi: HAPUS":"Hapus modul",()=>{if(armed!=n){armed=n;return}armed=null;A.del(n);stack.pop()}));
 return items;
}}
const modul=()=>[act("+ Tambah modul",()=>go(()=>Object.keys(A.SCH).filter(k=>!A.SCH[k].io).map(k=>act(A.SCH[k].t,()=>{A.addNode(k);stack.pop()})))),
 ...nodes().map(n=>act(nname(n),()=>go(params(n)))),apply()];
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
 act("Muat crossover",()=>go(()=>Object.keys({...PR,...USER}).map(n=>act(n,()=>{P={...DEFS,...(PR[n]||USER[n])};flush();render();stack.pop();A.say("Dimuat: "+n)})))),
 act("Simpan crossover",()=>{let i=1;while(USER["Knob "+i]||PR["Knob "+i])i++;USER["Knob "+i]={...P};sv();fillPs();A.say("Tersimpan: Knob "+i)}),
 act("Muat patchbay",()=>go(()=>list("pbpresets",d=>A.loadGraph(d)))),
 act("Simpan patchbay",()=>save("pbpresets",A.G)),apply()];
const PAGES=[xover,route,modul,preset,()=>[act("► Kembali ke tampilan biasa",()=>show_(false))]];

function items(){
 const top=stack[stack.length-1],list=(top?top.fn:PAGES[m])();
 return side?[act("◄ KEMBALI",()=>{stack.pop();if(!stack.length)side=0}),...list]:list;
}
function draw(){
 const l=q("hwl"),r=q("hwr");l.innerHTML=r.innerHTML="";
 const row=(box,text,val,cls)=>{const d=document.createElement("div"),a=document.createElement("span");d.className="it "+cls;a.textContent=text;d.append(a);
  if(val!=null){const b=document.createElement("b");b.textContent=val;d.append(b)}box.append(d);if(cls.includes("cur"))d.scrollIntoView({block:"nearest"})};
 MENU.forEach((t,i)=>row(l,t,null,i==m?(side?"":"cur"):"dim"));
 const list=items(),top=stack[stack.length-1],cur=side&&top?top.i=clamp(top.i,0,list.length-1):-1;
 list.forEach((it,i)=>row(r,it.t,it.v?it.v():null,i==cur?(editing?"ed":"cur"):""));
}
function turn(n){
 if(!side)m=clamp(m+Math.sign(n),0,MENU.length-1);
 else{const top=stack[stack.length-1];if(editing)items()[top.i].turn(n);else{top.i+=Math.sign(n);armed=null}}
 draw();
}
function press(){
 if(!side){if(m==4){show_(false);return}side=1;stack=[{fn:PAGES[m],i:1}]}
 else{const it=items()[stack[stack.length-1].i];if(it.turn)editing=!editing;else it.press()}
 draw();
}
/* putar = geser melingkar; ketuk tanpa memutar = tekan */
const k=q("hwk");let last=null,acc=0,moved=0,rot=0,t=0;
const ang=e=>{const b=k.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)*180/Math.PI};
k.onpointerdown=e=>{k.setPointerCapture(e.pointerId);last=ang(e);acc=moved=0};
k.onpointermove=e=>{if(last==null)return;let d=ang(e)-last;d=((d+540)%360)-180;last+=d;acc+=d;moved+=Math.abs(d);rot+=d;k.style.transform=`rotate(${rot}deg)`;
 while(Math.abs(acc)>=18){const s=Math.sign(acc);acc-=18*s;const now=Date.now(),fast=now-t<60;t=now;if(navigator.vibrate)navigator.vibrate(5);turn(editing&&fast?s*4:s)}};
k.onpointerup=()=>{if(last!=null&&moved<8)press();last=null};k.onpointercancel=()=>{last=null};
function show_(on){root.style.display=on?"flex":"none";try{localStorage.setItem("dlms_knob",on?"1":"")}catch(e){}
 if(on){side=0;stack=[];editing=false;draw()}}
new MutationObserver(()=>{q("hwst").textContent=q("st").textContent}).observe(q("st"),{childList:true,characterData:true,subtree:true});
const b=document.createElement("button");b.textContent="Mode Knob";b.onclick=()=>{q("dr").classList.remove("open");show_(true)};
document.querySelector(".drp").append(b);
window.HW={turn,press};
try{if(localStorage.getItem("dlms_knob"))show_(true)}catch(e){}
})();
