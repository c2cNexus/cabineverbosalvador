(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hex2rgb(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function tom(h,k){const c=hex2rgb(h).map(v=>Math.round(clamp(k>0?v+(255-v)*k:v*(1+k),0,255)));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');}

/* ===================== sons (gravações reais) ===================== */
let ac=null, somOn=true;const dec={};
const nota=(t,f,d,q)=>t<0?0:Math.sin(6.2832*f*t)*Math.exp(-t*q)*d;
const ruidoS=()=>Math.random()*2-1;
const SONS={
  clique:[.07,t=>nota(t,950,.35,70)],
  tique:[.14,t=>nota(t,1250,.45,35)],
  obturador:[.24,t=>ruidoS()*(Math.exp(-t*70)+(t>.1?Math.exp(-(t-.1)*55)*.7:0))*.55],
  sininho:[.9,t=>nota(t,880,.28,5)+nota(t,1318,.18,6)],
  brilho:[.8,t=>[1047,1319,1568,2093].reduce((s,f,i)=>s+nota(t-i*.09,f,.2,8),0)],
  sucesso:[.6,t=>nota(t,784,.3,9)+nota(t-.14,1175,.3,7)],
  impressora:[5,t=>(t*11%1<.62?1:.15)*(Math.sign(Math.sin(6.2832*92*t))*.07+ruidoS()*.07)*Math.min(1,t*20,(5-t)*8)],
  carimbo:[.18,t=>nota(t,150,.8,30)+ruidoS()*Math.exp(-t*90)*.25],
  solta:[.09,t=>nota(t,420,.35,55)],
  apagar:[.3,t=>Math.sin(6.2832*(700*t-900*t*t))*Math.exp(-t*9)*.4],
  desfazer:[.22,t=>Math.sin(6.2832*(350*t+1100*t*t))*Math.exp(-t*11)*.35]
};
/* som da impressão: arquivo; se não carregar (ex.: aberto direto do disco), usa o sintetizado */
const ARQ_IMPRESSAO=fetch('sons/impressao-tirinha.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
const ganho={};let decodificando=false;
function carregaImpressao(){
  if(decodificando||!ac)return;decodificando=true;
  ARQ_IMPRESSAO.then(b=>b&&new Promise((ok,no)=>ac.decodeAudioData(b.slice(0),ok,no))).then(buf=>{
    if(!buf)return;let pico=0;for(let c=0;c<buf.numberOfChannels;c++)for(const v of buf.getChannelData(c))pico=Math.max(pico,Math.abs(v));
    dec.impressora=buf;ganho.impressora=Math.min(14,.8/(pico||1));
  }).catch(()=>{});
}
function iniciarAudio(){
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){ac=null;}}
  if(ac&&ac.state==='suspended')ac.resume();
  carregaImpressao();
}
function som(k,vol){
  if(!somOn)return; iniciarAudio(); if(!ac||!SONS[k])return;
  if(!dec[k]){const[d,f]=SONS[k],n=Math.ceil(d*ac.sampleRate),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=f(i/ac.sampleRate);dec[k]=b;}
  const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=dec[k]; g.gain.value=(vol==null?1:vol)*(ganho[k]||1);
  s.connect(g).connect(ac.destination); s.start(); return {s,g};
}
/* som de clique nos botões que não têm som próprio */
document.addEventListener('click',e=>{const b=e.target.closest('button,input[type=checkbox]');if(!b||b.matches('#som,#tirar,#entrar,#desfazer,#salvar,#compartilhar,.modelo'))return;som('clique');},true);
$('#som').addEventListener('click',()=>{somOn=!somOn;$('#som').textContent=somOn?'som':'mudo';$('#som').setAttribute('aria-pressed',String(somOn));if(somOn)som('tique');});
document.addEventListener('pointerdown',iniciarAudio,{once:true});

/* ===================== telas ===================== */
function mostrar(nome){
  $$('.tela').forEach(t=>t.classList.toggle('ativa',t.id==='tela-'+nome));
  scrollTo(0,0);
  document.body.classList.toggle('escolhendo',nome==='inicio');if(nome==='inicio')pintaModelos();if(nome==='capa')iniciarAmostra();else pararAmostra();
}
function status(txt,vivo){$('#status').hidden=!txt;$('#statusTxt').textContent=txt;$('#status').classList.toggle('ao-vivo',!!vivo);}

/* ===================== tirinha ===================== */
const W=600;let H=1800;const ALT={1:800,3:1800,4:1800};
const CFG={1:{y0:40,h:500,gap:0},4:{y0:84,h:324,gap:18},3:{y0:84,h:414,gap:24}};
const ASP={1:520/500,4:492/324,3:492/414};
let N=4;
function layout(n){const c=CFG[n];const s=Array.from({length:n},(_,i)=>({x:n===1?40:54,y:c.y0+i*(c.h+c.gap),w:n===1?520:492,h:c.h}));const fim=s[n-1].y+c.h;return{n,s,fim};}
const camada=()=>{const c=mk(100,300);return[c,c.getContext('2d')];};
const P=(l,x,y,cor,w,h)=>{l.fillStyle=cor;l.fillRect(x,y,w||1,h||1);};
function molduras(l,L,cor){L.s.forEach(s=>{const x0=s.x/U-1,y0=s.y/U-1,w=s.w/U+2,h=s.h/U+2;P(l,x0,y0,cor,w,1);P(l,x0,y0+h-1,cor,w,1);P(l,x0,y0,cor,1,h);P(l,x0+w-1,y0,cor,1,h);});}
function pinta(l,spr,x,y,espelho){x=Math.round(x);y=Math.round(y);if(espelho){l.save();l.translate(x+spr.width,y);l.scale(-1,1);l.drawImage(spr,0,0);l.restore();}else l.drawImage(spr,x,y);}
function borda(x,y){return Math.min(x,99-x,y,299-y);}
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function degrade(l,cores,y0,y1){for(let y=y0;y<y1;y++){const tt=(y-y0)/(y1-y0)*(cores.length-1),i=Math.min(cores.length-2,Math.floor(tt)),fr=tt-i;for(let x=0;x<100;x++)P(l,x,y,fr*16>BAYER[y%4][x%4]?cores[i+1]:cores[i]);}}

function estouro(l,cx,cy,R,cor){for(let i=0;i<12;i++){const a=i*Math.PI/6,q=i%2?R*.65:R;for(let d=3;d<=q;d+=2)P(l,Math.round(cx+Math.cos(a)*d),Math.round(cy+Math.sin(a)*d),cor);}P(l,cx,cy,'#FFFFFF');}
const TAU=Math.PI*2;
function grad(c,cores,y0,y1){const g=c.createLinearGradient(0,y0||0,0,y1||H);cores.forEach((k,i)=>g.addColorStop(i/(cores.length-1),k));return g;}
function fundoG(c,cores){c.fillStyle=grad(c,cores);c.fillRect(0,0,W,H);}
function bola(c,x,y,r,cor){c.fillStyle=cor;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function brilho(c,x,y,r,cor){c.fillStyle=cor;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();}
function poeira(c,r,n,cor){for(let i=0;i<n;i++){c.globalAlpha=.25+r()*.6;bola(c,r()*W,r()*H,.8+r()*1.8,cor);}c.globalAlpha=1;}
function estouro(c,x,y,R,cor){c.strokeStyle=cor;c.lineCap='round';for(let i=0;i<16;i++){const a=i*TAU/16,q=i%2?R*.7:R;c.lineWidth=i%2?2:3.5;c.beginPath();c.moveTo(x+Math.cos(a)*q*.3,y+Math.sin(a)*q*.3);c.lineTo(x+Math.cos(a)*q*.85,y+Math.sin(a)*q*.85);c.stroke();bola(c,x+Math.cos(a)*q,y+Math.sin(a)*q,i%2?2:3,cor);}brilho(c,x,y,R*.18,'#FFFFFF');}
function pombaV(c,x,y,s,esp,cor,linha){c.save();c.translate(x,y);c.scale(esp?-s:s,s);c.fillStyle=cor;c.strokeStyle=linha;c.lineWidth=2.5;c.lineJoin='round';
  const p=new Path2D('M2 62 C18 58 28 56 38 50 C30 36 14 30 6 8 C28 16 46 20 58 38 C58 24 62 10 78 0 C80 18 80 32 74 44 C80 36 92 34 98 40 L110 44 L98 48 C94 66 76 76 56 74 C40 74 30 68 24 72 L0 80 L12 68 Z');c.fill(p);c.stroke(p);bola(c,92,43,2.2,linha);c.restore();}
function balaoV(c,x,y,r,c1,c2){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.25);g.addColorStop(0,c1);g.addColorStop(1,c2);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y+r*1.2);c.bezierCurveTo(x-18,y+r*2,x+18,y+r*2.5,x-4,y+r*3.3);c.stroke();c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*1.18,0,0,TAU);c.fill();c.beginPath();c.moveTo(x,y+r*1.1);c.lineTo(x-7,y+r*1.34);c.lineTo(x+7,y+r*1.34);c.fill();}
function relogioV(c,x,y,r){c.lineCap='round';bola(c,x,y,r,'#E8C36A');bola(c,x,y,r*.84,'#FFF8E7');c.strokeStyle='#0A2A52';for(let i=0;i<12;i++){const a=i*TAU/12;c.lineWidth=i%3?1.2:2.5;c.beginPath();c.moveTo(x+Math.cos(a)*r*.64,y+Math.sin(a)*r*.64);c.lineTo(x+Math.cos(a)*r*.76,y+Math.sin(a)*r*.76);c.stroke();}c.lineWidth=3;c.beginPath();c.moveTo(x,y-r*.62);c.lineTo(x,y);c.lineTo(x-r*.07,y-r*.42);c.stroke();bola(c,x,y,3,'#0A2A52');}
function quadros(c,L,cor){c.strokeStyle=cor;c.lineWidth=4;L.s.forEach(s=>c.strokeRect(s.x-4,s.y-4,s.w+8,s.h+8));}
function confetes(c,r,n,cores){c.lineCap='round';for(let i=0;i<n;i++){const lado=i%3,x=lado===0?8+r()*36:lado===1?556+r()*36:r()*W,y=lado===2?10+r()*56:r()*H,cor=cores[i%cores.length];c.save();c.translate(x,y);c.rotate(r()*TAU);if(i%4===0){c.strokeStyle=cor;c.lineWidth=4;c.beginPath();c.moveTo(-16,0);c.bezierCurveTo(-7,-14,5,14,16,0);c.stroke();}else if(i%4===1)bola(c,0,0,5,cor);else{c.fillStyle=cor;c.fillRect(-7,-3.5,14,7);}c.restore();}}
const txtP=(cor,sub)=>({cor,sub,maxW:480});
const papel=(nome,logo,padrao,fonte,ph,cor,sub,fundo,por)=>({nome,logo,padrao,fonte,ph,txt:txtP(cor,sub),fundo,por});
const PAPEIS={
  fogos:papel('Fogos','branca','Feliz 2027','cursiva','#0E3566','#FFFFFF','#BFE0FF',(c,L,r)=>{fundoG(c,['#00102A','#002A5A','#00549E']);poeira(c,r,170,'#FFFFFF');
    [[24,42,46,'#FFE2A0'],[578,250,50,'#8FD0FF'],[20,640,42,'#FFFFFF'],[580,1010,46,'#FFE2A0'],[26,1360,44,'#8FD0FF'],[60,1710,44,'#FFFFFF'],[540,1710,44,'#FFE2A0']].forEach(([x,y,R,k])=>estouro(c,x,y>1600?H-(1800-y):y*H/1800,H<900?R*.6:R,k));quadros(c,L,'#FFFFFF');}),
  verbo:papel('Azul','branca','Feliz 2027','serifa','#2A6CB0','#FFFFFF','#D6EBFF',c=>fundoG(c,['#00549E','#00549E'])),
  branco:papel('Paz','azul','Paz em 2027','serifa','#E3ECF6','#00549E','#3E6E9E',c=>fundoG(c,['#FFFFFF','#FFFFFF'])),
  farol:papel('Farol','branca','Luz em 2027','classica','#2A6CB0','#FFFFFF','#D6EBFF',(c,L)=>{fundoG(c,['#00427F','#00427F']);const cy=L.fim+110*H/1800;c.fillStyle='#00549E';for(let i=0;i<30;i+=2){c.beginPath();c.moveTo(300,cy);c.arc(300,cy,2000,i*TAU/30,(i+1)*TAU/30);c.fill();}
    const g=c.createRadialGradient(300,cy,0,300,cy,420);g.addColorStop(0,'rgba(190,224,255,.45)');g.addColorStop(1,'rgba(190,224,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H);quadros(c,L,'#FFFFFF');}),
  novo:papel('Tudo novo','azul','Tudo novo','cursiva','#CFE2F7','#00427F','#00549E',(c,L,r)=>{fundoG(c,['#9CCBF8','#D6EBFF','#FFFFFF']);for(let i=0;i<26;i++)brilho(c,i%2?8+r()*34:558+r()*34,r()*H,7+r()*11,'#FFFFFF');quadros(c,L,'#00549E');},
    (c,L)=>{pombaV(c,6,H-(H<900?80:104),H<900?.5:.82,false,'#FFFFFF','#00549E');pombaV(c,594,H-(H<900?80:104),H<900?.5:.82,true,'#FFFFFF','#00549E');}),
  confete:papel('Confete','azul','Ano novo!','manuscrita','#DCE8F5','#00549E','#2F6DAA',(c,L,r)=>{fundoG(c,['#FFFFFF','#FFFFFF']);confetes(c,r,190,['#00549E','#5FAEFF','#0A2A52','#E3BC58','#9CCBF8']);quadros(c,L,'#00549E');}),
  virada:papel('Virada','branca','00:00','classica','#1D2430','#F4D88C','#D9E8FF',(c,L,r)=>{fundoG(c,['#050505','#0A1628']);poeira(c,r,120,'#E8C36A');c.strokeStyle='#E8C36A';c.lineWidth=2;c.strokeRect(16,16,W-32,H-32);c.strokeRect(26,26,W-52,H-52);quadros(c,L,'#E8C36A');},
    (c,L)=>{relogioV(c,82,H-80,42);relogioV(c,518,H-80,42);}),
  baloes:papel('Balões','branca','Vem, 2027!','manuscrita','#1B5C9E','#FFFFFF','#D6EBFF',(c,L,r)=>{fundoG(c,['#00284F','#003D75','#00549E']);poeira(c,r,120,'#FFFFFF');quadros(c,L,'#FFFFFF');},
    (c,L)=>{[[50,1665,30,'#FFF0C2','#D9A93E'],[118,1690,22,'#FFFFFF','#AFC3DC'],[550,1665,30,'#FFFFFF','#AFC3DC'],[482,1690,22,'#FFF0C2','#D9A93E'],[18,330,22,'#FFF0C2','#D9A93E'],[582,860,22,'#FFFFFF','#AFC3DC']].forEach(([x,y,R,a,b],i)=>{const p=H<900;if(p&&(i===1||i===3))return;balaoV(c,x,y>1600?H-(1800-y)-(p?20:0):y*H/1800,p?R*.65:R,a,b);});}),
  ouro:papel('Dourado','preta','Deus é fiel','serifa','#C6A554','#0A0A0A','#3D300F',c=>fundoG(c,['#F0D58E','#DDBB66','#C9A24A'])),
  noite:papel('Preto','branca','Réveillon','classica','#252A33','#FFFFFF','#BFE0FF',c=>fundoG(c,['#0A0A0A','#0A0A0A']))
};
const ORDEM=['fogos','verbo','branco','farol','novo','confete','virada','baloes','ouro','noite'];
const imagem=src=>{const i=new Image();i.src=src;return i;};
const LOGOS={branca:imagem('images/logo-horizontal-branca.webp'),azul:imagem('images/logo-horizontal-azul.webp'),preta:imagem('images/logo-horizontal-preta.webp')};
const ICONES={iconeA:imagem('images/icone-azul.webp'),iconeB:imagem('images/icone-branco.webp')};
let ruidoC=null;
function ruido(ctx,alpha){
  if(!ruidoC){ruidoC=mk(180,180);const x=ruidoC.getContext('2d'),im=x.createImageData(180,180),r=rng(9);for(let i=0;i<im.data.length;i+=4){const v=(r()*255)|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}x.putImageData(im,0,0);}
  ctx.save();ctx.globalAlpha=alpha;ctx.globalCompositeOperation='overlay';ctx.fillStyle=ctx.createPattern(ruidoC,'repeat');ctx.fillRect(0,0,W,H);ctx.restore();
}

/* letras */
const FONTES={
  cursiva:{nome:'Elegante',fam:'"Great Vibes", cursive',peso:'400',base:96},
  serifa:{nome:'Editorial',fam:'"Playfair Display", serif',estilo:'italic',peso:'700',base:70},
  moderna:{nome:'Moderna',fam:'Montserrat, sans-serif',peso:'700',base:58},
  classica:{nome:'Clássica',fam:'Cinzel, serif',peso:'700',base:60},
  manuscrita:{nome:'Manuscrita',fam:'"Dancing Script", cursive',peso:'700',base:80}
};
const ESC_TXT={P:.7,M:1,G:1.38};
const temEsp='letterSpacing' in CanvasRenderingContext2D.prototype;
const fcss=(F,s)=>`${F.estilo||'normal'} ${F.peso} ${s}px ${F.fam}`;
function quebra(ctx,txt,maxW){const l=[];for(const p of txt.split(/\s+/)){const t=l.length?l[l.length-1]+' '+p:p;if(l.length&&ctx.measureText(t).width<=maxW)l[l.length-1]=t;else l.push(p);}return l;}
function rodape(ctx,L,t,o){
  const F=FONTES[t.fonte],topo=L.fim+16,base=H-94,dt=t.data?40:0;
  let s=Math.round(F.base*ESC_TXT[t.tam]),l;
  for(;s>14;s-=2){ctx.font=fcss(F,s);l=quebra(ctx,t.titulo,o.maxW);if(l.length*s*1.08+dt<=base-topo&&l.every(x=>ctx.measureText(x).width<=o.maxW))break;}
  const lh=s*1.08;let y=topo+(base-topo-l.length*lh-dt)/2+lh/2;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=o.cor;
  for(const ln of l){ctx.fillText(ln,W/2,y);y+=lh;}
  if(t.data){ctx.font='500 22px Montserrat, sans-serif';if(temEsp)ctx.letterSpacing='4px';ctx.fillStyle=o.sub;ctx.fillText(t.data,W/2,y-lh/2+24);if(temEsp)ctx.letterSpacing='0px';}
}
function medida(c){const im=ICONES[c.k],ar=im.naturalWidth/im.naturalHeight||1,q=Math.sqrt(ar);return{im,w:c.t*q,h:c.t/q};}
function desenharTira(cv,o){
  H=ALT[o.n];const esc=o.escala||1; cv.width=Math.round(W*esc); cv.height=Math.round(H*esc);
  const ctx=cv.getContext('2d'); ctx.setTransform(esc,0,0,esc,0,0);
  const T=PAPEIS[o.papel], L=layout(o.n);
  const r=rng(o.papel.length*131+o.n*17);T.fundo(ctx,L,r);
  L.s.forEach((s,i)=>{const f=o.fotos&&o.fotos[i];if(f)ctx.drawImage(f,0,0,f.width,f.height,s.x,s.y,s.w,s.h);else{ctx.fillStyle=T.ph;ctx.fillRect(s.x,s.y,s.w,s.h);}});
  if(T.por)T.por(ctx,L,r);
  rodape(ctx,L,{titulo:o.titulo||T.padrao,fonte:o.fonte||T.fonte,data:o.data,tam:o.tam||'M'},T.txt);
  const lg=LOGOS[T.logo];if(lg.naturalWidth){const lw=240,lh=lw*lg.naturalHeight/lg.naturalWidth;ctx.drawImage(lg,(W-lw)/2,H-lh-16,lw,lh);}
  if(o.carimbos)for(const c of o.carimbos){const m=medida(c);ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a*Math.PI/180);ctx.drawImage(m.im,-m.w/2,-m.h/2,m.w,m.h);ctx.restore();}
}
/* ===================== efeitos ===================== */
const LOOKS=[['natural','Natural'],['neve','Luar'],['chocolate','Sépia'],['bengala','Rubi'],['cianotipo','Azul'],['pb','P&B'],['brilho','Brilho'],['filme','Filme']];
const DUO={bengala:[hex2rgb('#4A0F1A'),hex2rgb('#FFE6E1')],cianotipo:[hex2rgb('#0A2350'),hex2rgb('#E8F0FB')]};
function aplicarLook(src,look,exp,grao,seed){
  const w=src.width,h=src.height,c=mk(w,h),x=c.getContext('2d');
  x.drawImage(src,0,0);
  const im=x.getImageData(0,0,w,h),d=im.data,r=rng(seed),g=grao*70,vig={pb:.5,filme:.6,chocolate:.32,cianotipo:.3,neve:.15}[look]||0,duo=DUO[look];
  for(let i=0,p=0;i<d.length;i+=4,p++){
    let R=d[i],G=d[i+1],B=d[i+2]; const l=(.299*R+.587*G+.114*B)/255;
    switch(look){
      case 'natural':R=(R-128)*1.06+130;G=(G-128)*1.06+129;B=(B-128)*1.06+127;break;
      case 'neve':{const m=l*255;R=(R*.72+m*.28)*.9+14;G=(G*.72+m*.28)*.96+22;B=(B*.72+m*.28)*1.02+36;break;}
      case 'chocolate':{const m=l*255;R=R*.3+(m*1.05+30)*.7;G=G*.3+(m*.84+14)*.7;B=B*.3+(m*.6+4)*.7;R=(R-128)*1.08+128;G=(G-128)*1.08+128;B=(B-128)*1.08+128;break;}
      case 'bengala':case 'cianotipo':{const q=Math.pow(l,look==='bengala'?.9:1.1);R=duo[0][0]+(duo[1][0]-duo[0][0])*q;G=duo[0][1]+(duo[1][1]-duo[0][1])*q;B=duo[0][2]+(duo[1][2]-duo[0][2])*q;break;}
      case 'pb':{const m=(l*255-128)*1.3+126;R=G=B=m;break;}
      case 'brilho':R=R*1.04+12;G=G*1.0+6;B=B*.92;break;
      case 'filme':R=R*.8+36;G=G*.8+30;B=B*.72+30;if(l<.4){G+=6;B+=5;}else R+=8;break;
    }
    if(exp){R=R*(1+exp*.5)+exp*24;G=G*(1+exp*.5)+exp*24;B=B*(1+exp*.5)+exp*24;}
    if(vig){const xx=(p%w)/w-.5,yy=((p/w)|0)/h-.5,f=1-vig*(xx*xx+yy*yy)*2;R*=f;G*=f;B*=f;}
    if(g){const n=(r()-.5)*g;R+=n;G+=n;B+=n;}
    d[i]=R;d[i+1]=G;d[i+2]=B;
  }
  x.putImageData(im,0,0);
  if(look==='brilho')brilhar(c);
  return c;
}
function brilhar(c){
  const w=c.width,h=c.height,k=12,s=mk(Math.ceil(w/k),Math.ceil(h/k)),sx=s.getContext('2d');
  sx.drawImage(c,0,0,s.width,s.height);
  const im=sx.getImageData(0,0,s.width,s.height),d=im.data,pts=[];
  for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/3,f=Math.max(0,(l-140)/115);d[i]*=f;d[i+1]*=f;d[i+2]*=f;if(l>190)pts.push([(i/4)%s.width,((i/4)/s.width)|0,l]);}
  sx.putImageData(im,0,0);
  const x=c.getContext('2d');x.save();x.globalCompositeOperation='screen';x.globalAlpha=.7;x.drawImage(s,0,0,w,h);x.globalAlpha=.45;x.drawImage(s,-w*.02,-h*.02,w*1.04,h*1.04);x.restore();
  pts.sort((a,b)=>b[2]-a[2]);const esc=[];
  for(const p of pts){if(esc.length>=4)break;if(esc.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>s.width/5))esc.push(p);}
  x.save();x.globalCompositeOperation='screen';
  esc.forEach(([px,py],i)=>{const cx=px*k+k/2,cy=py*k+k/2,L=w*(.045+.02*(i%2));
    const gr=x.createRadialGradient(cx,cy,0,cx,cy,L*.5);gr.addColorStop(0,'rgba(255,248,225,.9)');gr.addColorStop(1,'rgba(255,248,225,0)');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,L*.5,0,6.283);x.fill();
    x.fillStyle='rgba(255,250,235,.95)';x.beginPath();x.ellipse(cx,cy,L,L*.05,0,0,6.283);x.fill();x.beginPath();x.ellipse(cx,cy,L*.05,L,0,0,6.283);x.fill();});
  x.restore();
}

