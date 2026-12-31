/* Patchbay + Mixer + Aksesoris: graf modul -> skrip Liveprog */
(function(){
"use strict";
const NS="http://www.w3.org/2000/svg",W=140;
const sv=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
const F6=[60,150,400,1000,3000,10000];
const peqP=()=>{const a=[];for(let i=1;i<=6;i++)a.push({k:"f"+i,l:"Band "+i+" freq Hz",d:F6[i-1],min:20,max:20000,step:1,log:1,u:"hz"},{k:"g"+i,l:"Band "+i+" gain dB",d:0,min:-15,max:15,step:.5,u:"db"},{k:"q"+i,l:"Band "+i+" Q",d:1,min:.3,max:16,step:.1,log:1},{k:"t"+i,l:"Band "+i+" tipe 0=bell 1=lowshelf 2=highshelf",d:0,min:0,max:2,step:1});return a};
const GQ=[25,40,63,100,160,250,400,630,1000,1600,2500,4000,6300,10000,16000];
const matP=()=>{const a=[];for(let i=1;i<=4;i++)for(let o=1;o<=2;o++)a.push({k:"g"+i+o,l:"Masuk "+i+" ke keluar "+o+" dB",d:i==o?0:-60,min:-60,max:12,step:.5,u:"db"});return a};
const mixP=()=>{const a=[];for(let i=1;i<=4;i++)a.push({k:"g"+i,l:"Kanal "+i+" gain dB",d:0,min:-40,max:12,step:.5,u:"db"},{k:"m"+i,l:"Kanal "+i+" mute",d:0,min:0,max:1,step:1,u:"tg"});return a};
const SCH={
 in_l:{t:"Input L",ins:[],outs:["out"],io:1,p:[]},
 in_r:{t:"Input R",ins:[],outs:["out"],io:1,p:[]},
 in_m:{t:"Input Mono",ins:[],outs:["out"],io:1,p:[]},
 out_l:{t:"Output L",ins:["in"],outs:[],io:1,p:[]},
 out_r:{t:"Output R",ins:["in"],outs:[],io:1,p:[]},
 mixer:{t:"Mixer",ins:["1","2","3","4"],outs:["out"],cat:"mix",p:mixP()},
 xover:{t:"Crossover",ins:["in"],outs:["low","high"],cat:"acc",p:[
  {k:"f",l:"Frekuensi Hz",d:100,min:20,max:20000,step:1,log:1,u:"hz"},{k:"s",l:"Slope 1=12 2=24 3=48 dB",d:2,min:1,max:3,step:1}]},
 filt:{t:"Filter",ins:["in"],outs:["out"],cat:"acc",p:[
  {k:"hf",l:"HPF freq Hz",d:20,min:20,max:20000,step:1,log:1,u:"hz"},{k:"hs",l:"HPF slope 0=off 1=12 2=24 3=48",d:0,min:0,max:3,step:1},
  {k:"lf",l:"LPF freq Hz",d:20000,min:20,max:20000,step:1,log:1,u:"hz"},{k:"ls",l:"LPF slope 0=off 1=12 2=24 3=48",d:0,min:0,max:3,step:1}]},
 peq:{t:"PEQ",ins:["in"],outs:["out"],cat:"acc",p:peqP()},
 gain:{t:"Gain",ins:["in"],outs:["out"],cat:"acc",p:[
  {k:"g",l:"Gain dB",d:0,min:-40,max:12,step:.5,u:"db"},{k:"p",l:"Polaritas balik",d:0,min:0,max:1,step:1,u:"tg"},{k:"m",l:"Mute",d:0,min:0,max:1,step:1,u:"tg"}]},
 delay:{t:"Delay",ins:["in"],outs:["out"],cat:"acc",p:[{k:"ms",l:"Delay ms",d:0,min:0,max:100,step:.05}]},
 limiter:{t:"Limiter",ins:["in"],outs:["out"],cat:"acc",p:[{k:"t",l:"Threshold dB 0=off",d:0,min:-24,max:0,step:.5,u:"db"}]}
};
const mix4P=()=>{const a=[],nm=["CH1","CH2","CH3/4"];
 for(let s=1;s<=3;s++)a.push(
  {k:"t"+s,l:nm[s-1]+" trim dB",d:0,min:-20,max:20,step:.5,u:"db"},
  {k:"h"+s,l:nm[s-1]+" EQ high 12k dB",d:0,min:-15,max:15,step:.5,u:"db"},
  {k:"m"+s,l:nm[s-1]+" EQ mid 2.5k dB",d:0,min:-15,max:15,step:.5,u:"db"},
  {k:"l"+s,l:nm[s-1]+" EQ low 80 dB",d:0,min:-15,max:15,step:.5,u:"db"},
  {k:"p"+s,l:nm[s-1]+" pan",d:0,min:-1,max:1,step:.05},
  {k:"v"+s,l:nm[s-1]+" level dB",d:0,min:-60,max:10,step:.5,u:"db"},
  {k:"x"+s,l:nm[s-1]+" mute",d:0,min:0,max:1,step:1,u:"tg"});
 [63,160,400,1000,2500,6300,16000].forEach((f,i)=>a.push({k:"e"+(i+1),l:"GEQ "+f+" Hz dB",d:0,min:-12,max:12,step:.5,u:"db"}));
 a.push({k:"ml",l:"Main L dB",d:0,min:-60,max:10,step:.5,u:"db"},{k:"mr",l:"Main R dB",d:0,min:-60,max:10,step:.5,u:"db"});return a};
SCH.mix4={t:"Mixer 4CH",ins:["1","2","3","4"],outs:["L","R"],cat:"mix",p:mix4P()};
SCH.geq={t:"GEQ 15 band",ins:["in"],outs:["out"],cat:"acc",p:GQ.map((f,i)=>({k:"b"+(i+1),l:"GEQ "+f+" Hz dB",d:0,min:-12,max:12,step:.5,u:"db"}))};
SCH.comp={t:"Kompresor",ins:["in"],outs:["out"],cat:"acc",p:[
 {k:"th",l:"Threshold dB",d:0,min:-40,max:0,step:.5,u:"db"},{k:"ra",l:"Ratio 1=off 20=limiter",d:4,min:1,max:20,step:.5},
 {k:"at",l:"Attack ms",d:10,min:0.1,max:100,step:.1,log:1},{k:"re",l:"Release ms",d:200,min:10,max:2000,step:1,log:1},
 {k:"mk",l:"Makeup dB",d:0,min:0,max:24,step:.5,u:"db"},{k:"md",l:"Detektor 0=peak 1=RMS",d:0,min:0,max:1,step:1},
 {k:"rw",l:"RMS window ms",d:100,min:10,max:500,step:1,log:1}]};
SCH.apf={t:"All-pass",ins:["in"],outs:["out"],cat:"acc",p:[{k:"f",l:"Frekuensi Hz",d:100,min:20,max:2000,step:1,log:1,u:"hz"},{k:"q",l:"Q",d:0.7,min:.3,max:4,step:.1}]};
SCH.matrix={t:"Matrix 4x2",ins:["1","2","3","4"],outs:["1","2"],cat:"acc",p:matP()};
/* ---------- efek ---------- */
const P_=(k,s,d,min,max,step,u)=>({k,s,l:s+(u=="db"?" dB":u?" "+u:""),d,min,max,step,u});
const MX=d=>P_("mx","Mix",d,0,1,.05);
/* c: x=masukan, o=keluaran, p=parameter, z=state, al=alokasi memori */
const mod=(base,dep,fbk)=>c=>{const{x,o,p,z,al,R}=c,b=al(8192);
 R(`${z("b")}=${b}; ${z("i")}=${x}; ${z("ph")}+=${p("rt")}/srate; ${z("ph")}>=1?(${z("ph")}-=1);`,
 `${z("d")}=min((${base}+${p("dp")}*${dep}*(1+sin(2*$pi*${z("ph")})))*0.001*srate,8000); ${z("r")}=${z("w")}-${z("d")}; ${z("r")}<0?(${z("r")}+=8192);`,
 `${z("a")}=floor(${z("r")}); ${z("f")}=${z("r")}-${z("a")}; ${z("n")}=${z("a")}+1; ${z("n")}>=8192?(${z("n")}=0);`,
 `${z("y")}=${z("b")}[${z("a")}]*(1-${z("f")})+${z("b")}[${z("n")}]*${z("f")};`,
 `${z("b")}[${z("w")}]=${z("i")}${fbk?`+${z("y")}*${p("fb")}`:""}; ${z("w")}+=1; ${z("w")}>=8192?(${z("w")}=0);`,
 `${o}=${z("i")}*(1-${p("mx")})+${z("y")}*${p("mx")};`)};
const echoFx=c=>{const{x,o,p,z,al,R}=c,b=al(96000);
 R(`${z("b")}=${b}; ${z("i")}=${x}; ${z("d")}=max(1,min(floor(${p("tm")}*0.001*srate),95999));`,
 `${z("r")}=${z("w")}-${z("d")}; ${z("r")}<0?(${z("r")}+=96000); ${z("y")}=${z("b")}[${z("r")}];`,
 `${z("lp")}+=(${z("y")}-${z("lp")})*(1-${p("dm")}); ${z("b")}[${z("w")}]=${z("i")}+${z("lp")}*${p("fb")}; ${z("w")}+=1; ${z("w")}>=96000?(${z("w")}=0);`,
 `${o}=${z("i")}+${z("y")}*${p("mx")};`)};
const reverbFx=c=>{const{x,o,p,z,al,R}=c,L=[1557,1617,1491,1422,225,556];
 R(`${z("i")}=${x}; ${z("s")}=0;`);
 L.forEach((n,i)=>{const b=al(n),q=z("q"+i),y=z("y"+i);R(`${z("b"+i)}=${b}; ${y}=${z("b"+i)}[${q}];`);
  if(i<4)R(`${z("lp"+i)}+=(${y}-${z("lp"+i)})*(1-${p("dm")}); ${z("b"+i)}[${q}]=${z("i")}+${z("lp"+i)}*${p("sz")}; ${z("s")}+=${y}*0.25;`);
  else R(`${z("b"+i)}[${q}]=${z("s")}+${y}*0.5; ${z("s")}=${y}-${z("s")}*0.5;`);
  R(`${q}+=1; ${q}>=${n}?(${q}=0);`)});
 R(`${o}=${z("i")}*(1-${p("mx")})+${z("s")}*${p("mx")};`)};
const FXDEF={
 echo:["Echo",[P_("tm","Delay",300,20,1000,1,"ms"),P_("fb","Feedback",.35,0,.9,.05),P_("dm","Redam",.3,0,.9,.05),MX(.4)],echoFx],
 reverb:["Reverb",[P_("sz","Ukuran",.8,.5,.95,.01),P_("dm","Redam",.3,0,.9,.05),MX(.3)],reverbFx],
 chorus:["Chorus",[P_("rt","Rate",.8,.05,5,.05,"Hz"),P_("dp","Depth",.5,0,1,.05),MX(.5)],mod(12,4,0)],
 flanger:["Flanger",[P_("rt","Rate",.3,.05,5,.05,"Hz"),P_("dp","Depth",.7,0,1,.05),P_("fb","Feedback",.5,0,.9,.05),MX(.5)],mod(.5,3,1)],
 vibrato:["Vibrato",[P_("rt","Rate",5,.5,12,.1,"Hz"),P_("dp","Depth",.3,0,1,.05),MX(1)],mod(1,2,0)],
 tremolo:["Tremolo",[P_("rt","Rate",5,.5,20,.1,"Hz"),P_("dp","Depth",.6,0,1,.05)],({x,o,p,z,R})=>
  R(`${z("ph")}+=${p("rt")}/srate; ${z("ph")}>=1?(${z("ph")}-=1); ${o}=(${x})*(1-${p("dp")}*0.5*(1+sin(2*$pi*${z("ph")})));`)],
 ring:["Ring Mod",[P_("fq","Freq",200,20,2000,1,"Hz"),MX(.5)],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("ph")}+=${p("fq")}/srate; ${z("ph")}>=1?(${z("ph")}-=1); ${o}=${z("i")}*(1-${p("mx")}+${p("mx")}*sin(2*$pi*${z("ph")}));`)],
 phaser:["Phaser",[P_("rt","Rate",.5,.05,5,.05,"Hz"),P_("dp","Depth",.8,0,1,.05),MX(.5)],({x,o,p,z,R})=>{
  R(`${z("i")}=${x}; ${z("ph")}+=${p("rt")}/srate; ${z("ph")}>=1?(${z("ph")}-=1); ${z("k")}=$pi*(300+1500*${p("dp")}*(1+sin(2*$pi*${z("ph")})))/srate; ${z("t")}=sin(${z("k")})/sin($pi/2-${z("k")}); ${z("a")}=(${z("t")}-1)/(${z("t")}+1); ${z("s")}=${z("i")};`);
  [0,1,2,3].forEach(i=>R(`${z("y")}=${z("a")}*${z("s")}+${z("m"+i)}; ${z("m"+i)}=${z("s")}-${z("a")}*${z("y")}; ${z("s")}=${z("y")};`));
  R(`${o}=${z("i")}*(1-${p("mx")})+${z("s")}*${p("mx")};`)}],
 wah:["Auto Wah",[P_("sn","Sensitivitas",4,1,10,.5),P_("q","Q",4,1,10,.5),MX(.8)],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("e")}+=(abs(${z("i")})-${z("e")})*0.002; ${z("f")}=2*sin($pi*min(300+${z("e")}*${p("sn")}*1500,4000)/srate);`,
  `${z("lo")}+=${z("f")}*${z("bp")}; ${z("bp")}+=${z("f")}*(${z("i")}-${z("lo")}-${z("bp")}/${p("q")}); ${o}=${z("i")}*(1-${p("mx")})+${z("bp")}*${p("mx")};`)],
 drive:["Overdrive",[P_("dr","Drive",5,1,30,.5),P_("lv","Level",-6,-24,6,.5,"db"),MX(1)],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("y")}=${z("i")}*${p("dr")}; ${z("y")}=${z("y")}/(1+abs(${z("y")})); ${o}=${z("i")}*(1-${p("mx")})+${z("y")}*10^(${p("lv")}/20)*${p("mx")};`)],
 fuzz:["Fuzz",[P_("dr","Drive",15,1,50,1),P_("cl","Clip",.4,.05,1,.05)],({x,o,p,z,R})=>
  R(`${o}=max(-${p("cl")},min(${p("cl")},(${x})*${p("dr")}));`)],
 crush:["Bitcrusher",[P_("bt","Bit",8,2,16,1),P_("dv","Downsample",4,1,32,1),MX(1)],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("c")}+=1; ${z("c")}>=${p("dv")}?(${z("c")}=0; ${z("s")}=2^(${p("bt")}-1); ${z("h")}=floor(${z("i")}*${z("s")}+0.5)/${z("s")}); ${o}=${z("i")}*(1-${p("mx")})+${z("h")}*${p("mx")};`)],
 bass:["Bass Enhancer",[P_("fq","Freq",100,40,250,5,"Hz"),P_("am","Amount",.5,0,2,.05)],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("k")}=1-exp(-2*$pi*${p("fq")}/srate); ${z("a")}+=(${z("i")}-${z("a")})*${z("k")}; ${z("b")}+=(${z("a")}-${z("b")})*${z("k")}; ${z("y")}=${z("b")}*4; ${o}=${z("i")}+${z("y")}/(1+abs(${z("y")}))*${p("am")};`)],
 exciter:["Exciter",[P_("fq","Freq",3000,1000,10000,100,"Hz"),P_("am","Amount",.3,0,1,.05)],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("a")}+=(${z("i")}-${z("a")})*(1-exp(-2*$pi*${p("fq")}/srate)); ${z("y")}=(${z("i")}-${z("a")})*6; ${o}=${z("i")}+${z("y")}/(1+abs(${z("y")}))*${p("am")};`)],
 gate:["Noise Gate",[P_("th","Threshold",-50,-80,-10,1,"db"),P_("re","Release",150,10,1000,10,"ms")],({x,o,p,z,R})=>
  R(`${z("i")}=${x}; ${z("e")}=max(abs(${z("i")}),${z("e")}*exp(-1/(0.02*srate))); ${z("t")}=${z("e")}>10^(${p("th")}/20);`,
  `${z("g")}+=(${z("t")}-${z("g")})*(${z("t")}?0.02:1-exp(-1/(${p("re")}*0.001*srate))); ${o}=${z("i")}*${z("g")};`)]
};
Object.entries(FXDEF).forEach(([k,[t,p]])=>SCH[k]={t,ins:["in"],outs:["out"],cat:"acc",p});
SCH.peqst={...SCH.peq,t:"PEQ Stereo",ins:["L","R"],outs:["L","R"]};
SCH.geqst={...SCH.geq,t:"GEQ Stereo",ins:["L","R"],outs:["L","R"]};
const ADD={mix:["mix4","mixer"],acc:["peq","geq","filt","xover","gain","delay","comp","limiter","apf","matrix"],pb:["mix4","mixer","peq","geq","filt","xover","gain","delay","comp","limiter","apf","matrix"]};
ADD.acc.unshift("peqst","geqst");if(ADD.pb!==ADD.acc)ADD.pb.unshift("peqst","geqst");ADD.acc.push(...Object.keys(FXDEF));if(ADD.pb!==ADD.acc)ADD.pb.push(...Object.keys(FXDEF));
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
 "Mixer 4CH: Input L/R ke strip 3/4":()=>{const G=mkG();io(G);G.nextId=7;nd(G,6,"mix4",230,20);
  ed(G,1,"out",6,"3");ed(G,2,"out",6,"4");ed(G,6,"L",4,"in");ed(G,6,"R",5,"in");return G},
 "2-way lengkap (PEQ, delay, polaritas, kompresor)":()=>{const G=mkG();io(G);G.nextId=17;
  nd(G,6,"peq",190,20);nd(G,7,"xover",370,20,{f:100,s:2});
  nd(G,8,"filt",550,20,{hf:30,hs:2});nd(G,9,"peq",730,20);nd(G,10,"delay",910,20);nd(G,11,"gain",1090,20);nd(G,12,"comp",1270,20,{th:-6,ra:20,at:1,re:100});
  nd(G,13,"peq",550,300);nd(G,14,"delay",730,300);nd(G,15,"gain",910,300);nd(G,16,"comp",1090,300,{th:-6,ra:20,at:1,re:100});
  G.nodes.find(n=>n.id==4).x=1450;G.nodes.find(n=>n.id==5).x=1270;G.nodes.find(n=>n.id==5).y=300;
  ed(G,3,"out",6,"in");ed(G,6,"out",7,"in");ed(G,7,"low",8,"in");ed(G,8,"out",9,"in");ed(G,9,"out",10,"in");ed(G,10,"out",11,"in");ed(G,11,"out",12,"in");ed(G,12,"out",4,"in");
  ed(G,7,"high",13,"in");ed(G,13,"out",14,"in");ed(G,14,"out",15,"in");ed(G,15,"out",16,"in");ed(G,16,"out",5,"in");return G},
 "Stereo langsung":()=>{const G=mkG();io(G);ed(G,1,"out",4,"in");ed(G,2,"out",5,"in");return G},
 "Stereo + GEQ & PEQ (1 blok)":()=>{const G=mkG();io(G);G.nextId=8;nd(G,6,"geqst",200,100);nd(G,7,"peqst",400,100);
  [["L",1,4],["R",2,5]].forEach(([c,i,o])=>{ed(G,i,"out",6,c);ed(G,6,c,7,c);ed(G,7,c,o,"in")});return G},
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
function mono(G){
 const BASE={peqst:"peq",geqst:"geq"},st=new Set(G.nodes.filter(n=>BASE[n.type]).map(n=>n.id));
 const nodes=G.nodes.flatMap(n=>st.has(n.id)?[{...n,type:BASE[n.type]},{...n,type:BASE[n.type],id:n.id+20000}]:[n]);
 const side=([id,p],plain)=>st.has(id)?[p=="R"?id+20000:id,plain]:[id,p];
 return{nodes,edges:G.edges.map(e=>({f:side(e.f,"out"),t:side(e.t,"in")})),nextId:G.nextId};
}
function gen(G0){
 const G=mono(G0);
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
  case"mix4":{const b=al(234),gb=[b+108,b+171],GF=[63,160,400,1000,2500,6300,16000];
   [[1,b],[2,b+27],[3,b+54],[3,b+81]].forEach(([s,x])=>NI.push(`setls(${x}, 80, ${v("l"+s)}); setpk(${x+9}, 2500, ${v("m"+s)}, 1); sethsf(${x+18}, 12000, ${v("h"+s)});`));
   for(let i=0;i<7;i++)NI.push(`setpk(${gb[0]+9*i}, ${GF[i]}, ${v("e"+(i+1))}, 1.4); setpk(${gb[1]+9*i}, ${GF[i]}, ${v("e"+(i+1))}, 1.4);`);
   for(let s=1;s<=3;s++)NI.push(`${v("k"+s)} = 10^(${v("t"+s)}/20) * (${v("x"+s)}>0.5 ? 0 : 1) * (${v("v"+s)}<-59.5 ? 0 : 10^(${v("v"+s)}/20));`);
   for(let s=1;s<=2;s++)NI.push(`${v("pa"+s)} = (${v("p"+s)}+1)*0.78539816; ${v("pl"+s)} = cos(${v("pa"+s)}); ${v("pr"+s)} = sin(${v("pa"+s)});`);
   NI.push(`${v("pl3")} = ${v("p3")}>0 ? 1-${v("p3")} : 1; ${v("pr3")} = ${v("p3")}<0 ? 1+${v("p3")} : 1;`);
   NI.push(`${v("mgl")} = ${v("ml")}<-59.5 ? 0 : 10^(${v("ml")}/20); ${v("mgr")} = ${v("mr")}<-59.5 ? 0 : 10^(${v("mr")}/20);`);
   const strip=(port,x)=>[`${v("a")} = ${inx(n,port)};`,`${v("a")} = bq(${x}, ${v("a")}); ${v("a")} = bq(${x+9}, ${v("a")}); ${v("a")} = bq(${x+18}, ${v("a")});`];
   R.push(...strip("1",b),`${v("a")} *= ${v("k1")}; ${v("aL")} = ${v("a")}*${v("pl1")}; ${v("aR")} = ${v("a")}*${v("pr1")};`);
   R.push(...strip("2",b+27),`${v("a")} *= ${v("k2")}; ${v("aL")} += ${v("a")}*${v("pl2")}; ${v("aR")} += ${v("a")}*${v("pr2")};`);
   R.push(...strip("3",b+54),`${v("a")} *= ${v("k3")}; ${v("aL")} += ${v("a")}*${v("pl3")};`);
   R.push(...strip("4",b+81),`${v("a")} *= ${v("k3")}; ${v("aR")} += ${v("a")}*${v("pr3")};`);
   for(let i=0;i<7;i++)R.push(`${v("aL")} = bq(${gb[0]+9*i}, ${v("aL")}); ${v("aR")} = bq(${gb[1]+9*i}, ${v("aR")});`);
   R.push(`${S(id,"L")} = ${v("aL")}*${v("mgl")};`,`${S(id,"R")} = ${v("aR")}*${v("mgr")};`);break}
  case"peq":{const b=al(54);for(let i=1;i<=6;i++){const x=b+9*(i-1),a=`${v("f"+i)}, ${v("g"+i)}`;NI.push(`${v("t"+i)}<0.5 ? setpk(${x}, ${v("f"+i)}, ${v("g"+i)}, ${v("q"+i)}) : (${v("t"+i)}<1.5 ? setls(${x}, ${a}) : sethsf(${x}, ${a}));`)}
   R.push(`${v("v")} = ${inx(n,"in")};`);for(let i=0;i<6;i++)R.push(`abs(${v("g"+(i+1))})>0.01 ? (${v("v")} = bq(${b+9*i}, ${v("v")}));`);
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
  case"delay":{const b=al(8192);NI.push(`${v("d")} = min(floor(${v("ms")}*0.001*srate+0.5), 8190); ${v("buf")} = ${b};`);
   R.push(`${v("buf")}[wp] = ${inx(n,"in")};`,`${v("rp")} = wp-${v("d")}; ${v("rp")}<0 ? (${v("rp")} += 8192);`,`${S(id,"out")} = ${v("buf")}[${v("rp")}];`);break}
  case"geq":{const b=al(135);GQ.forEach((f,i)=>NI.push(`setpk(${b+9*i}, ${f}, ${v("b"+(i+1))}, 2.1);`));
   R.push(`${v("v")} = ${inx(n,"in")};`);GQ.forEach((f,i)=>R.push(`abs(${v("b"+(i+1))})>0.01 ? (${v("v")} = bq(${b+9*i}, ${v("v")}));`));R.push(`${S(id,"out")} = ${v("v")};`);break}
  case"apf":{const b=al(9);NI.push(`setap(${b}, ${v("f")}, ${v("q")});`);R.push(`${S(id,"out")} = bq(${b}, ${inx(n,"in")});`);break}
  case"comp":
   NI.push(`${v("ka")} = 1-exp(-1/(${v("at")}*0.001*srate)); ${v("kr")} = 1-exp(-1/(${v("re")}*0.001*srate)); ${v("kw")} = 1-exp(-1/(${v("rw")}*0.001*srate)); ${v("sl")} = ${v("ra")}>=19.9 ? 1 : 1-1/${v("ra")}; ${v("ms")} = 0; ${v("gs")} = 0;`);
   R.push(`${v("v")} = ${inx(n,"in")};`,`${v("ms")} += (${v("v")}*${v("v")} - ${v("ms")}) * ${v("kw")};`,
    `${v("lv")} = ${v("md")}>0.5 ? sqrt(${v("ms")}) : abs(${v("v")});`,
    `${v("ov")} = 20*log10(max(${v("lv")}, 0.000001)) - ${v("th")};`,
    `${v("gr")} = ${v("ov")}>0 ? ${v("ov")}*${v("sl")} : 0;`,
    `${v("gs")} += (${v("gr")} - ${v("gs")}) * (${v("gr")}>${v("gs")} ? ${v("ka")} : ${v("kr")});`,
    `${S(id,"out")} = ${v("v")} * 10^((${v("mk")}-${v("gs")})/20);`);break;
  case"matrix":for(let i=1;i<=4;i++)for(let o=1;o<=2;o++)NI.push(`${v("k"+i+o)} = ${v("g"+i+o)}<-59.5 ? 0 : 10^(${v("g"+i+o)}/20);`);
   [1,2].forEach(o=>R.push(`${S(id,""+o)} = `+[1,2,3,4].map(i=>`(${inx(n,""+i)})*${v("k"+i+o)}`).join(" + ")+";"));break;
  case"limiter":NI.push(`${v("en")} = ${v("t")}<-0.01; ${v("th")} = 10^(${v("t")}/20); ${v("e")} = 1;`);
   R.push(`${v("v")} = ${inx(n,"in")};`,`${v("en")} ? (${v("a")} = abs(${v("v")}); ${v("a")} = ${v("a")}>${v("th")} ? ${v("th")}/${v("a")} : 1; ${v("a")}<${v("e")} ? (${v("e")} = ${v("a")}) : (${v("e")} = ${v("e")}+(${v("a")}-${v("e")})*rel); ${v("v")} *= ${v("e")});`,`${S(id,"out")} = ${v("v")};`);break;break;
  default:if(FXDEF[n.type])FXDEF[n.type][2]({x:inx(n,"in"),o:S(id,"out"),p:v,z:k=>v("z_"+k),al,R:(...a)=>R.push(...a)});
  }});
 const text=`desc: DLMS Patchbay
//tags: dlms patchbay
//graph:${JSON.stringify(G0)}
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
function setap(b,f,q)
 local(w,c,s,al,a0)
 (
  w=2*$pi*f/srate; c=cos(w); s=sin(w); al=s/(2*q); a0=1+al;
  b[0]=(1-al)/a0; b[1]=-2*c/a0; b[2]=(1+al)/a0; b[3]=-2*c/a0; b[4]=(1-al)/a0;
 );
function setls(b,f,g)
 local(A,w,c,s,sa,a0)
 (
  A=10^(g/40); w=2*$pi*f/srate; c=cos(w); s=sin(w); sa=2*sqrt(A)*s*0.70710678;
  a0=(A+1)+(A-1)*c+sa;
  b[0]=A*((A+1)-(A-1)*c+sa)/a0; b[1]=2*A*((A-1)-(A+1)*c)/a0; b[2]=A*((A+1)-(A-1)*c-sa)/a0;
  b[3]=-2*((A-1)+(A+1)*c)/a0; b[4]=((A+1)+(A-1)*c-sa)/a0;
 );
function sethsf(b,f,g)
 local(A,w,c,s,sa,a0)
 (
  A=10^(g/40); w=2*$pi*f/srate; c=cos(w); s=sin(w); sa=2*sqrt(A)*s*0.70710678;
  a0=(A+1)-(A-1)*c+sa;
  b[0]=A*((A+1)+(A-1)*c+sa)/a0; b[1]=-2*A*((A-1)+(A+1)*c)/a0; b[2]=A*((A+1)+(A-1)*c-sa)/a0;
  b[3]=2*((A-1)-(A+1)*c)/a0; b[4]=((A+1)-(A-1)*c-sa)/a0;
 );

rel = 1-exp(-1/(0.1*srate));
wp = 0;
${NI.join("\n")}

@sample
inL = spl0; inR = spl1;
${R.join("\n")}
wp += 1; wp >= 8192 ? (wp = 0);
`;
 return{text,warn:G.edges.some(e=>e.t[0]==4)&&G.edges.some(e=>e.t[0]==5)?"":"Ada output yang belum tersambung (akan senyap)."};
}
window.PBgen=gen;window.PBtpl=TPL;

