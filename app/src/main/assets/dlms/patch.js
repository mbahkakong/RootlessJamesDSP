/* Patchbay + Mixer + Aksesoris: graf modul -> skrip Liveprog */
(function(){
"use strict";
const NS="http://www.w3.org/2000/svg",W=140;
const sv=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
const F6=[60,150,400,1000,3000,10000];
const peqP=()=>{const a=[];for(let i=1;i<=6;i++)a.push({k:"f"+i,l:"Band "+i+" freq Hz",d:F6[i-1],min:20,max:20000,step:1,log:1,u:"hz"},{k:"g"+i,l:"Band "+i+" gain dB",d:0,min:-15,max:15,step:.5,u:"db"},{k:"q"+i,l:"Band "+i+" Q",d:1,min:.3,max:16,step:.1,log:1});return a};
const mixP=()=>{const a=[];for(let i=1;i<=4;i++)a.push({k:"g"+i,l:"Kanal "+i+" gain dB",d:0,min:-40,max:12,step:.5,u:"db"},{k:"m"+i,l:"Kanal "+i+" mute",d:0,min:0,max:1,step:1,u:"tg"});return a};
const SCH={
 in_l:{t:"Input L",ins:[],outs:["out"],io:1,p:[]},
 in_r:{t:"Input R",ins:[],outs:["out"],io:1,p:[]},
 in_m:{t:"Input Mono",ins:[],outs:["out"],io:1,p:[]},
 out_l:{t:"Output L",ins:["in"],outs:[],io:1,p:[]},
 out_r:{t:"Output R",ins:["in"],outs:[],io:1,p:[]},
 mixer:{t:"Mixer",ins:["1","2","3","4"],outs:["out"],cat:"mix",p:mixP()},
 xover:{t:"Crossover",ins:["in"],outs:["low","high"],cat:"acc",p:[
  {k:"f",l:"Frekuensi Hz",d:100,min:40,max:16000,step:1,log:1,u:"hz"},{k:"s",l:"Slope 1=12 2=24 3=48 dB",d:2,min:1,max:3,step:1}]},
 filt:{t:"Filter",ins:["in"],outs:["out"],cat:"acc",p:[
  {k:"hf",l:"HPF freq Hz",d:20,min:20,max:2000,step:1,log:1,u:"hz"},{k:"hs",l:"HPF slope 0=off 1=12 2=24 3=48",d:0,min:0,max:3,step:1},
  {k:"lf",l:"LPF freq Hz",d:20000,min:500,max:20000,step:1,log:1,u:"hz"},{k:"ls",l:"LPF slope 0=off 1=12 2=24 3=48",d:0,min:0,max:3,step:1}]},
 peq:{t:"PEQ",ins:["in"],outs:["out"],cat:"acc",p:peqP()},
 gain:{t:"Gain",ins:["in"],outs:["out"],cat:"acc",p:[
  {k:"g",l:"Gain dB",d:0,min:-40,max:12,step:.5,u:"db"},{k:"p",l:"Polaritas balik",d:0,min:0,max:1,step:1,u:"tg"},{k:"m",l:"Mute",d:0,min:0,max:1,step:1,u:"tg"}]},
 delay:{t:"Delay",ins:["in"],outs:["out"],cat:"acc",p:[{k:"ms",l:"Delay ms",d:0,min:0,max:20,step:.05}]},
 limiter:{t:"Limiter",ins:["in"],outs:["out"],cat:"acc",p:[{k:"t",l:"Threshold dB 0=off",d:0,min:-24,max:0,step:.5,u:"db"}]}
};
const ADD={mix:["mixer"],acc:["peq","filt","xover","gain","delay","limiter"],pb:["mixer","peq","filt","xover","gain","delay","limiter"]};
const r3=v=>+(+v).toFixed(3);

/* ---------- graf ---------- */
function defP(type){const o={};SCH[type].p.forEach(p=>o[p.k]=p.d);return o}
function mkG(){return{nodes:[],edges:[],nextId:11}}
function nd(G,id,type,x,y,p){G.nodes.push({id,type,x,y,p:Object.assign(defP(type),p||{})})}
function ed(G,f,fp,t,tp){G.edges.push({f:[f,fp],t:[t,tp]})}
function io(G){nd(G,1,"in_l",10,20);nd(G,2,"in_r",10,110);nd(G,3,"in_m",10,200);nd(G,4,"out_l",750,60);nd(G,5,"out_r",750,300)}
const TPL={
 "2-way: Sub (L) + Mid/High (R)":()=>{const G=mkG();io(G);
  nd(G,6,"xover",190,190,{f:100,s:2});nd(G,7,"filt",380,30,{hf:30,hs:2});nd(G,8,"limiter",570,50);
  nd(G,9,"peq",380,260);nd(G,10,"limiter",570,300);
  ed(G,3,"out",6,"in");ed(G,6,"low",7,"in");ed(G,7,"out",8,"in");ed(G,8,"out",4,"in");
  ed(G,6,"high",9,"in");ed(G,9,"out",10,"in");ed(G,10,"out",5,"in");return G},
 "Stereo langsung":()=>{const G=mkG();io(G);ed(G,1,"out",4,"in");ed(G,2,"out",5,"in");return G},
 "Stereo + PEQ tiap sisi":()=>{const G=mkG();io(G);G.nextId=8;nd(G,6,"peq",300,20);nd(G,7,"peq",300,260);
  ed(G,1,"out",6,"in");ed(G,6,"out",4,"in");ed(G,2,"out",7,"in");ed(G,7,"out",5,"in");return G}
};
function topo(G){
 const ind={},adj={};G.nodes.forEach(n=>{ind[n.id]=0;adj[n.id]=[]});
 G.edges.forEach(e=>{adj[e.f[0]].push(e.t[0]);ind[e.t[0]]++});
 const q=G.nodes.filter(n=>!ind[n.id]).map(n=>n.id),o=[];
 while(q.length){const x=q.shift();o.push(x);adj[x].forEach(y=>{if(--ind[y]==0)q.push(y)})}
 return o.length==G.nodes.length?o:null;
}

/* ---------- generator skrip EEL ---------- */
function gen(G){
 const ord=topo(G);if(!ord)return{err:"Ada kabel melingkar (loop). Hapus salah satunya."};
 const by={};G.nodes.forEach(n=>by[n.id]=n);
 const H=[],I=[],NI=[],R=[];let mem=0;
 const al=n=>{const b=mem;mem+=n;return b};
 const S=(id,p)=>"s"+id+"_"+p;
 const inx=(n,port)=>{const a=G.edges.filter(e=>e.t[0]==n.id&&e.t[1]==port).map(e=>S(e.f[0],e.f[1]));return a.length?a.join("+"):"0"};
 const Q=(v)=>`(${v}<1.5 ? 0.5 : (${v}<2.5 ? 0.70710678 : 0.5412))`,Qb=(v)=>`(${v}<1.5 ? 0.5 : (${v}<2.5 ? 0.70710678 : 1.3065))`;
 G.nodes.forEach(n=>SCH[n.type].p.forEach(p=>{const v=r3(n.p[p.k]!=null?n.p[p.k]:p.d);
  H.push(`//n${n.id}_${p.k}:${v}<${p.min},${p.max},${p.step}>${SCH[n.type].t} ${n.id} ${p.l}`);I.push(`n${n.id}_${p.k} = ${v};`)}));
 ord.forEach(id=>{const n=by[id],v=k=>`n${id}_${k}`;
  switch(n.type){
  case"in_l":R.push(`${S(id,"out")} = inL;`);break;
  case"in_r":R.push(`${S(id,"out")} = inR;`);break;
  case"in_m":R.push(`${S(id,"out")} = (inL+inR)*0.5;`);break;
  case"out_l":R.push(`spl0 = ${inx(n,"in")};`);break;
  case"out_r":R.push(`spl1 = ${inx(n,"in")};`);break;
  case"mixer":for(let i=1;i<=4;i++)NI.push(`${v("k"+i)} = (${v("m"+i)}>0.5 ? 0 : 1) * 10^(${v("g"+i)}/20);`);
   R.push(`${S(id,"out")} = `+[1,2,3,4].map(i=>`(${inx(n,""+i)})*${v("k"+i)}`).join(" + ")+";");break;
  case"peq":{const b=al(54);for(let i=1;i<=6;i++)NI.push(`setpk(${b+9*(i-1)}, ${v("f"+i)}, ${v("g"+i)}, ${v("q"+i)});`);
   R.push(`${v("v")} = ${inx(n,"in")};`);for(let i=0;i<6;i++)R.push(`${v("v")} = bq(${b+9*i}, ${v("v")});`);
   R.push(`${S(id,"out")} = ${v("v")};`);break}
  case"filt":{const b=al(72);
   NI.push(`${v("ha")} = ${Q(v("hs"))}; ${v("hb")} = ${Qb(v("hs"))}; ${v("la")} = ${Q(v("ls"))}; ${v("lb")} = ${Qb(v("ls"))};`);
   [0,1,2,3].forEach(i=>{NI.push(`sethp(${b+9*i}, ${v("hf")}, ${i%2?v("hb"):v("ha")}); setlp(${b+36+9*i}, ${v("lf")}, ${i%2?v("lb"):v("la")});`)});
   R.push(`${v("v")} = ${inx(n,"in")};`);
   [["hs",0],["ls",36]].forEach(([s,o])=>{R.push(`${v(s)}>0.5 ? (${v("v")} = bq(${b+o}, ${v("v")}));`,`${v(s)}>1.5 ? (${v("v")} = bq(${b+o+9}, ${v("v")}));`,`${v(s)}>2.5 ? (${v("v")} = bq(${b+o+18}, ${v("v")}); ${v("v")} = bq(${b+o+27}, ${v("v")}));`)});
   R.push(`${S(id,"out")} = ${v("v")};`);break}
  case"xover":{const b=al(72);
   NI.push(`${v("qa")} = ${Q(v("s"))}; ${v("qb")} = ${Qb(v("s"))};`);
   [0,1,2,3].forEach(i=>{NI.push(`setlp(${b+9*i}, ${v("f")}, ${i%2?v("qb"):v("qa")}); sethp(${b+36+9*i}, ${v("f")}, ${i%2?v("qb"):v("qa")});`)});
   R.push(`${v("v")} = ${inx(n,"in")};`,`${S(id,"low")} = bq(${b}, ${v("v")});`,`${S(id,"high")} = bq(${b+36}, ${v("v")});`);
   [[ "low",0],["high",36]].forEach(([s,o])=>{R.push(`${v("s")}>1.5 ? (${S(id,s)} = bq(${b+o+9}, ${S(id,s)}));`,`${v("s")}>2.5 ? (${S(id,s)} = bq(${b+o+18}, ${S(id,s)}); ${S(id,s)} = bq(${b+o+27}, ${S(id,s)}));`)});break}
  case"gain":NI.push(`${v("gg")} = 10^(${v("g")}/20) * (${v("p")}>0.5 ? -1 : 1) * (${v("m")}>0.5 ? 0 : 1);`);
   R.push(`${S(id,"out")} = (${inx(n,"in")}) * ${v("gg")};`);break;
  case"delay":{const b=al(2048);NI.push(`${v("d")} = min(floor(${v("ms")}*0.001*srate+0.5), 2040); ${v("buf")} = ${b};`);
   R.push(`${v("buf")}[wp] = ${inx(n,"in")};`,`${v("rp")} = wp-${v("d")}; ${v("rp")}<0 ? (${v("rp")} += 2048);`,`${S(id,"out")} = ${v("buf")}[${v("rp")}];`);break}
  case"limiter":NI.push(`${v("en")} = ${v("t")}<-0.01; ${v("th")} = 10^(${v("t")}/20); ${v("e")} = 1;`);
   R.push(`${v("v")} = ${inx(n,"in")};`,`${v("en")} ? (${v("a")} = abs(${v("v")}); ${v("a")} = ${v("a")}>${v("th")} ? ${v("th")}/${v("a")} : 1; ${v("a")}<${v("e")} ? (${v("e")} = ${v("a")}) : (${v("e")} = ${v("e")}+(${v("a")}-${v("e")})*rel); ${v("v")} *= ${v("e")});`,`${S(id,"out")} = ${v("v")};`);break;
  }});
 const text=`desc: DLMS Patchbay
//tags: dlms patchbay
//graph:${JSON.stringify(G)}
${H.join("\n")}

@init
${I.join("\n")}

function bq(b,x)
 local(y)
 (
  y=b[0]*x+b[1]*b[5]+b[2]*b[6]-b[3]*b[7]-b[4]*b[8];
  b[6]=b[5]; b[5]=x; b[8]=b[7]; b[7]=y;
  y;
 );
function setlp(b,f,q)
 local(w,c,s,al,a0)
 (
  w=2*$pi*f/srate; c=cos(w); s=sin(w); al=s/(2*q); a0=1+al;
  b[0]=(1-c)*0.5/a0; b[1]=(1-c)/a0; b[2]=b[0]; b[3]=-2*c/a0; b[4]=(1-al)/a0;
 );
function sethp(b,f,q)
 local(w,c,s,al,a0)
 (
  w=2*$pi*f/srate; c=cos(w); s=sin(w); al=s/(2*q); a0=1+al;
  b[0]=(1+c)*0.5/a0; b[1]=-(1+c)/a0; b[2]=b[0]; b[3]=-2*c/a0; b[4]=(1-al)/a0;
 );
function setpk(b,f,g,q)
 local(w,c,s,al,a0,A)
 (
  A=10^(g/40); w=2*$pi*f/srate; c=cos(w); s=sin(w); al=s/(2*q); a0=1+al/A;
  b[0]=(1+al*A)/a0; b[1]=-2*c/a0; b[2]=(1-al*A)/a0; b[3]=b[1]; b[4]=(1-al/A)/a0;
 );

rel = 1-exp(-1/(0.1*srate));
wp = 0;
${NI.join("\n")}

@sample
inL = spl0; inR = spl1;
${R.join("\n")}
wp += 1; wp >= 2048 ? (wp = 0);
`;
 return{text,warn:G.edges.some(e=>e.t[0]==4)&&G.edges.some(e=>e.t[0]==5)?"":"Ada output yang belum tersambung (akan senyap)."};
}
window.PBgen=gen;window.PBtpl=TPL;

/* ---------- UI ---------- */
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const hasA=typeof Android!=="undefined";
let G=null,applied=false,dirty=false,sel=null,pend=null,drag=null,tmr=null,pg="pb";
const say=t=>{const s=$("st");if(s)s.textContent=t};
const store=()=>{try{if(hasA)Android.saveStore("graph",JSON.stringify(G))}catch(e){}};
function loadG(){
 try{if(hasA){const m=Android.readScript().match(/^\/\/graph:(.*)$/m);if(m){G=JSON.parse(m[1]);applied=true;return}}}catch(e){}
 try{if(hasA){const s=Android.loadStore("graph");if(s){G=JSON.parse(s);return}}}catch(e){}
 G=TPL["2-way: Sub (L) + Mid/High (R)"]();
}
function doApply(){
 const r=gen(G);if(r.err){say(r.err);return false}
 let ok=true;if(hasA){try{ok=Android.writeScript(r.text)}catch(e){ok=false}}
 if(ok){applied=true;dirty=false;say("Patch diterapkan ✓"+(r.warn?" · "+r.warn:""))}else say("Gagal menulis skrip");
 refreshBtns();return ok;
}
function refreshBtns(){document.querySelectorAll(".apply").forEach(b=>{b.className="apply"+(dirty||!applied?" on":"");b.textContent=dirty||!applied?"Terapkan perubahan":"Sudah diterapkan"})}
function changed(struct){
 store();
 if(struct||!applied||dirty){dirty=true;say("Belum diterapkan");refreshBtns();return}
 say("Menerapkan…");clearTimeout(tmr);tmr=setTimeout(doApply,600);
}
function addNode(type){
 const id=G.nextId++,c=G.nodes.length;
 nd(G,id,type,190+(c%3)*180,20+Math.floor(c/3)%4*130);
 sel={t:"n",id};changed(true);renderAll();
}
function delSel(){
 if(!sel)return;
 if(sel.t=="e")G.edges.splice(sel.i,1);
 else{const n=G.nodes.find(x=>x.id==sel.id);if(!n||SCH[n.type].io){say("Node input/output tidak bisa dihapus");return}
  G.nodes=G.nodes.filter(x=>x.id!=sel.id);G.edges=G.edges.filter(e=>e.f[0]!=sel.id&&e.t[0]!=sel.id)}
 sel=null;changed(true);renderAll();
}
const fmtv=(pr,v)=>pr.u=="hz"?(v>=1000?(v/1000).toFixed(2)+" kHz":v.toFixed(v<100?1:0)+" Hz"):pr.u=="db"?(v>0?"+":"")+v.toFixed(1)+" dB":String(v);
function ctl(par,n,pr){
 const r=el("div","row"),l=el("label","",pr.l);let v=n.p[pr.k];
 if(pr.u=="tg"){const b=el("button","tg"+(v>.5?" on":""),v>.5?"ON":"OFF");
  b.onclick=()=>{n.p[pr.k]=n.p[pr.k]>.5?0:1;b.className="tg"+(n.p[pr.k]>.5?" on":"");b.textContent=n.p[pr.k]>.5?"ON":"OFF";changed(false)};r.append(l,b);par.append(r);return}
 const s=el("input"),o=el("output");s.type="range";
 if(pr.log){s.min=0;s.max=1000;s.step=1}else{s.min=pr.min;s.max=pr.max;s.step=pr.step}
 const tp=x=>pr.log?Math.round(1000*Math.log(x/pr.min)/Math.log(pr.max/pr.min)):x,fp=x=>pr.log?pr.min*Math.pow(pr.max/pr.min,x/1000):+x;
 s.value=tp(v);o.textContent=fmtv(pr,v);
 s.oninput=()=>{let x=fp(s.value);x=r3(clamp(Math.round(x/pr.step)*pr.step,pr.min,pr.max));n.p[pr.k]=x;o.textContent=fmtv(pr,x)};
 s.onchange=()=>changed(false);r.append(l,s,o);par.append(r);
}
function panel(par,n,withDel){
 const b=el("div","pn"),h=el("h2","",SCH[n.type].t+" #"+n.id);b.append(h);
 SCH[n.type].p.forEach(pr=>ctl(b,n,pr));
 if(withDel&&!SCH[n.type].io){const d=el("button","","Hapus modul");d.onclick=()=>{sel={t:"n",id:n.id};delSel()};b.append(d)}
 par.append(b);
}
function lists(){
 [["mix","mx"],["acc","ac"]].forEach(([cat,pre])=>{
  const box=$(pre+"-list");if(!box)return;box.innerHTML="";
  const ns=G.nodes.filter(n=>SCH[n.type].cat==cat);
  if(!ns.length)box.append(el("div","pn","<p class='hint'>Belum ada modul. Tambahkan dari tombol di atas, lalu sambungkan kabelnya di Patchbay.</p>"));
  ns.forEach(n=>panel(box,n,true));
 });
}
function addBar(id,cat){
 const b=$(id);if(!b)return;b.innerHTML="";
 ADD[cat].forEach(t=>{const x=el("button","","+ "+SCH[t].t);x.onclick=()=>addNode(t);b.append(x)});
}

/* ---------- kanvas patchbay ---------- */
const svgEl=()=>$("pb-svg"),nh=n=>34+Math.max(SCH[n.type].ins.length,SCH[n.type].outs.length,1)*24;
const pt=(n,side,i)=>({x:n.x+(side=="o"?W:0),y:n.y+44+i*24});
function wires(){
 const g=$("pb-w");g.innerHTML="";
 G.edges.forEach((e,i)=>{
  const a=G.nodes.find(x=>x.id==e.f[0]),b=G.nodes.find(x=>x.id==e.t[0]);if(!a||!b)return;
  const p1=pt(a,"o",SCH[a.type].outs.indexOf(e.f[1])),p2=pt(b,"i",SCH[b.type].ins.indexOf(e.t[1]));
  const d=`M${p1.x} ${p1.y} C${p1.x+70} ${p1.y},${p2.x-70} ${p2.y},${p2.x} ${p2.y}`;
  const on=sel&&sel.t=="e"&&sel.i==i;
  sv("path",{d,class:"wire"+(on?" sel":"")},g);
  const h=sv("path",{d,class:"whit"},g);h.onclick=()=>{sel={t:"e",i};say("Kabel dipilih · tekan Hapus");wires();insp()};
 });
}
function nodes(){
 const g=$("pb-n");g.innerHTML="";
 G.nodes.forEach(n=>{
  const s=SCH[n.type],h=nh(n),on=sel&&sel.t=="n"&&sel.id==n.id;
  const ge=sv("g",{transform:`translate(${n.x},${n.y})`,class:"nd"},g);
  sv("rect",{width:W,height:h,rx:8,class:"b"+(on?" sel":"")},ge);
  const tt=sv("rect",{width:W,height:26,rx:8,class:"tt"+(s.io?" io":"")},ge);
  const tx=sv("text",{x:8,y:17,class:"tx"},ge);tx.textContent=s.t+" #"+n.id;
  tt.onpointerdown=e=>{e.preventDefault();const r=svgEl().getBoundingClientRect();drag={n,ge,dx:e.clientX-r.left-n.x,dy:e.clientY-r.top-n.y};svgEl().setPointerCapture(e.pointerId);sel={t:"n",id:n.id};insp()};
  tx.style.pointerEvents="none";
  s.ins.forEach((p,i)=>{const y=44+i*24,c=sv("circle",{cx:0,cy:y,r:7,class:"pt"},ge);
   sv("text",{x:10,y:y+4,class:"pl"},ge).textContent=p=="in"?"":"in "+p;
   const hit=sv("circle",{cx:0,cy:y,r:14,class:"ph"},ge);hit.onclick=ev=>{ev.stopPropagation();connect(n,p)}});
  s.outs.forEach((p,i)=>{const y=44+i*24,pend_=pend&&pend.id==n.id&&pend.port==p;sv("circle",{cx:W,cy:y,r:7,class:"pt o"+(pend_?" pend":"")},ge);
   const l=sv("text",{x:W-10,y:y+4,class:"pl",'text-anchor':"end"},ge);l.textContent=p=="out"?"":p;
   const hit=sv("circle",{cx:W,cy:y,r:14,class:"ph"},ge);hit.onclick=ev=>{ev.stopPropagation();pend=(pend&&pend.id==n.id&&pend.port==p)?null:{id:n.id,port:p};say(pend?"Pilih port masuk tujuan":"Dibatalkan");nodes()}});
  ge.onclick=()=>{sel={t:"n",id:n.id};nodes();insp()};
 });
}
function connect(n,port){
 if(!pend){say("Pilih dulu port keluar (kanan) sebuah modul");return}
 if(pend.id==n.id){say("Tidak bisa menyambung ke modul yang sama");return}
 if(G.edges.some(e=>e.f[0]==pend.id&&e.f[1]==pend.port&&e.t[0]==n.id&&e.t[1]==port)){pend=null;nodes();return}
 G.edges.push({f:[pend.id,pend.port],t:[n.id,port]});
 if(!topo(G)){G.edges.pop();say("Ditolak: kabel itu membuat loop");pend=null;nodes();return}
 pend=null;changed(true);renderAll();
}
function insp(){
 const b=$("pb-insp");b.innerHTML="";
 if(sel&&sel.t=="n"){const n=G.nodes.find(x=>x.id==sel.id);if(n&&SCH[n.type].p.length)panel(b,n,false)}
}
function renderAll(){const w=svgEl();if(!w)return;
 if(!w.firstChild){sv("g",{id:"pb-w"},w);sv("g",{id:"pb-n"},w)}
 wires();nodes();insp();lists();refreshBtns()}
function svgInit(){
 const w=svgEl();
 w.onpointermove=e=>{if(!drag)return;const r=w.getBoundingClientRect();
  drag.n.x=clamp(Math.round(e.clientX-r.left-drag.dx),0,900-W);drag.n.y=clamp(Math.round(e.clientY-r.top-drag.dy),0,560-nh(drag.n));
  drag.ge.setAttribute("transform",`translate(${drag.n.x},${drag.n.y})`);wires()};
 w.onpointerup=w.onpointercancel=()=>{if(drag){drag=null;store();nodes()}};
 w.onclick=e=>{if(e.target===w){sel=null;pend=null;nodes();wires();insp()}};
}

/* ---------- inisialisasi ---------- */
function init(){
 loadG();
 const s=$("pb-tpl");Object.keys(TPL).forEach(k=>{const o=el("option","",k);o.value=k;s.append(o)});
 $("pb-load").onclick=()=>{G=TPL[s.value]();applied=false;dirty=true;sel=null;pend=null;store();renderAll();say("Template dimuat · tekan Terapkan")};
 $("pb-del").onclick=delSel;
 $("pb-src").onclick=()=>{const p=$("pb-pre"),r=gen(G);p.textContent=r.err||r.text;p.hidden=!p.hidden};
 document.querySelectorAll(".apply").forEach(b=>b.onclick=doApply);
 addBar("pb-pal","pb");addBar("mx-add","mix");addBar("ac-add","acc");
 svgInit();renderAll();
}
window.PB={enter:p=>{pg=p;if(G)renderAll()}};
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