/* ===================== estado ===================== */
const est={papel:'fogos',look:'natural',exp:0,grao:18,titulo:'',fonte:null,comData:true,carimbo:null,sel:null,tamTxt:'M',carimbos:[]};
let fotos=[], versao=0, procK='', proc=[];
function processadas(){
  const k=[est.look,est.exp,est.grao,versao,N].join('|');
  if(k!==procK){proc=fotos.map((f,i)=>f?aplicarLook(f,est.look,est.exp/100,est.grao/100,i*37+11):null);procK=k;}
  return proc;
}
const hoje=new Date();
const DATA=String(hoje.getDate()).padStart(2,'0')+'.'+String(hoje.getMonth()+1).padStart(2,'0')+'.'+hoje.getFullYear();
const opcoes=extra=>Object.assign({papel:est.papel,fotos:processadas(),n:N,titulo:est.titulo,fonte:est.fonte,tam:est.tamTxt,data:est.comData?DATA:'',carimbos:est.carimbos},extra||{});

/* tela inicial: alterna Polaroid, 3 e 4 fotos */
let amTimer=null,amFade=null,amI=0;
function pintaAmostra(){const n=[1,3,4][amI%3],c=$('#amostra');c.classList.toggle('pola',n===1);desenharTira(c,{papel:'fogos',fotos:null,n,titulo:'',data:DATA,escala:.7});c.setAttribute('data-n',n);$('#amNome').textContent=n===1?'Polaroid · 1 foto':'Tirinha · '+n+' fotos';}
function iniciarAmostra(){pararAmostra();pintaAmostra();amTimer=setInterval(()=>{const c=$('#amostra');c.style.opacity='0';amFade=setTimeout(()=>{amI++;pintaAmostra();c.style.opacity='1';},350);},2600);}
function pararAmostra(){clearInterval(amTimer);clearTimeout(amFade);$('#amostra').style.opacity='1';}
$('#entrar').addEventListener('click',()=>{som('brilho');mostrar('inicio');try{history.replaceState(null,'','#modelos');}catch(e){/* bloqueado em janelas isoladas, como o preview do chat */}});