/* ---------- UI ---------- */
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const clampv=(v,a,b)=>Math.min(b,Math.max(a,v));
const hasA=typeof Android!=="undefined";
let G=null,applied=false,dirty=false,sel=null,pend=null,drag=null,pan=null,tmr=null;
const bandSel={};
/* nama & nomor tampilan; id internal (dipakai kabel dan skrip) tidak diubah */
const title=n=>n.name||SCH[n.type].t,num=n=>n.num||n.id;
const cleanName=s=>String(s==null?"":s).replace(/[\u0000-\u001f\u2028\u2029]/g," ").trim().slice(0,20);
const numUsed=(v,me)=>G.nodes.find(x=>x!==me&&!SCH[x.type].io&&num(x)==v);
function setLabel(n,name,v){
 if(!Number.isInteger(v)||v<1||v>999){say("Nomor harus 1 sampai 999");return}
 const other=numUsed(v,n),old=num(n);
 if(other)other.num=old;
 n.num=v;
 const nm=cleanName(name);if(nm&&nm!=SCH[n.type].t)n.name=nm;else delete n.name;
 changed(false);renderAll();
 if(other)say(`Nomor ditukar dengan ${title(other)} (sekarang #${old})`+(dirty||!applied?" · belum diterapkan":""));
}
function labelEditor(n){
 const box=el("div","row lbl"),nm=el("input","nm"),no=el("input","nm no"),ok=el("button","","OK");
 nm.type="text";nm.maxLength=20;nm.value=n.name||"";nm.placeholder=SCH[n.type].t;
 no.type="number";no.min=1;no.max=999;no.inputMode="numeric";no.value=num(n);
 ok.onclick=()=>setLabel(n,nm.value,Number(no.value));
 box.style.display="none";box.append(nm,el("span","","#"),no,ok);return box;
}
function editBtn(box){const b=el("button","","Ubah");b.onclick=()=>{box.style.display=box.style.display=="none"?"flex":"none"};return b}
function rackHead(h,n,text){
 h.innerHTML='<span><span></span> <small></small></span><span class="hdr"><span class="led led-ap"></span><button class="x">Hapus</button></span>';
 h.querySelector("span>span").textContent=text;h.querySelector("small").textContent="#"+num(n);
 const ed=labelEditor(n),x=h.querySelector(".x");x.before(editBtn(ed));
 x.onclick=()=>{sel={t:"n",id:n.id};delSel()};return ed;
}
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
function refreshBtns(){
 document.querySelectorAll(".apply").forEach(b=>{const on=dirty||!applied;b.className="apply"+(on?" on":"");b.textContent=on?"Terapkan perubahan":"Sudah diterapkan"});
 document.querySelectorAll(".led-ap").forEach(l=>l.classList.toggle("lit",applied&&!dirty));
}
let lastAp=0;
function changed(struct){
 store();
 if(struct||!applied||dirty){dirty=true;say("Belum diterapkan");refreshBtns();return}
 clearTimeout(tmr);tmr=setTimeout(()=>{lastAp=Date.now();doApply()},Math.max(0,150-(Date.now()-lastAp)));
}
function dims(){let w=900,h=560;G.nodes.forEach(n=>{w=Math.max(w,n.x+W+30);h=Math.max(h,n.y+nh(n)+30)});return{w,h}}
function freeSpot(type){
 const h=34+Math.max(SCH[type].ins.length,SCH[type].outs.length,1)*24;
 for(let y=20;y<900;y+=60)for(let x=170;x<=700;x+=40){
  if(!G.nodes.some(n=>x<n.x+W+16&&x+W+16>n.x&&y<n.y+nh(n)+16&&y+h+16>n.y))return[x,y];
 }
 return[170,20+G.nodes.length*20];
}
function addNode(type){
 const id=G.nextId++,[x,y]=freeSpot(type);nd(G,id,type,x,y);
 const nw=G.nodes[G.nodes.length-1];if(numUsed(id,nw)){let v=1;while(numUsed(v,nw))v++;nw.num=v}
 sel={t:"n",id};changed(true);renderAll();say("Modul ditambahkan · geser ke posisi yang pas");
}
function autoLayout(){
 const ord=topo(G);if(!ord){say("Ada loop, tidak bisa dirapikan");return}
 const lvl={};ord.forEach(id=>{lvl[id]=0});
 G.edges.forEach(()=>{});ord.forEach(id=>{G.edges.filter(e=>e.t[0]==id).forEach(e=>{lvl[id]=Math.max(lvl[id],lvl[e.f[0]]+1)})});
 const mid=G.nodes.filter(n=>!SCH[n.type].io),maxL=Math.max(1,...mid.map(n=>lvl[n.id]));
 const col={};
 G.nodes.forEach(n=>{const s=SCH[n.type];let c=s.io?(s.ins.length?maxL+1:0):lvl[n.id];(col[c]=col[c]||[]).push(n)});
 Object.keys(col).forEach(c=>{let y=20;col[c].forEach(n=>{n.x=10+c*(W+40);n.y=y;y+=nh(n)+24})});
 store();renderAll();say("Dirapikan");
}
function delSel(){
 if(!sel)return;
 if(sel.t=="e")G.edges.splice(sel.i,1);
 else{const n=G.nodes.find(x=>x.id==sel.id);if(!n||SCH[n.type].io){say("Node input/output tidak bisa dihapus");return}
  G.nodes=G.nodes.filter(x=>x.id!=sel.id);G.edges=G.edges.filter(e=>e.f[0]!=sel.id&&e.t[0]!=sel.id)}
 sel=null;changed(true);renderAll();
}