/* escolha do modelo */
function pintaModelos(){$$('.modelo').forEach(b=>desenharTira(b.querySelector('canvas'),{papel:'fogos',fotos:null,n:+b.dataset.n,titulo:'',data:DATA,escala:.4}));}
$$('.modelo').forEach(b=>b.addEventListener('click',()=>{som('sininho');N=+b.dataset.n;fotos=[];versao++;est.carimbos=[];hist.length=0;est.sel=null;$('#editor').classList.toggle('polaroid',N===1);irCabine(-1);}));
if(/Instagram|FBAN|FBAV|Line\/|TikTok/i.test(navigator.userAgent))$$('.aviso-insta').forEach(a=>a.hidden=false);

/* ===================== cabine ===================== */
const video=$('#video');let stream=null,rodando=false,cancelado=false,refazendo=-1;
const POSES=['Sorriso de ano novo','Cara de quem viu os fogos','Abraço de família','Mãos em forma de coração','Contagem regressiva nos dedos','Todo mundo apontando pro céu','Cara de gratidão','Careta!','Joinha pra 2027','Todo mundo de braço pra cima','Cara de quem comeu demais na ceia','Jogando confete','Abraço bem apertado','Pulo de alegria'];
function msgCam(tipo){
  const b=$('#camMsg');if(!tipo){b.hidden=true;return;}
  const M={pedindo:['Libera a câmera','Clica em Permitir no aviso do navegador.',false],
    negado:['Câmera bloqueada','Clica no cadeado ao lado do endereço e permite a câmera.',true],
    semcamera:['Nenhuma câmera encontrada','Confere se a webcam está conectada.',true],
    ocupada:['Câmera ocupada','Fecha o Zoom, Meet ou FaceTime e tenta de novo.',true],
    semsuporte:['Esse navegador não abre a câmera','Abre no Chrome, Safari, Firefox ou Edge.',false],
    erro:['A câmera não ligou','Tenta de novo ou recarrega a página.',true]}[tipo];
  $('#camT').textContent=M[0];$('#camP').textContent=M[1];$('#camTentar').hidden=!M[2];b.hidden=false;
}
let lado='user',espelhado=true;
function mostraVirar(){$('#virar').hidden=modo!=='manual';}
async function ligarCamera(){
  mostraVirar();
  if(stream)return true;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msgCam('semsuporte');return false;}
  msgCam('pedindo');
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:lado,width:{ideal:1280},height:{ideal:960}},audio:false});
    video.srcObject=stream;try{await video.play();}catch(e){}
    espelhado=(stream.getVideoTracks()[0].getSettings().facingMode||lado)!=='environment';video.style.transform=espelhado?'scaleX(-1)':'none';
    msgCam(null);status('ao vivo',true);return true;
  }catch(e){const n=e&&e.name;msgCam(n==='NotAllowedError'||n==='SecurityError'?'negado':n==='NotFoundError'||n==='OverconstrainedError'?'semcamera':n==='NotReadableError'?'ocupada':'erro');return false;}
}
function desligarCamera(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;}
function montarMinis(){
  const m=$('#miniaturas');m.innerHTML='';
  for(let i=0;i<N;i++){const d=document.createElement('div');d.className='mini';if(fotos[i])pintaMini(d,fotos[i],i);else d.textContent=String(i+1).padStart(2,'0');m.appendChild(d);}
}
function pintaMini(d,cv,i){const t=mk(160,Math.round(160/ASP[N]));t.getContext('2d').drawImage(cv,0,0,t.width,t.height);const im=new Image();im.alt='Foto '+(i+1);im.src=t.toDataURL('image/jpeg',.8);d.textContent='';d.appendChild(im);d.classList.add('cheia');}
let modo='cabine',ocupado=false;
function atualizaRotulos(){
  const i=refazendo>=0?refazendo:fotos.filter(Boolean).length;
  if(modo==='manual'){
    $('#tirar').textContent=refazendo>=0?'Tirar a foto '+(i+1):'Tirar foto '+(i+1)+' de '+N;
    $('#cabEsq').textContent=refazendo>=0?'Foto '+(i+1):'Foto '+(i+1)+' / '+N;
  }else{
    $('#tirar').textContent=refazendo>=0?'Tirar a foto '+(i+1):'Começar';
    $('#cabEsq').textContent=refazendo>=0?'Foto '+(i+1):'Todo mundo no quadro?';
  }
}
async function irCabine(idx){
  refazendo=idx;
  $('#cabine').style.setProperty('--asp',ASP[N]);
  montarMinis();
  atualizaRotulos();
  $('#cabDir').textContent='';
  $('#tirar').disabled=true;$('#voltar').hidden=false;
  mostrar('cabine');
  if(modo!=='manual')lado='user';
  const ok=await ligarCamera();$('#tirar').disabled=!ok;
}
$('#camTentar').addEventListener('click',async()=>{desligarCamera();const ok=await ligarCamera();$('#tirar').disabled=!ok;});
async function trocaCamera(novo){
  const b=$('#virar');b.disabled=true;$('#tirar').disabled=true;lado=novo;desligarCamera();
  let ok=await ligarCamera();
  if(!ok&&novo!=='user'){lado='user';ok=await ligarCamera();if(ok)status('câmera traseira indisponível',true);}
  if(!$('#tela-cabine').classList.contains('ativa'))desligarCamera();
  $('#tirar').disabled=!ok;b.disabled=false;
}
$('#virar').addEventListener('click',()=>{if(!rodando&&!ocupado)trocaCamera(lado==='user'?'environment':'user');});
function capturar(){
  const vw=video.videoWidth||1280,vh=video.videoHeight||960,ar=ASP[N];
  let sw=vw,sh=vw/ar;if(sh>vh){sh=vh;sw=vh*ar;}
  const ow=Math.min(984,Math.round(sw)),oh=Math.round(ow/ar),c=mk(ow,oh),x=c.getContext('2d');
  if(espelhado){x.translate(ow,0);x.scale(-1,1);}x.drawImage(video,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,ow,oh);
  return c;
}
function mostraNum(n){const k=$('#contagem');k.innerHTML='';if(n==null)return;const s=document.createElement('div');s.className='num';s.textContent=n;k.appendChild(s);}
function flash(){const f=$('#flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');}
function embaralha(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
async function sessao(){
  if(rodando||!stream)return; rodando=true; cancelado=false;
  const lista=refazendo>=0?[refazendo]:Array.from({length:N},(_,i)=>i);
  if(refazendo<0){fotos=[];montarMinis();}
  $('#tirar').hidden=true;$('#parar').hidden=false;$('#voltar').hidden=true;$('#dicaEspaco').hidden=true;
  const poses=embaralha(POSES), pz=$('#pose');
  for(let j=0;j<lista.length&&!cancelado;j++){
    const i=lista[j];
    $('#cabEsq').textContent=refazendo>=0?'Foto '+(i+1):(i+1)+' / '+N; $('#cabDir').textContent='';
    pz.textContent=poses[j%poses.length]; pz.hidden=false;
    await espera(j===0?1200:450);
    for(let c=3;c>=1&&!cancelado;c--){mostraNum(c);som('tique');await espera(1000);}
    mostraNum(null); if(cancelado)break;
    flash(); som('obturador'); const cv=capturar(); fotos[i]=cv;
    const mini=$('#miniaturas').children[i]; if(mini)pintaMini(mini,cv,i);
    await espera(j<lista.length-1?950:650);
  }
  pz.hidden=true; mostraNum(null); rodando=false;
  $('#tirar').hidden=false;$('#parar').hidden=true;$('#voltar').hidden=false;$('#dicaEspaco').hidden=false;
  if(cancelado){if(refazendo<0){fotos=[];montarMinis();}$('#cabEsq').textContent='Pausado';return;}
  versao++; desligarCamera();
  if(refazendo>=0){status('');irEditor(false);}
  else{$('#cabEsq').textContent='Revelando…';await espera(300);irEditor(true);}
}
async function tirarManual(){
  if(rodando||ocupado||!stream)return; ocupado=true;
  const i=refazendo>=0?refazendo:fotos.filter(Boolean).length;
  flash();som('obturador');
  const cv=capturar();fotos[i]=cv;
  const mini=$('#miniaturas').children[i];if(mini)pintaMini(mini,cv,i);
  const completa=refazendo>=0||fotos.filter(Boolean).length>=N;
  if(!completa){atualizaRotulos();ocupado=false;return;}
  $('#tirar').disabled=true;$('#cabEsq').textContent='Revelando…';
  await espera(700);
  versao++;desligarCamera();
  const refez=refazendo>=0;
  ocupado=false;
  if(refez){status('');irEditor(false);}else irEditor(true);
}
function acaoTirar(){iniciarAudio();if(modo==='manual')tirarManual();else sessao();}
$('#tirar').addEventListener('click',acaoTirar);
$$('#segModo button').forEach(b=>b.addEventListener('click',()=>{
  if(rodando||ocupado||b.dataset.m===modo)return;
  modo=b.dataset.m;$$('#segModo button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  mostraVirar();if(modo==='cabine'&&lado!=='user')trocaCamera('user');
  if(refazendo<0){fotos=[];montarMinis();}
  atualizaRotulos();
}));
$('#parar').addEventListener('click',()=>{cancelado=true;});
$('#voltar').addEventListener('click',()=>{cancelado=true;desligarCamera();status('');if(refazendo>=0&&fotos.filter(Boolean).length===N)irEditor(false);else mostrar('inicio');});
document.addEventListener('keydown',e=>{
  if(!$('#tela-cabine').classList.contains('ativa'))return;
  if(e.key===' '&&!rodando&&!$('#tirar').disabled&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();acaoTirar();}
  if(e.key==='Escape'&&rodando)cancelado=true;
});

/* ===================== editor ===================== */
const DICAS=['Virada Verbo da Vida','Tudo novo em 2027','Deus é fiel','2027 na Palavra','Gratidão por 2026','Feliz ano novo, família'];
const ADESIVOS=['biblia-fechada', 'pomba', 'cruz', 'fogos', 'relogio', 'brilhos', 'coracao', 'oculos', 'balao', 'serpentinas', 'revestido', 'fogo-santo', 'filho-do-rei', 'biblia-aberta', 'fogos-festa', 'so-vitoria', 'eu-vou-romper', 'pentecostal-na-foto', '2027-meu-ano', 'cruz-2027', 'filha-do-rei', 'ano-da-vitoria'];
const CARIMBOS=['iconeA','iconeB',...ADESIVOS];
ADESIVOS.forEach(k=>{ICONES[k]=imagem('images/adesivo-'+k+'.webp');});
const NOMES_CAR={iconeA:'Verbo da Vida - Azul',iconeB:'Verbo da Vida - Branco','biblia-fechada':'Bíblia','pomba':'Pomba','cruz':'Cruz','fogos':'Fogos','relogio':'Meia-noite','brilhos':'Brilhos','coracao':'Coração','oculos':'Óculos','balao':'Balão','serpentinas':'Serpentinas','revestido':'Revestido','fogo-santo':'Fogo santo','filho-do-rei':'Filho do Rei','biblia-aberta':'Bíblia aberta','fogos-festa':'Festa de fogos','so-vitoria':'Só vitória','eu-vou-romper':'Eu vou romper','pentecostal-na-foto':'Pentecostal','2027-meu-ano':'É meu ano','cruz-2027':'Cruz 2027','filha-do-rei':'Filha do Rei','ano-da-vitoria':'Ano da vitória'};
function escolher(k){est.carimbo=est.carimbo===k?null:k;$$('#carimbos .opcao').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.c===est.carimbo)));atualizaCarimbando();}
function montarEditorUI(){
  const pp=$('#papeis');ORDEM.forEach(k=>{const b=document.createElement('button');b.type='button';b.className='opcao';b.dataset.p=k;b.setAttribute('aria-pressed',String(k===est.papel));b.appendChild(mk(1,1));b.appendChild(document.createTextNode(PAPEIS[k].nome));
    b.addEventListener('click',()=>{est.papel=k;$$('#papeis .opcao').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));marcaFonte();render();});pp.appendChild(b);});
  const lk=$('#looks');LOOKS.forEach(([k,nome])=>{const b=document.createElement('button');b.type='button';b.className='opcao';b.dataset.l=k;b.setAttribute('aria-pressed',String(k===est.look));b.appendChild(mk(1,1));b.appendChild(document.createTextNode(nome));
    b.addEventListener('click',()=>{est.look=k;$$('#looks .opcao').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(true);});lk.appendChild(b);});
  const dc=$('#dicas');['',...DICAS].forEach(t=>{const b=document.createElement('button');b.type='button';b.className='dica';b.textContent=t||'Frase do papel';b.setAttribute('aria-pressed',String(t===est.titulo));b.addEventListener('click',()=>{est.titulo=t;$$('#dicas .dica').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(true);});dc.appendChild(b);});
  const fo=$('#fontes');[['auto','Do papel']].concat(Object.keys(FONTES).map(k=>[k,FONTES[k].nome])).forEach(([k,nome])=>{const b=document.createElement('button');b.type='button';b.className='fonte';b.dataset.f=k;
    const amostra=document.createElement('b');amostra.textContent=k==='auto'?'Aa':'Vida';if(k!=='auto'){const F=FONTES[k];Object.assign(amostra.style,{fontFamily:F.fam,fontStyle:F.estilo||'normal',fontWeight:F.peso});}
    const sm=document.createElement('small');sm.textContent=nome;b.append(amostra,sm);b.addEventListener('click',()=>{est.fonte=k==='auto'?null:k;marcaFonte();render(true);});fo.appendChild(b);});
  marcaFonte();
  const ca=$('#carimbos');CARIMBOS.forEach(k=>{const b=document.createElement('button');b.type='button';b.className='opcao';b.dataset.c=k;b.setAttribute('aria-pressed','false');
    const im=new Image();im.alt='';im.src=ICONES[k].src;b.append(im,document.createTextNode(NOMES_CAR[k]));b.addEventListener('click',()=>escolher(k));ca.appendChild(b);});
    $$('#tamTxt button').forEach(b=>b.addEventListener('click',()=>{est.tamTxt=b.dataset.u;$$('#tamTxt button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(true);}));
}
function marcaFonte(){const atual=est.fonte||'auto';$$('#fontes .fonte').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===atual)));const sm=$('#fontes [data-f=auto] small');if(sm)sm.textContent='Do papel';}
function atualizaCarimbando(){const on=!!est.carimbo&&!$('#aba-carimbo').hidden;$('#dicaCarimbo').hidden=$('#aba-carimbo').hidden;$('#tira').classList.toggle('carimbando',on);marcaTam();render();}
$$('.abas button').forEach(b=>b.addEventListener('click',()=>{
  $$('.abas button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
  $$('.aba').forEach(a=>a.hidden=a.id!=='aba-'+b.dataset.aba);
  if(b.dataset.aba==='efeito')pintaLooks();
  atualizaCarimbando();
}));
let rafR=0,tMin=0;
function render(minis){cancelAnimationFrame(rafR);rafR=requestAnimationFrame(()=>{desenharTira($('#preview'),opcoes());moldura();if(minis)pintaPapeis();});}
function pintaPapeis(){clearTimeout(tMin);tMin=setTimeout(()=>{$$('#papeis .opcao').forEach(b=>desenharTira(b.querySelector('canvas'),opcoes({papel:b.dataset.p,escala:.22,carimbos:[]})));},120);}
function pintaLooks(){
  const f=fotos[0];if(!f)return;
  const s=Math.min(f.width,f.height),base=mk(128,128);base.getContext('2d').drawImage(f,(f.width-s)/2,(f.height-s)/2,s,s,0,0,128,128);
  $$('#looks .opcao').forEach(b=>{const c=aplicarLook(base,b.dataset.l,0,.12,3),dst=b.querySelector('canvas');dst.width=128;dst.height=128;dst.getContext('2d').drawImage(c,0,0);});
}
$('#comData').addEventListener('change',e=>{est.comData=e.target.checked;render(true);});
//const expTxt=v=>v<-60?'bem escura':v<-20?'escura':v<=20?'normal':v<=60?'clara':'bem clara';
//const graoTxt=v=>v===0?'nenhum':v<35?'leve':v<70?'médio':'forte';
$('#exp').addEventListener('input',e=>{est.exp=+e.target.value;render();});
$('#grao').addEventListener('input',e=>{est.grao=+e.target.value;render();});
$('#exp').addEventListener('change',()=>render(true));$('#grao').addEventListener('change',()=>render(true));
const sel=()=>est.sel!=null?est.carimbos[est.sel]:null;
const hist=[];
const guarda=(antes)=>{hist.push(antes||JSON.stringify(est.carimbos));if(hist.length>60)hist.shift();};
function marcaTam(){}
const gira=(c,x,y)=>{const a=c.a*Math.PI/180;return{x:c.x+x*Math.cos(a)-y*Math.sin(a),y:c.y+x*Math.sin(a)+y*Math.cos(a)};};
function puxadores(c){const m=medida(c);const d=p=>({x:clamp(p.x,30,W-30),y:clamp(p.y,30,H-30)});return{girar:d(gira(c,0,-m.h/2-52)),tamanho:d(gira(c,m.w/2+8,m.h/2+8)),lixo:d(gira(c,-m.w/2-8,-m.h/2-8))};}
function moldura(){const c=sel();if(!c||$('#aba-carimbo').hidden)return;const x=$('#preview').getContext('2d'),m=medida(c);x.save();x.setTransform(1,0,0,1,0,0);x.translate(c.x,c.y);x.rotate(c.a*Math.PI/180);
  for(const[cor,lw,d] of [['#00549E',7,[]],['#FFFFFF',3,[12,10]]]){x.strokeStyle=cor;x.lineWidth=lw;x.setLineDash(d);x.strokeRect(-m.w/2-8,-m.h/2-8,m.w+16,m.h+16);x.beginPath();x.moveTo(0,-m.h/2-8);x.lineTo(0,-m.h/2-30);x.stroke();}
  x.restore();x.save();x.setTransform(1,0,0,1,0,0);x.textAlign='center';x.textBaseline='middle';x.font='700 30px sans-serif';
  const p=puxadores(c);
  for(const[h,cor,s] of [[p.girar,'#00549E','↻'],[p.tamanho,'#00549E','⤡'],[p.lixo,'#D92D45','']]){
    x.fillStyle=s?'#FFFFFF':cor;x.strokeStyle=s?cor:'#FFFFFF';x.lineWidth=5;x.beginPath();x.arc(h.x,h.y,28,0,6.283);x.fill();x.stroke();
    if(s){x.fillStyle=cor;x.fillText(s,h.x,h.y+2);continue;}
    x.strokeStyle='#FFFFFF';x.lineWidth=3.5;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(h.x-13,h.y-8);x.lineTo(h.x+13,h.y-8);x.moveTo(h.x-5,h.y-8);x.lineTo(h.x-5,h.y-13);x.lineTo(h.x+5,h.y-13);x.lineTo(h.x+5,h.y-8);x.moveTo(h.x-9,h.y-8);x.lineTo(h.x-7,h.y+13);x.lineTo(h.x+7,h.y+13);x.lineTo(h.x+9,h.y-8);x.moveTo(h.x-2.5,h.y-2);x.lineTo(h.x-2.5,h.y+7);x.moveTo(h.x+2.5,h.y-2);x.lineTo(h.x+2.5,h.y+7);x.stroke();}
  x.restore();}
const ponto=e=>{const r=$('#preview').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), graus=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
function alvo(p){const c=sel();if(c){const h=puxadores(c);for(const modo of ['lixo','tamanho','girar'])if(dist(p,h[modo])<48)return{i:est.sel,modo};}
  for(let i=est.carimbos.length-1;i>=0;i--){const k=est.carimbos[i],m=medida(k),a=-k.a*Math.PI/180,dx=p.x-k.x,dy=p.y-k.y;if(Math.abs(dx*Math.cos(a)-dy*Math.sin(a))<=m.w/2&&Math.abs(dx*Math.sin(a)+dy*Math.cos(a))<=m.h/2)return{i,modo:'mover'};}return null;}
let arrasto=null;const pv=$('#preview'),dedos=new Map();
const ativo=()=>!$('#aba-carimbo').hidden;
pv.addEventListener('touchstart',e=>{if(ativo()&&((e.touches.length>1&&sel())||alvo(ponto(e.touches[0]))))e.preventDefault();},{passive:false});
pv.addEventListener('touchmove',e=>{if(arrasto)e.preventDefault();},{passive:false});
pv.addEventListener('pointerdown',e=>{
  if(!ativo())return;const p=ponto(e);dedos.set(e.pointerId,p);
  if(dedos.size===2&&sel()){const[a,b]=[...dedos.values()],c=sel();arrasto={antes:JSON.stringify(est.carimbos),modo:'pinca',d:dist(a,b)||1,g:graus(a,b),t:c.t,a:c.a};return;}
  const a=alvo(p);
  if(a&&a.modo==='lixo'){guarda();est.carimbos.splice(a.i,1);est.sel=null;dedos.clear();som('apagar');render();return;}
  if(a){est.sel=a.i;const c=sel();arrasto={antes:JSON.stringify(est.carimbos),modo:a.modo,dx:c.x-p.x,dy:c.y-p.y,d:dist(c,p)||1,t:c.t};}
  else if(est.sel!=null)est.sel=null;
  else if(est.carimbo){guarda();est.carimbos.push({k:est.carimbo,x:p.x,y:p.y,t:155,a:0});est.sel=est.carimbos.length-1;som('carimbo');}
  try{pv.setPointerCapture(e.pointerId);}catch(x){}
  marcaTam();render();
});
pv.addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;const p=ponto(e);dedos.set(e.pointerId,p);const c=sel();if(!arrasto||!c)return;
  if(arrasto.modo==='pinca'){if(dedos.size<2)return;const[a,b]=[...dedos.values()];c.t=clamp(arrasto.t*dist(a,b)/arrasto.d,60,480);c.a=arrasto.a+graus(a,b)-arrasto.g;}
  else if(arrasto.modo==='tamanho')c.t=clamp(arrasto.t*dist(c,p)/arrasto.d,60,480);
  else if(arrasto.modo==='girar'){let a=Math.round(Math.atan2(p.x-c.x,c.y-p.y)*180/Math.PI);c.a=Math.abs(a)<5?0:a;}
  else{c.x=clamp(p.x+arrasto.dx,0,W);c.y=clamp(p.y+arrasto.dy,0,H);}
  render();});
['pointerup','pointercancel'].forEach(n=>pv.addEventListener(n,e=>{dedos.delete(e.pointerId);if(arrasto&&arrasto.antes!==JSON.stringify(est.carimbos)){guarda(arrasto.antes);som('solta');}arrasto=null;}));
const apos=()=>{est.sel=null;marcaTam();render();};
$('#desfazer').addEventListener('click',()=>{if(!hist.length)return;est.carimbos=JSON.parse(hist.pop());som('desfazer');apos();});
$('#limpar').addEventListener('click',()=>{if(!est.carimbos.length)return;guarda();som('apagar');est.carimbos=[];apos();});

function irEditor(imprimindo){
  $('#avisoStory').textContent='';mostrar('editar');
  desenharTira($('#preview'),opcoes());pintaPapeis();if(!$('#aba-efeito').hidden)pintaLooks();
  status('');
  if(imprimindo)imprimir();else fimImpressao(true);
}
/* a tirinha sai da fenda devagar, em passos do rolete, junto com o som da máquina */
let impRaf=0,impSom=null,impT0=0;
const IMP={ini:.15,fim:5.6,passos:14,cai:5.75,total:6.1};
function imprimir(){
  const t=$('#tira'),sd=$('.saida'),ed=$('#editor'),rv=$('#tira .revela');
  cancelAnimationFrame(impRaf);
  sd.classList.add('imprimindo');sd.classList.remove('pronta');ed.classList.add('imprimindo');$('#maqTxt').textContent='imprimindo';
  t.style.transform='translateY(-101%)';rv.style.opacity='.75';
  impSom=null;impSom=som('impressora')||null;
  impT0=performance.now();
  const quadro=agora=>{
    const tt=(agora-impT0)/1000;
    let u=clamp((tt-IMP.ini)/(IMP.fim-IMP.ini),0,1);
    const k=u*IMP.passos,i=Math.floor(k),f=k-i,passo=(i+(f<.62?(1-Math.cos(f/.62*Math.PI))/2:1))/IMP.passos;
    const pr=u>=1?1:.55*u+.45*passo;
    let y=-(1-pr)*101;
    let extra='';
    if(tt>=IMP.cai){const d=tt-IMP.cai;extra=` translateY(${(Math.sin(Math.min(d,.5)/.5*Math.PI)*7).toFixed(2)}px) rotate(${(Math.sin(Math.min(d,.5)/.5*Math.PI)*.8).toFixed(2)}deg)`;}
    t.style.transform=`translateY(${y.toFixed(3)}%)`+extra;
    rv.style.opacity=String(Math.max(0,.75*(1-clamp((tt-1.2)/6,0,1))));
    if(tt<IMP.total)impRaf=requestAnimationFrame(quadro);else fimImpressao(false);
  };
  impRaf=requestAnimationFrame(quadro);
}
function fimImpressao(pulou){
  cancelAnimationFrame(impRaf);
  const t=$('#tira'),sd=$('.saida');
  if(pulou&&impSom){try{impSom.g.gain.setTargetAtTime(0,ac.currentTime,.05);impSom.s.stop(ac.currentTime+.3);}catch(e){}}
  impSom=null;t.style.transform='';$('#tira .revela').style.opacity='0';
  sd.classList.remove('imprimindo');sd.classList.add('pronta');$('#editor').classList.remove('imprimindo');$('#maqTxt').textContent='pronta';
}
$('.saida').addEventListener('click',e=>{if($('.saida').classList.contains('imprimindo')){e.stopPropagation();fimImpressao(true);}},true);
function nomeArquivo(){const b=(est.titulo.trim()||'reveillon-2027').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return 'tirinha-'+(b||'reveillon')+'.png';}
function gerarBlob(){const c=mk(1,1);desenharTira(c,opcoes({escala:2}));return new Promise(r=>c.toBlob(r,'image/png'));}
const STORY={fogos:['#00102A','#00549E','branca'],verbo:['#002A5A','#00549E','branca'],branco:['#FFFFFF','#CFE2F7','azul'],farol:['#00284F','#0A66B8','branca'],novo:['#9CCBF8','#FFFFFF','azul'],confete:['#FFFFFF','#DCEBFA','azul'],virada:['#000000','#14233D','branca'],baloes:['#00204A','#0A62B0','branca'],ouro:['#F6E3A8','#BF9540','preta'],noite:['#000000','#1C222C','branca']};
function gerarStory(){
  const tira=mk(1,1);desenharTira(tira,opcoes({escala:2}));
  const c=mk(1080,1920),x=c.getContext('2d'),[a,b,logo]=STORY[est.papel],cor=logo==='branca'?'#FFFFFF':logo==='preta'?'#0A0A0A':'#00549E';
  const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,1080,1920);
  const r=rng(2027);x.globalAlpha=.55;for(let i=0;i<70;i++)brilho(x,r()*1080,r()*1920,4+r()*16,cor);x.globalAlpha=1;
  const lg=LOGOS[logo];if(lg.naturalWidth){const w=360,h=w*lg.naturalHeight/lg.naturalWidth;x.drawImage(lg,(1080-w)/2,150-h/2,w,h);}
  const e=Math.min(860/tira.width,1440/tira.height),w=tira.width*e,h=tira.height*e;
  x.save();x.translate(540,1030);x.rotate(-.025);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=60;x.shadowOffsetY=30;x.drawImage(tira,-w/2,-h/2,w,h);x.restore();
    return c;
}
function baixar(url,nome){const a=document.createElement('a');a.href=url;a.download=nome;document.body.appendChild(a);a.click();a.remove();}
$('#salvar').addEventListener('click',async()=>{som('sucesso');const b=await gerarBlob();if(!b)return;const u=URL.createObjectURL(b);baixar(u,nomeArquivo());setTimeout(()=>URL.revokeObjectURL(u),8000);});
async function compartilha(){
  som('sucesso');
  const url=gerarStory().toDataURL('image/jpeg',.92),bin=atob(url.split(',')[1]),by=Uint8Array.from(bin,ch=>ch.charCodeAt(0));
  const f=new File([by],'story-verbo-da-vida.jpg',{type:'image/jpeg'}),aviso=$('#avisoStory');
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});aviso.textContent='';return;}catch(e){if(e.name==='AbortError')return;}}
  baixar(url,f.name);aviso.textContent='Imagem salva. Abra o Instagram ou o WhatsApp e publique a partir da galeria.';
}
$('#compartilhar').addEventListener('click',compartilha);
let confirma=0;
$('#recomecar').addEventListener('click',e=>{
  const b=e.currentTarget;
  if(Date.now()-confirma>3500){confirma=Date.now();b.lastChild.textContent=' Certeza? Essas fotos vão sumir';setTimeout(()=>{b.lastChild.textContent=' Tirar novamente';},3500);return;}
  confirma=0;b.lastChild.textContent=' Tirar novamente';fotos=[];versao++;est.carimbos=[];hist.length=0;est.sel=null;status('');mostrar('inicio');
});
addEventListener('pagehide',desligarCamera);