/* ---------- format ---------- */
const hzf=v=>v>=1000?(v/1000).toFixed(v>=10000?1:2)+"k":Math.round(v)+"";
const dbf=v=>(v>0?"+":"")+v.toFixed(1);
const fmtv=(pr,v)=>pr.u=="hz"?(v>=1000?(v/1000).toFixed(2)+" kHz":v.toFixed(v<100?1:0)+" Hz"):pr.u=="db"?(v>0?"+":"")+v.toFixed(1)+" dB":String(v);

/* ---------- slider generik (dipakai Patchbay) ---------- */
function ctl(par,n,pr){
 const r=el("div","row"),l=el("label","",pr.l);let v=n.p[pr.k];
 if(pr.u=="tg"){const b=el("button","tg"+(v>.5?" on":""),v>.5?"ON":"OFF");
  b.onclick=()=>{n.p[pr.k]=n.p[pr.k]>.5?0:1;b.className="tg"+(n.p[pr.k]>.5?" on":"");b.textContent=n.p[pr.k]>.5?"ON":"OFF";changed(false)};r.append(l,b);par.append(r);return}
 const s=el("input"),o=el("output");s.type="range";
 if(pr.log){s.min=0;s.max=1000;s.step=1}else{s.min=pr.min;s.max=pr.max;s.step=pr.step}
 const tp=x=>pr.log?Math.round(1000*Math.log(x/pr.min)/Math.log(pr.max/pr.min)):x,fp=x=>pr.log?pr.min*Math.pow(pr.max/pr.min,x/1000):+x;
 s.value=tp(v);o.textContent=fmtv(pr,v);
 s.oninput=()=>{let x=fp(s.value);x=r3(clampv(Math.round(x/pr.step)*pr.step,pr.min,pr.max));n.p[pr.k]=x;o.textContent=fmtv(pr,x)};
 s.onchange=()=>changed(false);r.append(l,s,o);par.append(r);
}
function panel(par,n,withDel){
 const b=el("div","pn"),h=el("h2");h.textContent=title(n)+" #"+num(n);b.append(h);
 if(!SCH[n.type].io){const ed=labelEditor(n);h.append(" ",editBtn(ed));b.append(ed)}
 SCH[n.type].p.forEach(pr=>ctl(b,n,pr));
 if(withDel&&!SCH[n.type].io){const d=el("button","","Hapus modul");d.onclick=()=>{sel={t:"n",id:n.id};delSel()};b.append(d)}
 par.append(b);
}