/* ===================== início ===================== */
montarEditorUI();
const FONTES_CARREGAR=['400 40px "Great Vibes"','italic 700 40px "Playfair Display"','700 40px Montserrat','500 20px Montserrat','700 40px Cinzel','700 40px "Dancing Script"'];
const prontas=Promise.all(CARIMBOS.map(k=>ICONES[k].decode().catch(()=>{}))).then(()=>Promise.all(FONTES_CARREGAR.map(f=>document.fonts?document.fonts.load(f):null).concat(Object.values(LOGOS).concat(Object.values(ICONES)).map(i=>i.decode().catch(()=>{}))))).catch(()=>{});
prontas.then(()=>{if($('#tela-inicio')?.classList.contains('ativa'))pintaModelos();if($('#tela-capa')?.classList.contains('ativa'))pintaAmostra();if($('#tela-editar')?.classList.contains('ativa'))render(true);});

const mf=location.hash.match(/^#folha([34])$/);
if(mf){
  N=+mf[1];
  document.body.innerHTML='<div id="folha" style="display:flex;flex-wrap:wrap;gap:22px;padding:22px;background:#07101F;width:1500px"></div>';
  const ex=Array.from({length:N},(_,i)=>{const c=mk(984,Math.round(984/ASP[N])),x=c.getContext('2d');const g=x.createLinearGradient(0,0,984,c.height);g.addColorStop(0,['#C9B7A2','#A9B8A0','#C7A9A2','#A9B5C4'][i]);g.addColorStop(1,['#6F5A48','#4E6150','#6E4E4A','#4E5A6E'][i]);x.fillStyle=g;x.fillRect(0,0,984,c.height);x.fillStyle='rgba(255,240,225,.75)';x.beginPath();x.ellipse(492,c.height*.58,150,180,0,0,6.283);x.fill();x.beginPath();x.ellipse(492,c.height*1.05,300,170,0,0,6.283);x.fill();return c;});
  prontas.then(()=>{ORDEM.forEach((k,i)=>{const c=mk(1,1);desenharTira(c,{papel:k,fotos:ex,n:N,titulo:i===0?'Virada das amigas':'',data:DATA,carimbos:i===1?[{k:'pomba',x:470,y:300,t:155,a:0},{k:'brilhos',x:120,y:720,t:155,a:0}]:[]});c.style.cssText='width:270px;box-shadow:0 10px 30px -14px rgba(0,0,0,.5)';$('#folha').appendChild(c);});});
}else mostrar(location.hash==='#modelos'?'inicio':'capa');
})();