/* ---------- komponen hardware: knob, fader, switch ---------- */
function typeIn(kv,o,get,setv){
 kv.onclick=()=>{
  const i=el("input","kin");i.type="number";i.step=o.step||"any";i.value=get();kv.textContent="";kv.append(i);i.focus();i.select();
  const done=()=>{const x=parseFloat(i.value);if(!isNaN(x))setv(x);else upd()},upd=()=>{kv.textContent=o.fmt?o.fmt(get()):get()};
  i.onblur=done;i.onkeydown=e=>{if(e.key=="Enter")i.blur()};
 };
}
function knob(par,o){
 const w=el("div","kb"+(o.big?" big":"")),sz=o.big?58:44;let ticks="";
 for(let i=0;i<=10;i++){const a=(-135+i*27)*Math.PI/180;ticks+=`<line x1="${(30+26*Math.sin(a)).toFixed(1)}" y1="${(30-26*Math.cos(a)).toFixed(1)}" x2="${(30+29*Math.sin(a)).toFixed(1)}" y2="${(30-29*Math.cos(a)).toFixed(1)}"/>`}
 w.innerHTML=`<div class="kl">${o.label}</div><svg viewBox="0 0 60 60" width="${sz}" height="${sz}" style="touch-action:none"><g stroke="#8b93a1" stroke-width="1.3">${ticks}</g><circle cx="30" cy="30" r="21" fill="#0c0d0f" stroke="${o.ring||"#7d8591"}" stroke-width="3.5"/><circle cx="30" cy="30" r="15.5" fill="#e8e9eb" stroke="#9aa0a8"/><g class="kr"><line x1="30" y1="30" x2="30" y2="17" stroke="#1b1d20" stroke-width="3" stroke-linecap="round"/></g></svg><div class="kv v"></div>`;
 const sv_=w.querySelector("svg"),kr=w.querySelector(".kr"),kv=w.querySelector(".kv");
 const fr=v=>o.log?Math.log(v/o.min)/Math.log(o.max/o.min):(v-o.min)/(o.max-o.min),vf=f=>o.log?o.min*Math.pow(o.max/o.min,f):o.min+f*(o.max-o.min);
 const q=v=>clampv(r3(Math.round(v/o.step)*o.step),o.min,o.max);
 const show=()=>{const v=o.get();kr.setAttribute("transform","rotate("+(-135+clampv(fr(v),0,1)*270)+" 30 30)");kv.textContent=o.fmt?o.fmt(v):v};
 const setv=v=>{o.set(q(v));show()};
 let y0=0,f0=0,on=false;
 sv_.onpointerdown=e=>{on=true;y0=e.clientY;f0=fr(o.get());sv_.setPointerCapture(e.pointerId);e.preventDefault()};
 sv_.onpointermove=e=>{if(!on)return;setv(vf(clampv(f0+(y0-e.clientY)/170,0,1)))};
 sv_.onpointerup=sv_.onpointercancel=()=>{if(on){on=false;if(o.commit)o.commit()}};
 typeIn(kv,o,()=>o.get(),v=>{setv(v);if(o.commit)o.commit()});
 show();par.append(w);return w;
}
function fader(par,o){
 const H=o.h||120,CH=20,w=el("div","fd"),tr=el("div","fdt"),cap=el("div","fdc"),kv=el("div","fv v"),lb=el("div","fl",o.label||"");
 const mp=o.map;if(o.sm)w.classList.add("sm");
 const fr=v=>{if(!mp)return (v-o.min)/(o.max-o.min);for(let i=1;i<mp.length;i++){if(v<=mp[i][1]||i==mp.length-1){const p0=mp[i-1][0],v0=mp[i-1][1],p1=mp[i][0],v1=mp[i][1];return p0+(clampv(v,v0,v1)-v0)/(v1-v0)*(p1-p0)}}};
 const vf=f=>{if(!mp)return o.min+f*(o.max-o.min);for(let i=1;i<mp.length;i++){if(f<=mp[i][0]||i==mp.length-1){const p0=mp[i-1][0],v0=mp[i-1][1],p1=mp[i][0],v1=mp[i][1];return v0+(clampv(f,p0,p1)-p0)/(p1-p0)*(v1-v0)}}};
 const q=v=>clampv(r3(Math.round(v/o.step)*o.step),o.min,o.max);
 tr.style.height=H+"px";
 (o.ticks||[]).forEach(t=>{const x=el("span","ft",String(t));x.style.top=((1-fr(t))*(H-CH)+CH/2-5)+"px";tr.append(x)});
 tr.append(el("div","fdl"),cap);w.append(tr,kv,lb);
 const show=()=>{const v=o.get();cap.style.top=((1-clampv(fr(v),0,1))*(H-CH))+"px";kv.textContent=o.fmt?o.fmt(v):v};
 const setv=v=>{o.set(q(v));show();if(o.hint)o.hint(q(v))};
 let on=false;
 const at=e=>{const r=tr.getBoundingClientRect();return vf(clampv(1-(e.clientY-r.top-CH/2)/(H-CH),0,1))};
 tr.onpointerdown=e=>{on=true;tr.setPointerCapture(e.pointerId);setv(at(e));e.preventDefault()};
 tr.onpointermove=e=>{if(on)setv(at(e))};
 tr.onpointerup=tr.onpointercancel=()=>{if(on){on=false;if(o.commit)o.commit()}};
 typeIn(kv,o,()=>o.get(),v=>{setv(v);if(o.commit)o.commit()});
 show();par.append(w);return w;
}
function sw(par,label,get,set,cls){
 const b=el("button","hb "+(cls||"")+(get()?" lit":""),label);
 b.onclick=()=>{set(!get());b.classList.toggle("lit",get());changed(false)};par.append(b);return b;
}
function segs(par,label,opts,get,set){
 const r=el("div","sg"),l=el("span","kl",label);r.append(l);
 opts.forEach(([v,t])=>{const b=el("button","hb"+(get()==v?" lit":""),t);b.onclick=()=>{set(v);r.querySelectorAll("button").forEach(x=>x.classList.remove("lit"));b.classList.add("lit");changed(false)};r.append(b)});
 par.append(r);return r;
}
const pk=(n,key,o)=>Object.assign({get:()=>n.p[key],set:v=>{n.p[key]=v},commit:()=>changed(false)},o);

/* ---------- Mixer 4CH (panel hardware) ---------- */
function mixUI(n){
 const hw=el("div","hw"),hd=el("div","hwh");
 const ed=rackHead(hd,n,n.name||"MIXER 4CH");hw.append(hd,ed);
 const st=el("div","strips"),names=["1","2","3/4/USB"];
 const panf=v=>v==0?"C":(v<0?"L"+Math.round(-v*100):"R"+Math.round(v*100)),lvf=v=>v<=-59.5?"-∞":dbf(v);
 for(let s=1;s<=3;s++){
  const c=el("div","strip");
  knob(c,pk(n,"t"+s,{label:"TRIM",min:-20,max:20,step:.5,ring:"#2f7fe0",fmt:dbf}));
  const eq=el("div","eqb");eq.append(el("div","eqt","EQ"));
  knob(eq,pk(n,"h"+s,{label:"HIGH 12k",min:-15,max:15,step:.5,fmt:dbf}));
  knob(eq,pk(n,"m"+s,{label:"MID 2.5k",min:-15,max:15,step:.5,fmt:dbf}));
  knob(eq,pk(n,"l"+s,{label:"LOW 80",min:-15,max:15,step:.5,fmt:dbf}));
  c.append(eq);
  knob(c,pk(n,"p"+s,{label:s==3?"BAL":"PAN",min:-1,max:1,step:.05,ring:"#38b36b",fmt:panf}));
  sw(c,"MUTE",()=>n.p["x"+s]>.5,v=>n.p["x"+s]=v?1:0,"red");
  knob(c,pk(n,"v"+s,{label:"LEVEL",min:-60,max:10,step:.5,big:1,fmt:lvf}));
  c.append(el("div","plate",names[s-1]));st.append(c);
 }
 hw.append(st);
 const ms=el("div","mst"),ge=el("div","geq");ge.append(el("div","plate wide","7-BAND STEREO GRAPHIC EQUALIZER"));
 const gr=el("div","gfs");[63,160,400,1000,2500,6300,16000].forEach((f,i)=>fader(gr,pk(n,"e"+(i+1),{label:f>=1000?(f/1000)+"k":f,min:-12,max:12,step:.5,h:104,fmt:dbf,ticks:i==0?[12,6,0,-6,-12]:null})));
 ge.append(gr);ms.append(ge);
 const mn=el("div","mnf");mn.append(el("div","plate wide","MAIN"));const mf=el("div","gfs");
 ["ml","mr"].forEach(k=>fader(mf,pk(n,k,{label:k=="ml"?"L":"R",min:-60,max:10,step:.5,h:104,fmt:lvf,map:[[0,-60],[.15,-40],[.35,-20],[.55,-10],[.8,0],[1,10]],ticks:k=="ml"?[10,0,-10,-20,-40,-60]:null})));
 mn.append(mf);ms.append(mn);hw.append(ms);
 return hw;
}

/* ---------- PEQ digital (grafik + node) ---------- */
function peqUI(n){
 const r=rackShell(n),body=r.querySelector(".rkb");
 const lcd=el("div","lcd v"),cv=el("canvas","pcv"),chips=el("div","chips"),kn=el("div","krow");
 body.append(lcd,cv,chips,kn);
 const D0=-18,D1=18,b=()=>bandSel[n.id]||1;
 const fxp=(f,w)=>w*Math.log(f/20)/Math.log(1000),dyp=(d,h)=>h*(D1-d)/(D1-D0);
 const g=cv.getContext("2d");
 const draw=()=>{
  const rc=cv.getBoundingClientRect(),d=devicePixelRatio||1,Wd=rc.width,Hd=rc.height;if(!Wd)return;
  cv.width=Math.round(Wd*d);cv.height=Math.round(Hd*d);g.setTransform(d,0,0,d,0,0);
  g.fillStyle="#0a0c0e";g.fillRect(0,0,Wd,Hd);g.font="9px ui-monospace,monospace";g.lineWidth=1;g.strokeStyle="#20262d";g.fillStyle="#6f7885";
  [20,50,100,200,500,1000,2000,5000,10000,20000].forEach(f=>{const x=fxp(f,Wd);g.beginPath();g.moveTo(x,0);g.lineTo(x,Hd);g.stroke();g.fillText(f>=1000?f/1000+"k":f,x+2,Hd-3)});
  [12,6,0,-6,-12].forEach(v=>{const y=dyp(v,Hd);g.strokeStyle=v==0?"#33404a":"#20262d";g.beginPath();g.moveTo(0,y);g.lineTo(Wd,y);g.stroke();g.fillText(v,2,y-2)});
  g.beginPath();g.strokeStyle="#ffa94d";g.lineWidth=2.2;
  for(let x=0;x<=Wd;x+=2){const f=20*Math.pow(1000,x/Wd);let s=0;for(let i=1;i<=6;i++){const gg=n.p["g"+i];if(gg){const ty=n.p["t"+i]||0;s+=mag(ty==1?"ls":ty==2?"hs":"pk",n.p["f"+i],n.p["q"+i],gg,f)}}const y=dyp(clampv(s,D0,D1),Hd);x?g.lineTo(x,y):g.moveTo(x,y)}
  g.stroke();
  g.textAlign="center";g.textBaseline="middle";g.font="bold 10px system-ui";
  for(let i=1;i<=6;i++){const x=fxp(n.p["f"+i],Wd),y=dyp(n.p["g"+i],Hd);g.beginPath();g.arc(x,y,10,0,7);g.globalAlpha=n.p["g"+i]?1:.45;g.fillStyle=COL6[i-1];g.fill();
   if(i==b()){g.lineWidth=2.4;g.strokeStyle="#fff";g.stroke()}g.fillStyle="#000";g.fillText(i,x,y+.5);g.globalAlpha=1}
 };
 const TN=["BELL","L-SHELF","H-SHELF"];
 const info=()=>{const i=b();lcd.textContent=`BAND ${i} ${TN[n.p["t"+i]||0]}  ${Math.round(n.p["f"+i])} Hz  ${dbf(n.p["g"+i])} dB  Q ${n.p["q"+i].toFixed(1)}`};
 const kns=()=>{
  kn.innerHTML="";chips.innerHTML="";const i=b();
  for(let j=1;j<=6;j++){const c=el("button","chip"+(j==i?" on":"")+(n.p["g"+j]?"":" dim"),j);c.style.setProperty("--c",COL6[j-1]);c.onclick=()=>{bandSel[n.id]=j;kns();info();draw()};chips.append(c)}
  const up=()=>{info();draw()};
  knob(kn,pk(n,"f"+i,{label:"FREQ",min:20,max:20000,step:1,log:1,ring:"#ffa94d",fmt:v=>hzf(v)+" Hz",set:v=>{n.p["f"+i]=v;up()}}));
  knob(kn,pk(n,"g"+i,{label:"GAIN",min:-15,max:15,step:.5,ring:"#ffa94d",fmt:v=>dbf(v)+" dB",set:v=>{n.p["g"+i]=v;up()}}));
  knob(kn,pk(n,"q"+i,{label:"Q",min:.3,max:16,step:.1,log:1,ring:"#ffa94d",fmt:v=>v.toFixed(1),set:v=>{n.p["q"+i]=v;up()}}));
  const rb=el("button","hb","RESET");rb.onclick=()=>{n.p["g"+i]=0;n.p["q"+i]=1;n.p["t"+i]=0;changed(false);kns();info();draw()};kn.append(rb);
  segs(kn,"TIPE",[[0,"BELL"],[1,"L-SHELF"],[2,"H-SHELF"]],()=>n.p["t"+i]||0,v=>{n.p["t"+i]=v;info();draw()});
 };
 let dg=0;
 cv.onpointerdown=e=>{const rc=cv.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;let best=0,bd=28;
  for(let i=1;i<=6;i++){const dd=Math.hypot(fxp(n.p["f"+i],rc.width)-x,dyp(n.p["g"+i],rc.height)-y);if(dd<bd){bd=dd;best=i}}
  if(best){dg=best;bandSel[n.id]=best;cv.setPointerCapture(e.pointerId);kns();info();draw()}};
 cv.onpointermove=e=>{if(!dg)return;const rc=cv.getBoundingClientRect(),f=20*Math.pow(1000,clampv((e.clientX-rc.left)/rc.width,0,1));
  n.p["f"+dg]=Math.round(clampv(f,20,20000));n.p["g"+dg]=clampv(Math.round((D1-(e.clientY-rc.top)/rc.height*(D1-D0))*2)/2,-15,15);info();draw();
  kn.querySelectorAll(".kb").forEach(k=>k.remove());const i=b();
  knob(kn,pk(n,"f"+i,{label:"FREQ",min:20,max:20000,step:1,log:1,ring:"#ffa94d",fmt:v=>hzf(v)+" Hz",set:v=>{n.p["f"+i]=v;info();draw()}}));
  knob(kn,pk(n,"g"+i,{label:"GAIN",min:-15,max:15,step:.5,ring:"#ffa94d",fmt:v=>dbf(v)+" dB",set:v=>{n.p["g"+i]=v;info();draw()}}));
  knob(kn,pk(n,"q"+i,{label:"Q",min:.3,max:16,step:.1,log:1,ring:"#ffa94d",fmt:v=>v.toFixed(1),set:v=>{n.p["q"+i]=v;info();draw()}}));};
 cv.onpointerup=cv.onpointercancel=()=>{if(dg){dg=0;changed(false);kns()}};
 presetBar(body,{kind:"peq",get:()=>Object.assign({},n.p),clean:cleanPeq,refresh:lists,load:d=>{
  Object.assign(n.p,d);changed(false);lists();if(dirty||!applied)say("Preset dimuat · tekan Terapkan")}});
 kns();info();requestAnimationFrame(draw);return r;
}
const COL6=["#ff5a5f","#ffa94d","#ffd43b","#69db7c","#4dabf7","#b197fc"];

/* ---------- rak aksesoris lain ---------- */
function rackShell(n){
 const r=el("div","rk"),h=el("div","rkh");
 const ed=rackHead(h,n,n.name||SCH[n.type].t.toUpperCase());
 r.append(h,ed,el("div","rkb"));return r;
}
function rackUI(n){
 if(n.type=="peq"||n.type=="peqst")return peqUI(n);
 const r=rackShell(n),b=r.querySelector(".rkb"),row=el("div","krow");b.append(row);
 const hzfm=v=>hzf(v)+" Hz",A="#ffa94d";
 if(n.type=="delay"){
  const lc=el("div","lcd v","");
  const build=()=>{row.innerHTML="";lc.textContent=`${n.p.ms.toFixed(2)} ms  ≈  ${(n.p.ms*.343).toFixed(2)} m`;
   knob(row,pk(n,"ms",{label:"DELAY",min:0,max:100,step:.05,ring:A,big:1,fmt:v=>v.toFixed(2)+" ms",set:v=>{n.p.ms=v;lc.textContent=`${v.toFixed(2)} ms  ≈  ${(v*.343).toFixed(2)} m`},commit:()=>{changed(false);build()}}));
   knob(row,{label:"JARAK",min:0,max:34.3,step:.05,ring:"#4dabf7",big:1,fmt:v=>v.toFixed(2)+" m",get:()=>n.p.ms*.343,set:v=>{n.p.ms=r3(v/.343);lc.textContent=`${n.p.ms.toFixed(2)} ms  ≈  ${v.toFixed(2)} m`},commit:()=>{changed(false);build()}})};
  build();b.append(lc,el("div","hint","Time alignment: sub dan mid/high atau delay tower. 1 ms ≈ 34,3 cm (suara 343 m/s)."));return r}
 if(n.type=="geq"||n.type=="geqst"){
  const lc=el("div","lcd v","15-BAND GEQ · ketuk atau geser fader");b.append(lc);
  const fs=el("div","gfs g15"),LB=[25,40,63,100,160,250,400,630,"1k","1.6k","2.5k","4k","6.3k","10k","16k"];
  GQ.forEach((f,i)=>fader(fs,pk(n,"b"+(i+1),{label:LB[i],min:-12,max:12,step:.5,h:116,sm:1,fmt:dbf,hint:v=>{lc.textContent=`${f} Hz   ${dbf(v)} dB`},ticks:i==0?[12,0,-12]:null})));
  b.append(fs);const rz=el("button","hb","FLAT");rz.onclick=()=>{GQ.forEach((_,i)=>n.p["b"+(i+1)]=0);changed(false);lists()};b.append(rz);return r}
 if(n.type=="comp"){
  knob(row,pk(n,"th",{label:"THRESH",min:-40,max:0,step:.5,ring:A,fmt:v=>dbf(v)+" dB"}));
  knob(row,pk(n,"ra",{label:"RATIO",min:1,max:20,step:.5,ring:A,fmt:v=>v>=20?"∞ : 1":v.toFixed(1)+" : 1"}));
  knob(row,pk(n,"at",{label:"ATTACK",min:.1,max:100,step:.1,log:1,ring:A,fmt:v=>v.toFixed(1)+" ms"}));
  knob(row,pk(n,"re",{label:"RELEASE",min:10,max:2000,step:1,log:1,ring:A,fmt:v=>Math.round(v)+" ms"}));
  knob(row,pk(n,"mk",{label:"MAKEUP",min:0,max:24,step:.5,ring:A,fmt:v=>dbf(v)+" dB"}));
  knob(row,pk(n,"rw",{label:"RMS WIN",min:10,max:500,step:1,log:1,ring:"#4dabf7",fmt:v=>Math.round(v)+" ms"}));
  segs(b,"DETEKTOR",[[0,"PEAK"],[1,"RMS"]],()=>n.p.md,v=>n.p.md=v);
  const pr=el("div","btnrow"),setp=o=>()=>{Object.assign(n.p,o);changed(false);lists()};
  [["PEAK LIMITER",{ra:20,at:.1,re:100,md:0,mk:0}],["RMS LIMITER (termal)",{ra:20,at:20,re:500,md:1,rw:300,mk:0}],["KOMPRESOR",{ra:4,at:10,re:200,md:0}]].forEach(([l,o])=>{const x=el("button","hb",l);x.onclick=setp(o);pr.append(x)});
  b.append(el("div","hint","Peak melindungi dari lonjakan sesaat. RMS menjaga beban termal voice coil. Atur threshold sesuai daya speaker."),pr);return r}
 if(n.type=="apf"){
  knob(row,pk(n,"f",{label:"FREQ",min:20,max:20000,step:1,log:1,ring:A,big:1,fmt:hzfm}));
  knob(row,pk(n,"q",{label:"Q",min:.3,max:4,step:.1,ring:A,big:1,fmt:v=>v.toFixed(1)}));
  b.append(el("div","hint","All-pass memutar fase tanpa mengubah level, berguna untuk menyelaraskan fase di sekitar titik crossover."));return r}
 if(n.type=="matrix"){
  const g=el("div","mtx"),LV=[-60,0,-3,-6,-10];g.append(el("div","mh",""));["KELUAR 1","KELUAR 2"].forEach(x=>g.append(el("div","mh",x)));
  for(let i=1;i<=4;i++){g.append(el("div","mh","MASUK "+i));for(let o=1;o<=2;o++){const k="g"+i+o,c=el("button","hb mc");
   const upd=()=>{const v=n.p[k];c.textContent=v<=-59.5?"OFF":(v>0?"+":"")+v+" dB";c.classList.toggle("lit",v>-59.5)};upd();
   c.onclick=()=>{const cu=LV.findIndex(x=>Math.abs(x-n.p[k])<.01);n.p[k]=LV[(cu+1)%LV.length];upd();changed(false)};g.append(c)}}
  b.append(g,el("div","hint","Ketuk sel untuk memutar level: OFF, 0, -3, -6, -10 dB. Sambungkan 4 masukan dan 2 keluaran di Patchbay."));return r}
 if(n.type=="filt"){
  knob(row,pk(n,"hf",{label:"HPF",min:20,max:20000,step:1,log:1,ring:A,fmt:hzfm}));
  knob(row,pk(n,"lf",{label:"LPF",min:20,max:20000,step:1,log:1,ring:A,fmt:hzfm}));
  segs(b,"HPF SLOPE",[[0,"OFF"],[1,"12"],[2,"24"],[3,"48"]],()=>n.p.hs,v=>n.p.hs=v);
  segs(b,"LPF SLOPE",[[0,"OFF"],[1,"12"],[2,"24"],[3,"48"]],()=>n.p.ls,v=>n.p.ls=v);
 }else if(n.type=="xover"){
  knob(row,pk(n,"f",{label:"FREQ",min:20,max:20000,step:1,log:1,ring:A,big:1,fmt:hzfm}));
  segs(b,"SLOPE dB/OKT",[[1,"12"],[2,"24"],[3,"48"]],()=>n.p.s,v=>n.p.s=v);
  b.append(el("div","lcd v","OUT: LOW + HIGH"));
 }else if(FXDEF[n.type]){
  SCH[n.type].p.forEach(d=>knob(row,pk(n,d.k,{label:d.s.toUpperCase().slice(0,8),min:d.min,max:d.max,step:d.step,ring:A,fmt:x=>String(+x.toFixed(2))})));
 }else if(n.type=="gain"){
  knob(row,pk(n,"g",{label:"GAIN",min:-40,max:12,step:.5,ring:A,big:1,fmt:v=>dbf(v)+" dB"}));
  const bt=el("div","sw2");sw(bt,"POL Ø",()=>n.p.p>.5,v=>n.p.p=v?1:0,"");sw(bt,"MUTE",()=>n.p.m>.5,v=>n.p.m=v?1:0,"red");row.append(bt);
 }else if(n.type=="limiter"){
  knob(row,pk(n,"t",{label:"THRESHOLD",min:-24,max:0,step:.5,ring:A,big:1,fmt:v=>v>-.01?"OFF":dbf(v)+" dB"}));
 }
 return r;
}
function lists(){
 [["mix","mx"],["acc","ac"]].forEach(([cat,pre])=>{
  const box=$(pre+"-list");if(!box)return;box.innerHTML="";
  const ns=G.nodes.filter(n=>SCH[n.type].cat==cat).sort((a,b)=>num(a)-num(b));
  if(!ns.length)box.append(el("div","pn","<p class='hint'>Belum ada modul. Tambahkan dari tombol di atas, lalu sambungkan kabelnya di Patchbay.</p>"));
  ns.forEach(n=>{
   if(n.type=="mix4")box.append(mixUI(n));
   else if(cat=="acc")box.append(rackUI(n));
   else panel(box,n,true);
  });
 });
 refreshBtns();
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
  const p1=pt(a,"o",Math.max(0,SCH[a.type].outs.indexOf(e.f[1]))),p2=pt(b,"i",Math.max(0,SCH[b.type].ins.indexOf(e.t[1])));
  const d=`M${p1.x} ${p1.y} C${p1.x+70} ${p1.y},${p2.x-70} ${p2.y},${p2.x} ${p2.y}`;
  const on=sel&&sel.t=="e"&&sel.i==i;
  sv("path",{d,class:"wire"+(on?" sel":"")},g);
  const h=sv("path",{d,class:"whit"},g);h.onclick=()=>{sel={t:"e",i};say("Kabel dipilih · tekan Hapus");wires();insp()};
 });
}
function startDrag(e,n,ge){
 e.preventDefault();e.stopPropagation();
 const r=svgEl().getBoundingClientRect();
 drag={n,ge,dx:e.clientX-r.left-n.x,dy:e.clientY-r.top-n.y,moved:false};
 svgEl().setPointerCapture(e.pointerId);sel={t:"n",id:n.id};
}
function nodes(){
 const g=$("pb-n");g.innerHTML="";
 G.nodes.forEach(n=>{
  const s=SCH[n.type],h=nh(n),on=sel&&sel.t=="n"&&sel.id==n.id;
  const ge=sv("g",{transform:`translate(${n.x},${n.y})`,class:"nd"},g);
  const bx=sv("rect",{width:W,height:h,rx:8,class:"b"+(on?" sel":"")},ge);
  const tt=sv("rect",{width:W,height:26,rx:8,class:"tt"+(s.io?" io":"")},ge);
  const tx=sv("text",{x:8,y:17,class:"tx"},ge);const tt_=title(n);tx.textContent=(tt_.length>14?tt_.slice(0,13)+"…":tt_)+" #"+num(n);tx.style.pointerEvents="none";
  bx.onpointerdown=tt.onpointerdown=e=>startDrag(e,n,ge);
  s.ins.forEach((p,i)=>{const y=44+i*24;sv("circle",{cx:0,cy:y,r:7,class:"pt"},ge);
   sv("text",{x:10,y:y+4,class:"pl"},ge).textContent=p=="in"?"":"in "+p;
   const hit=sv("circle",{cx:0,cy:y,r:15,class:"ph"},ge);hit.onclick=ev=>{ev.stopPropagation();connect(n,p)};hit.onpointerdown=ev=>ev.stopPropagation()});
  s.outs.forEach((p,i)=>{const y=44+i*24,pn=pend&&pend.id==n.id&&pend.port==p;sv("circle",{cx:W,cy:y,r:7,class:"pt o"+(pn?" pend":"")},ge);
   const l=sv("text",{x:W-10,y:y+4,class:"pl",'text-anchor':"end"},ge);l.textContent=p=="out"?"":p;
   const hit=sv("circle",{cx:W,cy:y,r:15,class:"ph"},ge);hit.onpointerdown=ev=>ev.stopPropagation();
   hit.onclick=ev=>{ev.stopPropagation();pend=(pend&&pend.id==n.id&&pend.port==p)?null:{id:n.id,port:p};say(pend?"Pilih port masuk tujuan":"Dibatalkan");nodes()}});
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
function fit(){const w=svgEl(),d=dims();w.setAttribute("width",d.w);w.setAttribute("height",d.h);w.setAttribute("viewBox",`0 0 ${d.w} ${d.h}`)}
function renderAll(){const w=svgEl();if(!w)return;
 if(!w.firstChild){sv("g",{id:"pb-w"},w);sv("g",{id:"pb-n"},w)}
 fit();wires();nodes();insp();lists();refreshBtns()}
function svgInit(){
 const w=svgEl(),cw=()=>w.parentElement;
 w.onpointerdown=e=>{if(e.target!==w)return;pan={x:e.clientX,y:e.clientY,sl:cw().scrollLeft,st:cw().scrollTop,moved:false};w.setPointerCapture(e.pointerId)};
 w.onpointermove=e=>{
  if(drag){const r=w.getBoundingClientRect(),d=dims();drag.moved=true;
   drag.n.x=clampv(Math.round(e.clientX-r.left-drag.dx),0,d.w-W);drag.n.y=clampv(Math.round(e.clientY-r.top-drag.dy),0,d.h-nh(drag.n));
   drag.ge.setAttribute("transform",`translate(${drag.n.x},${drag.n.y})`);wires();return}
  if(pan){const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(Math.abs(dx)+Math.abs(dy)>4)pan.moved=true;cw().scrollLeft=pan.sl-dx;cw().scrollTop=pan.st-dy}
 };
 w.onpointerup=w.onpointercancel=()=>{
  if(drag){const mv=drag.moved;drag=null;if(mv)store();renderAll()}
  else if(pan){const mv=pan.moved;pan=null;if(!mv){sel=null;pend=null;nodes();wires();insp()}}
 };
}

/* ---------- preset (PEQ & Patchbay) + ekspor/impor file ---------- */
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const STORE={peq:"peqpresets",pb:"pbpresets"};
function readPresets(kind){
 try{const s=hasA?Android.loadStore(STORE[kind]):localStorage.getItem("dlms_"+STORE[kind]);const o=s?JSON.parse(s):{};return o&&typeof o=="object"&&!Array.isArray(o)?o:null}catch(e){return null}
}
function writePresets(kind,o){
 try{const s=JSON.stringify(o);if(hasA)Android.saveStore(STORE[kind],s);else localStorage.setItem("dlms_"+STORE[kind],s);return true}catch(e){return false}
}
/* data dari file tidak dipercaya: hanya kunci dikenal dan angka dalam rentang yang lolos */
function cleanP(type,p){
 const o=defP(type);if(p&&typeof p=="object")SCH[type].p.forEach(d=>{const v=p[d.k];if(typeof v=="number"&&isFinite(v))o[d.k]=clampv(v,d.min,d.max)});return o;
}
const cleanPeq=p=>p&&typeof p=="object"&&SCH.peq.p.some(d=>own(p,d.k))?cleanP("peq",p):null;
function cleanGraph(g){
 if(!g||!Array.isArray(g.nodes)||!Array.isArray(g.edges)||!g.nodes.length||g.nodes.length>64||g.edges.length>256)return null;
 const by=new Map(),nodes=[];
 for(const n of g.nodes){
  if(!n||!Number.isInteger(n.id)||n.id<1||n.id>9999||by.has(n.id)||!own(SCH,n.type))return null;
  const c={id:n.id,type:n.type,x:clampv(+n.x||0,0,4000),y:clampv(+n.y||0,0,4000),p:cleanP(n.type,n.p)};
  if(cleanName(n.name))c.name=cleanName(n.name);if(Number.isInteger(n.num)&&n.num>0&&n.num<1000)c.num=n.num;by.set(c.id,c);nodes.push(c);
 }
 const edges=[];
 for(const e of g.edges){
  if(!e||!Array.isArray(e.f)||!Array.isArray(e.t))return null;
  const a=by.get(e.f[0]),b=by.get(e.t[0]);
  if(!a||!b||!SCH[a.type].outs.includes(e.f[1])||!SCH[b.type].ins.includes(e.t[1]))return null;
  edges.push({f:[a.id,e.f[1]],t:[b.id,e.t[1]]});
 }
 const out={nodes,edges,nextId:Math.max(10,...by.keys())+1};
 return topo(out)?out:null;
}
/* gabungkan preset impor: nama bentrok dengan isi beda diberi akhiran, tidak ada yang tertimpa */
function merge(into,from,clean,taken){
 let added=0,skip=0;
 Object.keys(from).forEach(raw=>{
  const data=clean(from[raw]),base=raw.trim().slice(0,30);
  if(!data||!base||base=="__proto__"){skip++;return}
  let n=base,i=2;
  while((own(into,n)&&JSON.stringify(into[n])!=JSON.stringify(data))||(taken&&own(taken,n)))n=base+" ("+(i++)+")";
  if(own(into,n)){skip++;return}
  into[n]=data;added++;
 });
 return{added,skip};
}
let waiting=null;
window.PBio={
 merge,
 export(kind,presets){
  if(!presets||!Object.keys(presets).length){say("Belum ada preset untuk diekspor");return}
  if(!hasA||!Android.exportFile){say("Ekspor hanya bisa di aplikasi");return}
  Android.exportFile("dlms-preset-"+kind+".json",JSON.stringify({app:"dlms",kind,v:1,presets},null,1));
 },
 import(kind,cb){
  if(!hasA||!Android.importFile){say("Impor hanya bisa di aplikasi");return}
  waiting={kind,cb};Android.importFile();
 }
};
window.dlmsMsg=say;
window.dlmsImport=text=>{
 const w=waiting;waiting=null;if(!w)return;
 let d=null;try{d=JSON.parse(text)}catch(e){}
 if(!d||d.app!="dlms"||!d.presets||typeof d.presets!="object"){say("File bukan preset DLMS");return}
 if(d.kind!=w.kind){say("File ini preset "+String(d.kind).slice(0,10)+", bukan "+w.kind);return}
 w.cb(d.presets);
};
/* baris kontrol preset. o: kind, get(), clean(data), load(data), refresh() */
function presetBar(par,o){
 const box=el("div"),r1=el("div","row"),r2=el("div","row"),r3_=el("div","btnrow");
 const s=el("select"),nm=el("input","nm");nm.type="text";nm.maxLength=30;nm.placeholder="Nama preset";
 const btn=(p,t,f)=>{const b=el("button","",t);b.onclick=f;p.append(b);return b};
 const names=Object.keys(readPresets(o.kind)||{}).sort();
 const first=el("option");first.value="";first.textContent=names.length?"Pilih preset…":"Belum ada preset";s.append(first);
 names.forEach(n=>{const x=el("option");x.value=n;x.textContent=n;s.append(x)});
 let armed=null,del;
 const disarm=()=>{clearTimeout(armed);armed=null;del.textContent="Hapus"};
 s.onchange=()=>{disarm();nm.value=s.value};
 r1.append(s);
 btn(r1,"Muat",()=>{disarm();const all=readPresets(o.kind)||{};
  if(!s.value||!own(all,s.value)){say("Pilih preset dulu");return}
  const data=o.clean(all[s.value]);if(!data){say("Preset rusak atau tidak cocok");return}
  o.load(data)});
 del=btn(r1,"Hapus",()=>{const n=s.value,all=readPresets(o.kind);
  if(!n||!all){say("Pilih preset dulu");return}
  if(!armed){del.textContent="Yakin?";armed=setTimeout(disarm,3000);return}
  disarm();delete all[n];
  if(!writePresets(o.kind,all)){say("Gagal menghapus");return}
  o.refresh();say("Preset dihapus: "+n)});
 r2.append(nm);
 btn(r2,"Simpan",()=>{const n=nm.value.trim(),all=readPresets(o.kind);
  if(!n||n=="__proto__"){say("Isi nama preset dulu");return}
  if(!all){say("Data preset tidak terbaca, tidak disimpan");return}
  const had=own(all,n);all[n]=o.get();
  if(!writePresets(o.kind,all)){say("Gagal menyimpan preset");return}
  o.refresh();say((had?"Preset ditimpa: ":"Preset tersimpan: ")+n)});
 btn(r3_,"Ekspor ke file",()=>PBio.export(o.kind,readPresets(o.kind)));
 btn(r3_,"Impor dari file",()=>PBio.import(o.kind,from=>{
  const all=readPresets(o.kind);if(!all){say("Data preset tidak terbaca, impor dibatalkan");return}
  const r=merge(all,from,o.clean);
  if(!writePresets(o.kind,all)){say("Gagal menyimpan preset");return}
  o.refresh();say("Impor: "+r.added+" ditambah, "+r.skip+" dilewati")}));
 box.append(r1,r2,r3_);par.append(box);
}
function pbBar(){
 const p=$("pb-pbar");p.innerHTML="";
 presetBar(p,{kind:"pb",get:()=>G,clean:cleanGraph,refresh:pbBar,load:d=>{
  G=d;Object.keys(bandSel).forEach(k=>delete bandSel[k]);clearTimeout(tmr);
  applied=false;dirty=true;sel=null;pend=null;store();renderAll();say("Preset dimuat · tekan Terapkan")}});
}

/* ---------- inisialisasi ---------- */
function init(){
 loadG();
 const s=$("pb-tpl");Object.keys(TPL).forEach(k=>{const o=el("option","",k);o.value=k;s.append(o)});
 $("pb-load").onclick=()=>{G=TPL[s.value]();applied=false;dirty=true;sel=null;pend=null;store();renderAll();say("Template dimuat · tekan Terapkan")};
 $("pb-del").onclick=delSel;$("pb-lay").onclick=autoLayout;
 $("pb-src").onclick=()=>{const p=$("pb-pre"),r=gen(G);p.textContent=r.err||r.text;p.hidden=!p.hidden};
 document.querySelectorAll(".apply").forEach(b=>b.onclick=doApply);
 addBar("pb-pal","pb");addBar("mx-add","mix");addBar("ac-add","acc");
 pbBar();svgInit();renderAll();
}
window.PBapi={SCH,isFx:k=>Object.prototype.hasOwnProperty.call(FXDEF,k),peqUI,band:(n,v)=>v?(bandSel[n.id]=v):bandSel[n.id]||1,get G(){return G},title,num,say,changed,doApply,addNode,setLabel,cleanPeq,
 del:n=>{sel={t:"n",id:n.id};delSel()},
 toggle:(a,p,b,i)=>{const k=G.edges.findIndex(e=>e.f[0]==a&&e.f[1]==p&&e.t[0]==b&&e.t[1]==i);
  if(k>=0)G.edges.splice(k,1);else{G.edges.push({f:[a,p],t:[b,i]});if(!topo(G)){G.edges.pop();say("Ditolak: membuat loop");return}}
  changed(true);renderAll()},
 loadGraph:d=>{const g=cleanGraph(d);if(!g){say("Preset tidak cocok");return}G=g;sel=pend=null;applied=false;dirty=true;store();renderAll()}};
window.PB={enter:p=>{if(G)renderAll()}};
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
