/* Екран «Скан»: камера з сіткою → Claude повертає координати ліній → застосунок звіряє їх з атласом → складає промт → Claude пише аналіз. */
if(window.Narr){
const $=i=>document.getElementById(i),TR=window.PALM_TR||{},N=window.Narr,H=N.host,M=window.PalmMap;
const t=(k,...v)=>(TR[k]||k).replace(/\{(\d)\}/g,(_,d)=>v[d]),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const KIND={heart:['Лінія серця','#ff6b6b'],head:['Лінія голови','#5db7ff'],life:['Лінія життя','#6fe08a'],fate:['Лінія долі','#e79bff'],sun:['Лінія Сонця','#ffc94d'],mercury:['Лінія Меркурія','#5fe0d0'],mars:['Лінія Марса','#a4f08c'],influence:['Лінія впливу','#b48bff'],girdle:['Пояс Венери','#ff9ecb'],intuition:['Лінія інтуїції','#e8e4ff'],solomon:['Кільце Соломона','#fff08a'],saturn:['Кільце Сатурна','#ffa25e'],lasciva:['Via Lasciva','#7ff0ff'],bracelets:['Браслети','#ffbf94'],bond:["Лінія зв'язку",'#ff9ecb'],travel:['Лінія подорожей','#9fd6ff'],accident:['Спадна лінія від Сатурна','#d9a0a0'],other:['Лінія без назви','#d8cfa8'],children:['Лінії дітей','#ffd0e4'],healer:['Лінії цілителя','#a8ffd8'],sister:['Сестринська лінія','#c3b4ff'],single:['Єдина поперечна складка','#ff8f6b']};
const HT={earth:'Земля',air:'Повітря',water:'Вода',fire:'Вогонь'},MODEL='claude-sonnet-5-6',FAST='claude-haiku-5-5',S=2.5,Q=3.6,FR=M.FR,W=FR.w*Q,HH=FR.h*Q,TILES=[];
for(const y of[25,106,187,268])for(const x of[0,90,180])TILES.push([x,y,90,81]);
document.title=t('Лінії долоні');
for(const[i,l]of[['galL','Фото з галереї'],['ring','Зняти'],['torch','Ліхтарик'],['again','Новий скан']])$(i).setAttribute('aria-label',t(l));
$('again').textContent='↻';$('kept').textContent=t('Прочитати збережену руку');
let BOOK=null,src=null,pts=null,palmW=0,FIN=null,THUMB=null,KNOT=null,R=null,shot=null,run=0,layer=0,abort=null;
const byId=id=>{for(const c of BOOK.chapters)for(const x of c.items)if(x.id==id)return x},zn=k=>byId('g-'+k).name;
const state=s=>{$('scan').dataset.st=s;$('vid').hidden=$('ov').hidden=s!='cam';$('cv').hidden=$('fx').hidden=s=='cam';$('deck').hidden=s!='cam';$('kept').hidden=s!='cam'||!kept();$('scan').classList.toggle('lit',s!='cam');if(s=='cam')try{fxClear()}catch{}$('again').hidden=s!='done'};
const hint=m=>{if($('hint').textContent!=m)$('hint').textContent=m};

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ——— Камера ——— */
const vid=$('vid'),ov=$('ov'),VW=120,VH=160,G0=[62,74,.235,0,1,1];
let stream=null,timer=0,fit=null,hold=0,best=null,lost=0,token=0,taking=false;
const grab=document.createElement('canvas');grab.width=VW;grab.height=VH;const gx=grab.getContext('2d',{willReadFrequently:true});
function frame(x,w,h){const a=vid.videoWidth,b=vid.videoHeight,k=Math.max(w/a,h/b);x.drawImage(vid,(w-a*k)/2,(h-b*k)/2,a*k,b*k)}
function stopCam(){token++;clearTimeout(timer);stream&&stream.getTracks().forEach(q=>q.stop());stream=null;vid.srcObject=null}
async function openCam(){
 stopCam();run++;abort&&abort.abort();N.stop();$('out').hidden=$('ask').hidden=true;state('cam');fit=null;hold=0;best=null;lost=0;taking=false;$('torch').style.visibility='hidden';live=null;overlay(false,0);const my=token;hint(t('Вмикаю камеру'));
 try{if(!navigator.mediaDevices)throw 0;
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false});
  if(my!=token){s.getTracks().forEach(q=>q.stop());return}
  stream=s;vid.srcObject=s;await vid.play();
 }catch(e){if(my!=token)return;stopCam();hint(t('Камера недоступна або не дозволена. Торкнись кола й обери фото.'));return}
 const c=stream.getVideoTracks()[0].getCapabilities?.()||{};$('torch').style.visibility=c.torch?'visible':'hidden';$('torch').setAttribute('aria-pressed',false);tick()}
/* рука, підлаштована під людину: 10 точок долоні й по чотири на кожен палець */
let live=null;
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function fingersFrom(F,T,to){ // F, T — виміряні пальці й великий палець; to — у координати атласу
 const o={};['index','middle','ring','little'].forEach((n,i)=>{const d=M.FG[n],b=to(F.base[i]),t=to(F.tip[i]);o[n]={b,t,k:blend(b,t,.37),j:blend(b,t,.69),w:d.w.slice(),near:1}});
 const d=M.FG.thumb,q=T&&T.tip?to(T.tip):d.t;if(dist(q,d.t)<75){const v=[q[0]-d.t[0],q[1]-d.t[1]];o.thumb={b:d.b,k:[d.k[0]+v[0]*.4,d.k[1]+v[1]*.4],j:[d.j[0]+v[0]*.72,d.j[1]+v[1]*.72],t:q,w:d.w.slice()}}else o.thumb=d;return o}
/* сітка: клітинки долоні тримаються складок, клітинки пальців — фаланг */
function handGrid(x,P,fing,f,o){const{rgb,lw=1.4,fine=true,lab=true,alpha=1}=o,L=(p,w,a)=>{x.lineWidth=w;x.strokeStyle=`rgba(${rgb},${a*alpha})`;x.beginPath();p.forEach(q=>x.lineTo(...q));x.stroke()},T=(a,b)=>P(...f.to(a,b));
 x.save();x.lineCap=x.lineJoin='round';x.save();x.beginPath();M.OUT.forEach(q=>x.lineTo(...T(...q)));x.closePath();x.clip();
 for(let i=0;i<=30;i++)if(fine||i%3==0)L(Array.from({length:19},(_,k)=>T(i*10,20+k*19)),i%3?lw*.55:lw,i%3?.16:.42);for(let j=2;j<=36;j++)if(fine||j%3==0)L(Array.from({length:16},(_,k)=>T(k*20,j*10)),j%3?lw*.55:lw,j%3?.16:.42);x.restore();
 for(const n in fing){const F=M.finger(fing[n]),p=(u,v)=>P(...F(u,v));if(fine)for(let v=.25;v<2.9;v+=.25)if(v%1)L([-1,-.5,0,.5,1].map(u=>p(u,v)),lw*.55,.16);for(const v of[0,1,2])L([-1,-.5,0,.5,1].map(u=>p(u,v)),lw*1.2,.55);for(const u of fine?[-.5,0,.5]:[0])L(Array.from({length:25},(_,k)=>p(u,k*.12)),lw*.55,u?.16:.32)}
 if(lab){x.fillStyle=`rgba(${rgb},.85)`;const u=dist(P(30,0),P(0,0));x.font=`600 ${Math.max(10,u*.26)}px system-ui`;x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++){const q=T(i*30+15,345);x.fillText(M.COLS[i],...q)}for(let j=2;j<12;j++)x.fillText(j+1,...(q=>[Math.min(q[0],x.canvas.width-16),q[1]])(T(278,j*30+15)))}
 x.restore()}
/* контур: один обрис руки без внутрішніх швів */
function handEdge(x,P,fing,f,col,w,glow){const c=handEdge.c||(handEdge.c=document.createElement('canvas'));if(c.width!=x.canvas.width||c.height!=x.canvas.height){c.width=x.canvas.width;c.height=x.canvas.height}const y=c.getContext('2d');y.globalCompositeOperation='source-over';y.clearRect(0,0,c.width,c.height);y.lineJoin='round';y.strokeStyle=y.fillStyle=col;y.lineWidth=w*2;
 const S0=[M.OUT.map(q=>P(...f.to(...q))),...Object.values(fing).map(v=>M.fingerOutline(v).map(q=>P(...q)))],each=k=>S0.forEach(p=>{y.beginPath();p.forEach(q=>y.lineTo(...q));y.closePath();y[k]()});
 each('stroke');y.globalCompositeOperation='destination-out';each('fill');x.save();x.shadowColor=col;x.shadowBlur=glow;x.drawImage(c,0,0);x.drawImage(c,0,0);x.restore()}
function overlay(ok,done){
 const w=ov.width=ov.clientWidth*2||780,h=ov.height=ov.clientHeight*2||1040,k=w/VW,x=ov.getContext('2d'),p=fit?fit.p:G0,A=affine(CAN,FITCAN.map(q=>place2(p,...q)));if(!A)return;const P=(a,b)=>ap(A,[a,b]).map(v=>v*k),f=M.fit(live?live.marks:{}),fing=live?live.fing:M.FG,col=ok?'#8ff0c4':'#f3cf7a';
 handGrid(x,P,fing,f,{rgb:ok?'143,240,196':'243,207,122',lab:!!live,fine:true});handEdge(x,P,fing,f,col,2.2,22);
 for(const n in fing){const q=P(...fing[n].t);spark(x,q[0],q[1],9+4*Math.sin(Date.now()/260+q[0]),col)}
 $('prog').style.strokeDashoffset=100-Math.min(1,done)*100}
function spark(x,a,b,r,c){x.save();x.translate(a,b);x.fillStyle=c;x.shadowColor=c;x.shadowBlur=r*1.6;x.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,z=i%2?r*.18:r;x.lineTo(Math.cos(q)*z,Math.sin(q)*z)}x.closePath();x.fill();x.restore()}
function sharp(){const c=sharp.c||(sharp.c=Object.assign(document.createElement('canvas'),{width:180,height:180})),x=c.getContext('2d',{willReadFrequently:true}),q=place2(fit.p,150,170),a=vid.videoWidth,b=vid.videoHeight,k=Math.max(VW/a,VH/b);
 x.drawImage(vid,(q[0]-(VW-a*k)/2)/k-90,(q[1]-(VH-b*k)/2)/k-90,180,180,0,0,180,180);const d=x.getImageData(0,0,180,180).data;let s=0;for(let i=4;i<d.length-724;i+=8)s+=Math.abs(2*d[i+1]-d[i-3]-d[i+5])+Math.abs(d[i+1]-d[i+721]);return s}
function still(){const k=Math.min(1,1600/Math.max(vid.videoWidth,vid.videoHeight)),h=Math.round(Math.min(vid.videoHeight,vid.videoWidth*4/3)*k),c=document.createElement('canvas');c.height=h;c.width=h*3/4|0;frame(c.getContext('2d'),c.width,h);return c}
function tick(){
 if(!stream||taking)return;let msg=t('Поклади долоню в контур'),ok=false;
 if(vid.videoWidth){
  frame(gx,VW,VH);const d=gx.getImageData(0,0,VW,VH).data,c=fit?place2(fit.p,150,170):place2(G0,150,170);
  const K=skinMask(d,VW,VH,[c[0]/VW,c[1]/VH,.1]);
  if(K){const old=fit,A=soft(K,2);
   const f=old?climb(A,old.p,[10,10,.06,.08,.04],10):fitHand(K,[G0,[VW-G0[0],...G0.slice(1,5),-1],...photoStarts(K).filter(p=>Math.abs(p[3])<.6)]),q=fitScore(soft(K,1),f.p),size=f.p[2]*540/VH;
   const move=old&&old.p[5]==f.p[5]?Math.hypot(f.p[0]-old.p[0],f.p[1]-old.p[1])+Math.abs(f.p[2]-old.p[2])*200:99;
   const bx=[[145,-185],[72,45],[258,120],[146,297]].map(p=>place2(f.p,...p)),cut=bx.some(p=>p[0]<0||p[1]<0||p[0]>VW||p[1]>VH);
   if(q.i>(old?.57:.66)&&q.o<.27&&size>.35&&size<1.3){fit=f;f.K=K;lost=0;
    if(K.luma<70)msg=t('Темно. Додай світла');else if(K.luma>232)msg=t('Надто яскраво');else if(cut||size>1.02)msg=t('Відсунь телефон трохи далі');else if(size<.62)msg=t('Піднеси телефон ближче');else if(Math.abs(f.p[3])>.55)msg=t('Вирівняй руку: пальці вгору');else if(move>4)msg=t('Тримай рівно');else{ok=true;msg=t('Не рухай, сканую')}
   }else{if(++lost>2){fit=null;lost=0}msg=K.luma<55?t('Темно. Додай світла'):q.o>.45?t('Фон зливається з рукою. Зміни фон'):t('Розкрий долоню всередині контуру')}}
 }
 if(ok){hold++;const s=sharp();if(!best||s>best.s)best={s,c:still(),p:fit.p}}else{hold=Math.max(0,hold-2);if(!hold)best=null}
 if(fit&&fit.K){const F=measureFingers(fit.K,fit.p),A=F&&affine(FITCAN.map(q=>place2(fit.p,...q)),CAN);if(A){const to=q=>ap(A,q),T=measureThumb(fit.K,fit.p,F),n={fing:fingersFrom(F,T,to),marks:{web1:to(F.web[0]),web2:to(F.web[1]),web3:to(F.web[2])}},I=affine(CAN,FITCAN.map(q=>place2(fit.p,...q))),Z=fit.K;widths(n.fing,(x,y)=>{const q=ap(I,[x,y]),a=q[0]|0,b=q[1]|0;return a>=0&&b>=0&&a<Z.w&&b<Z.h&&Z.l[b*Z.w+a]});
  if(live){for(const k in n.marks)n.marks[k]=blend(live.marks[k],n.marks[k],.7);for(const k in n.fing)for(const q of['b','k','j','t'])n.fing[k]={...n.fing[k],[q]:blend(live.fing[k][q],n.fing[k][q],.7)}}live=n}}else live=null;
 hint(msg);overlay(ok,hold/8);
 if(hold>=8){shoot(best);return}
 timer=setTimeout(tick,110)}
async function photo(){ // фото з матриці: у кілька разів детальніше за кадр відео
 const tr=stream&&stream.getVideoTracks()[0];if(!tr||!window.ImageCapture)return null;
 try{const ic=new ImageCapture(tr);let big={};try{const c=await Promise.race([ic.getPhotoCapabilities(),new Promise(z=>setTimeout(z,1500))]);if(c&&c.imageHeight&&c.imageHeight.max)big={imageHeight:c.imageHeight.max,imageWidth:c.imageWidth.max}}catch{}
  const shotP=ic.takePhoto(big).catch(()=>ic.takePhoto()),bl=await Promise.race([shotP,new Promise((_,n)=>setTimeout(()=>n(0),8000))]),im=await createImageBitmap(bl);
  const W=im.width,h=im.height,cw=Math.min(W,h*3/4),ch=cw*4/3,k=Math.min(1,4400/ch),c=document.createElement('canvas');c.width=cw*k|0;c.height=ch*k|0;c.getContext('2d').drawImage(im,(W-cw)/2,(h-ch)/2,cw,ch,0,0,c.width,c.height);im.close();return c.height>1100?c:null}catch{return null}}
async function shoot(b){if(taking)return;taking=true;clearTimeout(timer);hint(t('Не рухай: роблю чітке фото'));
 const f=b?b.c:still(),p=b?b.p:fit?fit.p:G0,my=token,big=await photo();if(my!=token||!stream)return;stopCam();taking=false;navigator.vibrate?.(60);
 const k=160/VH,from=[p[0]*k,p[1]*k,p[2]*k,p[3],p[4],p[5]];
 let c=big||f,q=autoPoints(c,from);if(!q&&big){c=f;q=autoPoints(f,from)}
 if(!q){c=big||f;palmW=0;q=[...FITCAN,[145,-185]].map(a=>{const z=place2(p,...a);return[z[0]/VW,z[1]/VH]})} // руку не розпізнано: довіряємо контуру, у який її поклали
 go(c,q)}
$('ring').onclick=()=>stream&&vid.videoWidth?shoot(null):$('file').click();
$('torch').onclick=async()=>{const on=$('torch').getAttribute('aria-pressed')!='true';try{await stream.getVideoTracks()[0].applyConstraints({advanced:[{torch:on}]});$('torch').setAttribute('aria-pressed',on)}catch{$('torch').style.visibility='hidden'}};
$('again').onclick=e=>{e.stopPropagation();openCam()};
document.addEventListener('visibilitychange',()=>{if($('scan').dataset.st!='cam')return;if(document.hidden)stopCam();else if(!stream&&!taking)openCam()});
addEventListener('pagehide',()=>{run++;abort&&abort.abort();stopCam()});
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f),im=new Image;im.src=url;
 try{await im.decode()}catch{URL.revokeObjectURL(url);hint(t('Цей формат не відкрився. Обери JPG або PNG.'));return}
 const k=Math.min(1,4400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
 const q=autoPoints(c);if(!q){clearTimeout(timer);if(stream)timer=setTimeout(tick,3500);hint(t('Руку на фото не розпізнано. Розкрий долоню, пальці нарізно, фон однотонний.'));return}stopCam();go(c,q)};
const small=(c,m)=>{const k=m/Math.max(c.width,c.height),o=document.createElement('canvas');o.width=c.width*k|0;o.height=c.height*k|0;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,o.width,o.height);return x.getImageData(0,0,o.width,o.height)};
function autoPoints(c,st){palmW=0;FIN=THUMB=KNOT=null;const d=small(c,160),K=skinMask(d.data,d.width,d.height);if(!K)return null;const f=fitHand(K,st?[st,...photoStarts(K)]:photoStarts(K));if(!(f.i>.65&&f.o<.25))return null;palmW=palmWidth(K,f.p)/K.w;readFingers(c,f.p,d.width);return anchors(K,f.p).map(p=>p.map(v=>Math.max(0,Math.min(1,v))))}
function readFingers(c,p,w0){const d=small(c,260),k=d.width/w0,K=skinMask(d.data,d.width,d.height);if(!K)return;
 const q=climb(soft(K,1),[p[0]*k,p[1]*k,p[2]*k,p[3],p[4],p[5]],[8,8,.04,.05,.03],12).p;FIN=measureFingers(K,q);THUMB=measureThumb(K,q,FIN);
 if(FIN){FIN.k=d.width;const h=small(c,1000),B=skinMask(h.data,h.width,h.height),s=h.width/d.width,up=v=>v.map(a=>[a[0]*s,a[1]*s]);if(B)KNOT=measureKnots(B,{base:up(FIN.base),tip:up(FIN.tip)})}}

/* ——— Підготовка знімка ——— */
const QPOLY=[[72,45],[172,35],[222,48],[255,90],[250,175],[236,250],[215,310],[105,320],[80,290],[60,245],[60,200],[75,160],[80,120]];
function draw(c,m,s,ox=0,oy=0,bare){const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);if(!bare){x.fillStyle='#0b0812';x.fillRect(0,0,c.width,c.height)}x.setTransform(m[0]*s,m[3]*s,m[1]*s,m[4]*s,(m[2]-ox)*s,(m[5]-oy)*s);x.imageSmoothingQuality='high';x.drawImage(src,0,0);x.setTransform(1,0,0,1,0,0);return x}
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function quality(m,px){const d=draw(mk(PW,PH),m,1).getImageData(0,0,PW,PH).data,y=new Float32Array(PW*PH);for(let i=0;i<y.length;i++)y[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 const b=blur(y,7),v=[];for(let i=0;i<b.length;i+=3)if(inPoly(QPOLY,i%PW,i/PW|0))v.push(b[i]);v.sort((p,q)=>p-q);const hi=v[v.length*.75|0]||1,shade=v[v.length*.06|0]/hi,W=PW*3,h=PH*3,e=draw(mk(W,h),m,3).getImageData(0,0,W,h).data;
 let s=0,n=0;for(let Y=6;Y<h-6;Y+=2)for(let X=6;X<W-6;X+=2){if(!inPoly(QPOLY,X/3,Y/3))continue;const i=(Y*W+X)*4+1,q=(e[i]*4+e[i-4]+e[i+4]+e[i-W*4]+e[i+W*4])/8,o=(e[i-20]+e[i+20]+e[i-W*20]+e[i+W*20])/4;s+=Math.abs(q-o);n++}
 return{shade:shade<.5,soft:s/n/hi*100<.5||px<380,dark:hi<70}}
const blue=m=>{const d=draw(mk(PW,PH),m,1).getImageData(0,0,PW,PH).data,g=new Float32Array(PW*PH);for(let i=0;i<g.length;i++)g[i]=d[i*4+2];return g};
function handShape(a,inv0){const base=ap(inv0,[145,42]),palm=dist(base,a[2]),fin=dist(base,a[3])/palm,wid=(palmW?palmW*src.width:dist(ap(inv0,[74,140]),ap(inv0,[254,140])))/palm,f=[];
 if(FIN){const q=FIN.ratio,b=(n,v,s,l)=>v<s?f.push(`p-${n}-short`):v>l&&f.push(`p-${n}-long`);b('index',q[0]/q[2],.88,1.03);b('ring',q[2]/q[0],.97,1.12);b('middle',fin,.64,.86);b('little',q[3]/q[2],.63,.8);const G=FIN.gap,i=G.indexOf(Math.max(...G)),o=[...G].sort((x,y)=>y-x);if(o[0]>11&&o[0]>o[1]*1.4)f.push('p-gap-'+(i+1))}
 if(THUMB){if(THUMB.index>1.02)f.push('p-thumb-long');else if(THUMB.index&&THUMB.index<.68)f.push('p-thumb-short');if(THUMB.bend>25&&THUMB.bend<60)f.push('p-thumb-supple')}
 if(KNOT)KNOT>1.08?f.push('p-knotty'):KNOT<.96&&f.push('p-smooth');
 return{wid,fin,type:wid>=.72?(fin<.82?'earth':'air'):(fin<.82?'fire':'water'),fingers:f}}
function go(c,q){src=c;pts=q;run++;state('work');$('out').hidden=$('ask').hidden=true;$('cv').width=FR.w*S;$('cv').height=FR.h*S;fxClear();hint(t('Вирівнюю долоню під сітку'));const my=run;setTimeout(()=>{if(my==run)prepare(my)},60)}
/* усе, крім руки, зафарбовуємо ще до показу й відправлення: кімната нікому не потрібна */
function clear(inv0,fing){const z=small(src,420),K=skinMask(z.data,z.width,z.height),w=z.width,h=z.height,c=mk(w,h),x=c.getContext('2d'),k=w/src.width;x.fillStyle=x.strokeStyle='#fff';
 if(K){const A=new Uint8Array(w*h);const reg=(gr,ex)=>{const e=mk(w,h),y=e.getContext('2d',{willReadFrequently:true});y.fillStyle='#fff';for(const n in fing){const f=fing[n],l=dist(f.j,f.t)||1,g={...f,shape:'round',t:[f.t[0]+(f.t[0]-f.j[0])/l*ex,f.t[1]+(f.t[1]-f.j[1])/l*ex],w:f.w.map(v=>v*gr)};y.beginPath();M.fingerOutline(g).forEach(q=>{const v=ap(inv0,q);y.lineTo(v[0]*k,v[1]*k)});y.closePath();y.fill()}return y.getImageData(0,0,w,h).data},wide=reg(1.45,9),core=shot.fing?reg(.88,-3):null;
  for(let i=0;i<w*h;i++)A[i]=K.m[i]>.5||(wide[i*4+3]>9&&K.l[i])||core&&core[i*4+3]>200?1:0; // лише сама рука: пляма, зв'язана з долонею, без дірок усередині
  const flood=(st,v,to)=>{while(st.length){const i=st.pop();if(A[i]!=v)continue;A[i]=to;const X=i%w;if(X)st.push(i-1);if(X<w-1)st.push(i+1);if(i>=w)st.push(i-w);if(i<w*(h-1))st.push(i+w)}},st=[];
  for(const q of[[150,190],[130,150],[180,170],[100,240],[200,230]]){const v=ap(inv0,q);const i=(v[1]*k|0)*w+(v[0]*k|0);if(i>=0&&i<w*h)st.push(i)}flood(st,1,2);const B=[];for(let i=0;i<w*h;i++){if(A[i]==1)A[i]=0;const X=i%w;if(i<w||i>=w*(h-1)||!X||X==w-1)B.push(i)}flood(B,0,3);
  const im=x.createImageData(w,h);for(let i=0;i<w*h;i++)if(A[i]!=3)im.data[i*4+3]=255;const b=mk(w,h);b.getContext('2d').putImageData(im,0,0);x.drawImage(b,0,0);for(let a=0;a<12;a++)x.drawImage(b,Math.cos(a*Math.PI/6)*w*.004,Math.sin(a*Math.PI/6)*w*.004)}
 x.beginPath();PALM.forEach(q=>{const v=ap(inv0,q);x.lineTo(v[0]*k,v[1]*k)});x.closePath();x.fill();
 const o=mk(src.width,src.height),y=o.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,o.width,o.height);y.globalCompositeOperation='source-in';y.drawImage(src,0,0);src=o}
function prepare(my){
 const a=pts.map(p=>[p[0]*src.width,p[1]*src.height]),inv0=affine(CAN,a.slice(0,3));let m=affine(a.slice(0,3),CAN);
 if(!m||!inv0||Math.abs(inv0[0]*inv0[4]-inv0[1]*inv0[3])<.02)return fail(t('Руку на фото не розпізнано. Розкрий долоню, пальці нарізно, фон однотонний.'));
 const shape=handShape(a,inv0);if(shape.wid<.45||shape.wid>1.3)return fail(t('Руку на фото не розпізнано. Розкрий долоню, пальці нарізно, фон однотонний.'));
 const pose=findPose(creaseMap(blue(m)));const inv=affine(CAN,CAN.map(p=>ap(inv0,posed(pose,p))));m=affine(CAN.map(p=>ap(inv0,posed(pose,p))),CAN);
 const marks={};if(FIN){const k=src.width/FIN.k;FIN.web.forEach((w,i)=>{marks['web'+(i+1)]=ap(m,[w[0]*k,w[1]*k])})}
 shot={m,inv,shape,marks,q:quality(m,dist(a[0],a[2])),crease:creaseMap(blue(m)),base:mk(FR.w*S,FR.h*S)};{const k=FIN&&src.width/FIN.k,to=q=>ap(m,[q[0]*k,q[1]*k]);shot.fing=FIN?fingersFrom(FIN,THUMB,to):null}clear(inv,shot.fing||M.FG);draw(shot.base,m,S,FR.x,FR.y,true);shot.night=night(shot.base);
 {const z=small(src,900),K={w:z.width,h:z.height,l:new Uint8Array(z.width*z.height)};for(let i=0;i<K.l.length;i++)K.l[i]=z.data[i*4+3]>200?1:0;shot.mask=K}
 shot.fing=shot.fing||{...M.FG};widths(shot.fing);
R=null;layer=0;paint();
 const w=shot.q,why=[w.dark&&t('Темно: додай світла.'),w.shade&&t('На долоні тінь від телефона.'),w.soft&&t('Знімок м’який: дрібних ліній не видно.')].filter(Boolean);
 if(why.length)return ask(why.join(' '),[[t('Перезняти'),openCam,1],[t('Читати так'),()=>start(my)]]);
 start(my)}
/* ширина пальця за маскою: сітка йде по справжніх краях */
const solid=(x,y)=>{const q=ap(shot.inv,[x,y]),k=shot.mask.w/src.width,a=q[0]*k|0,b=q[1]*k|0;return a>=0&&b>=0&&a<shot.mask.w&&b<shot.mask.h&&shot.mask.l[b*shot.mask.w+a]};
function widths(F,sol=solid){for(const n in F){const f=F[n]={...F[n],w:F[n].w.slice()},d=M.FG[n],near=(n=='thumb'?1.3:1.14);
  const mid=(c,u,v,w)=>{const l=dist(u,v)||1,nx=-(v[1]-u[1])/l,ny=(v[0]-u[0])/l;if(!sol(...c))for(const o of[4,-4,8,-8,12,-12])if(sol(c[0]+nx*o,c[1]+ny*o)){c=[c[0]+nx*o,c[1]+ny*o];break}if(!sol(...c))return null;const top=w*near*1.5;let a=0,b=0;while(a<top&&sol(c[0]+nx*a,c[1]+ny*a))a+=.5;while(b<top&&sol(c[0]-nx*b,c[1]-ny*b))b+=.5;
   if(a+b>w*near*2.1){/* пальці торкаються: чужий край не рахуємо */if(Math.min(a,b)<w*1.1){const h=Math.min(a,b);a=a<b?h:Math.max(h,2*w-h);b=a==h?Math.max(h,2*w-h):h}else return null}return{h:(a+b)/2,c:[c[0]+nx*(a-b)/2,c[1]+ny*(a-b)/2]}};
  for(let z=0;z<2;z++){let q=mid(f.k,f.b,f.j,d.w[1]);if(q&&q.h>d.w[1]*.6){f.k=q.c;f.w[1]=q.h}q=mid(f.j,f.k,f.t,d.w[2]);if(q&&q.h>d.w[2]*.6){f.j=q.c;f.w[2]=q.h}}
  if(!f.seen){const c=mid(blend(f.j,f.t,.5),f.j,f.t,d.w[2]),to=c?[f.j[0]+(c.c[0]-f.j[0])*2,f.j[1]+(c.c[1]-f.j[1])*2]:f.t,L=dist(f.j,f.t)||1,l=dist(f.j,to)||1,ux=(to[0]-f.j[0])/l,uy=(to[1]-f.j[1])/l;let e=0,miss=0;for(let z=0;z<L*1.5&&miss<6;z+=.5)if(sol(f.j[0]+ux*z,f.j[1]+uy*z)){e=z;miss=0}else miss+=.5;if(e>L*.4)f.t=[f.j[0]+ux*e,f.j[1]+uy*e]}
  f.w[0]=Math.min(d.w[0]*1.25,Math.max(d.w[0]*.8,f.w[1]*1.06));f.w[3]=f.w[2]*.8}}
/* нічний знімок: рука світиться з темряви */
function night(b){const c=mk(b.width,b.height),x=c.getContext('2d');x.drawImage(b,0,0);x.globalCompositeOperation='color';x.fillStyle='rgba(96,82,150,.62)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='multiply';x.fillStyle='#a9a0c8';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='overlay';const g=x.createRadialGradient(c.width*.62,c.height*.68,40,c.width*.62,c.height*.68,c.width*.6);g.addColorStop(0,'rgba(255,206,130,.42)');g.addColorStop(1,'rgba(14,8,44,.5)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(b,0,0);return c}
function fail(msg){openCam();const my=token;setTimeout(()=>{if(my==token)hint(msg)},50);clearTimeout(timer);timer=setTimeout(tick,3500)}
function ask(msg,opts){state('done');hint('');$('ask').hidden=false;$('ask').innerHTML=`<p>${esc(msg)}</p><div>${opts.map((o,i)=>`<button data-i="${i}" class="${o[2]?'main':''}">${esc(o[0])}</button>`).join('')}</div>`;$('ask').onclick=e=>{const b=e.target.closest('[data-i]');if(b){$('ask').hidden=true;opts[b.dataset.i][1]()}}}

/* ——— Крок 1. Кожен квадрат сітки збільшуємо й читаємо окремо, пальці теж окремо, потім збираємо лінії ——— */
const jpg=c=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:c.toDataURL('image/jpeg',.9).split(',')[1]}});
/* місцевий контраст: тонкі складки видно і в тіні, і на світлі */
function relief(c,rad){const x=c.getContext('2d',{willReadFrequently:true}),w=c.width,h=c.height,im=x.getImageData(0,0,w,h),d=im.data,N=(w+1)*(h+1),A=new Float64Array(N),B=new Float64Array(N);
 for(let y=0;y<h;y++){let a=0,q=0;for(let X=0;X<w;X++){const i=(y*w+X)*4,v=d[i]*.2+d[i+1]*.5+d[i+2]*.3,j=(y+1)*(w+1)+X+1;a+=v;q+=v*v;A[j]=A[j-w-1]+a;B[j]=B[j-w-1]+q}}
 for(let y=0;y<h;y++){const e=Math.max(0,y-rad),f=Math.min(h,y+rad+1);for(let X=0;X<w;X++){const l=Math.max(0,X-rad),r=Math.min(w,X+rad+1),n=(r-l)*(f-e),g=I=>(I[f*(w+1)+r]-I[e*(w+1)+r]-I[f*(w+1)+l]+I[e*(w+1)+l])/n,m=g(A),sd=Math.sqrt(Math.max(0,g(B)-m*m)),i=(y*w+X)*4,v=d[i]*.2+d[i+1]*.5+d[i+2]*.3;if(m<45||v<24)continue;const k=Math.max(.35,Math.min(1.9,(m*.6+(v>0?52:0)+(v-m)*Math.min(3.2,30/(sd+4)))/(v+1)));d[i]*=k;d[i+1]*=k;d[i+2]*=k}}x.putImageData(im,0,0);return c}
function ruler(c,ox,oy,k,step,lines){ // підписи — пікселі знімка цілої руки
 const x=c.getContext('2d'),w=c.width/k,h=c.height/k;x.save();x.textBaseline='top';x.fillStyle='rgba(0,255,255,.95)';for(let X=Math.ceil(ox/50)*50;X<ox+w;X+=50)for(let Y=Math.ceil(oy/50)*50;Y<oy+h;Y+=50)x.fillRect((X-ox)*k-1.5,(Y-oy)*k-1.5,3,3);
 if(lines){x.strokeStyle='rgba(0,255,255,.33)';x.lineWidth=1;for(let X=Math.ceil(ox/100)*100;X<=ox+w;X+=100){x.beginPath();x.moveTo((X-ox)*k,0);x.lineTo((X-ox)*k,c.height);x.stroke()}for(let Y=Math.ceil(oy/100)*100;Y<=oy+h;Y+=100){x.beginPath();x.moveTo(0,(Y-oy)*k);x.lineTo(c.width,(Y-oy)*k);x.stroke()}}
 x.font='bold 18px monospace';const lab=(s,u,v)=>{x.fillStyle='#000';x.fillRect(u,v,s.length*11+6,20);x.fillStyle='#0ff';x.fillText(s,u+3,v+1)};
 for(let X=Math.ceil(ox/step)*step;X<ox+w-15;X+=step)lab('x'+X,(X-ox)*k+2,0);for(let Y=Math.ceil((oy+12)/step)*step;Y<oy+h-8;Y+=step)lab('y'+Y,0,(Y-oy)*k+2);x.restore();return c}
/* частина знімка: межі в координатах атласу, k — збільшення відносно спільного знімка */
function part(X,Y,w,h,k,step,o={}){const c=mk(Math.round(w*Q*k),Math.round(h*Q*k));draw(c,shot.m,Q*k,X,Y);if(o.relief)relief(c,o.relief);return ruler(c,(X-FR.x)*Q,(Y-FR.y)*Q,k,step,o.lines)}
const pt={type:'array',items:{type:'integer'}},path={type:'array',items:pt},obj=(p,r)=>({type:'object',properties:p,required:r||Object.keys(p),additionalProperties:false}),sure={type:'string',enum:['clear','faint']},one=e=>({type:'string',enum:e});
const COORD=`All coordinates are [x, y] in pixels of one shared picture of the whole hand (${W}x${HH} px, fingers up, thumb on the LEFT). The cyan labels and dots printed on every image give these shared coordinates: dots every 50 px. Dots, lines and labels are an overlay, not skin.`;
const S_TILE=obj({creases:{type:'array',items:obj({points:path,strength:sure,note:one(['plain','forks','broken','island','chained'])})},signs:{type:'array',items:obj({type:one(['star','cross','square','triangle','grille','circle','spot','fish','tassel']),at:pt,certainty:sure})}});
const P_TILE=(n,box)=>`This is one enlarged square of a human palm (square ${n}); contrast is boosted. ${COORD}
The square itself covers x ${box[0]}-${box[2]}, y ${box[1]}-${box[3]}; the rest is margin for context.

Trace EVERY crease you can see here: long lines, short lines, thin verticals, small arcs and rings, diagonal links. Go over the square systematically, left to right and top to bottom. Do not name or interpret them and do not guess what a palm should look like.
- One entry per crease, 3 to 9 points placed ON the crease from one end to the other, including the part in the margin. Pass straight through crossings.
- If a crease splits, give each arm its own entry that starts at the split.
- strength: "clear" for an obvious crease, "faint" for a thin but real one. Leave out the fine parallel skin ridges and evenly repeated wrinkles, shadows and the outline of the hand.
- note: "island" only if the crease splits and rejoins, "broken" only if it stops and a new piece continues.
- signs: small separate marks made of real creases. A simple crossing of long lines is not a sign.`;
const FN=['thumb','index','middle','ring','little'];
const S_FING=obj({fingers:{type:'array',items:obj({name:one(FN),base:pt,knuckle:pt,joint:pt,tip:pt,tipShape:one(['pointed','conic','round','square','spatulate','unclear']),joints:one(['smooth','knotty','unclear']),lean:one(['straight','towards_thumb','towards_little','unclear'])})}});
const P_FING=`This is the finger half of a human hand. ${COORD}
For each finger that is visible give the centre of these places, in the middle of the finger's width: base = the crease where the finger meets the palm; knuckle = the lower finger crease (middle joint); joint = the upper finger crease (nearest the nail); tip = the very end of the finger. For the thumb: base = where it leaves the palm, knuckle = its lower crease or bend, joint = its upper crease, tip = its end.
tipShape: pointed = narrows to a point; conic = clearly tapers and rounds; round = an even half circle; square = width holds to a nearly flat end; spatulate = widens towards the end. A nail that shows past the skin does not count. joints: knotty if joints are clearly wider than the parts between them. lean: which way the finger curves.`;
const S_JOIN=obj({usable:{type:'boolean'},landmarks:{type:'array',items:obj({name:one(Object.keys(M.LM)),at:pt})},
 lines:{type:'array',items:obj({kind:one(Object.keys(KIND)),certainty:sure,points:path,branches:{type:'array',items:path},gaps:{type:'array',items:path},islands:path,chained:{type:'boolean'}})},
 signs:{type:'array',items:obj({type:one(['star','cross','square','triangle','grille','circle','spot','fish','tassel']),at:pt,certainty:sure})}});
const P_JOIN=segs=>`You assemble the line map of a human palm for a palmistry app. Do not interpret anything. Image 1 is the whole hand, image 2 is the palm with boosted contrast. ${COORD}

The palm was cut into enlarged squares and each was traced separately. Below are the creases found, with their square. The same crease usually appears in several neighbouring squares: join such pieces into one line. Check every join against the images.

${segs}

Return:
landmarks, on the skin outline (leave out any you cannot see): web1, web2, web3 = the lowest point of the gap between index-middle, middle-ring, ring-little; heartEdge = palm edge on the little-finger side where the heart line begins; lifeEdge = palm edge on the thumb side where the life line begins; wristThumb and wristLittle = the ends of the top wrist crease.

lines: every joined crease, 4 to 14 points from its true start to its true end. In palmistry the zone where a line starts and ends decides its meaning, so follow each line to the very end, even if it goes somewhere unusual. Judge by continuity of direction and depth, not by where a textbook line should go: a fate line may end under the index, middle or ring finger, and a heart line may be short.
- heart: from the little-finger edge, under the fingers. head: from between thumb and index, across the palm. life: around the thumb. single: only if one crease replaces both heart and head.
- fate: the long line rising from the lower or middle palm towards the fingers. sun: rising to the ring finger. mercury: diagonal towards the little finger.
- solomon: an arc or diagonal ring under the index finger; there may be two or three, one entry each. saturn: arc under the middle finger. girdle: arc above the heart line under middle and ring.
- mars: inner arc beside the life line. influence: from the outer lower palm to the fate line. intuition: curve on the little-finger side. accident: from the middle finger down to the life line. lasciva: low across the base. bracelets: wrist creases. bond: short horizontals on the edge under the little finger. children: fine verticals on them. healer: three or more fine verticals under the little finger. travel: horizontals on the lower outer edge. sister: long companion of a main line.
- other: any real crease longer than about 90 px that fits none of these, such as a vertical between two fingers. Do not drop such lines and do not force a name on them. At most 14 of these, the clearest first.
- branches: each fork or offshoot as its own path from the point where it leaves the line. gaps: [end of one piece, start of the next] where the crease is truly broken. islands: centres where it splits and rejoins. A crossing is not a break, a fork is not an island.
signs: keep only those you can confirm in the images.
certainty: "clear" or "faint". usable is false only if this is not a palm or no creases can be seen.`;
const textOf=r=>(r.content||[]).filter(b=>b.type=='text').map(b=>b.text).join('\n').trim();
const okPt=p=>Array.isArray(p)&&p.length>1&&p.slice(0,2).every(Number.isFinite)&&p[0]>=-20&&p[0]<=W+20&&p[1]>=-20&&p[1]<=HH+20,cv1=p=>[p[0]/Q+FR.x,p[1]/Q+FR.y],cvP=l=>(Array.isArray(l)?l:[]).filter(okPt).map(cv1);
/* точки Claude приблизні: підтягуємо їх до найближчої справжньої складки, не далі ніж на 4 одиниці */
function snap(p){if(M.len(p)<55)return p;try{const C=shot.crease,g=trace(C,p,4),o=trace(C,p,0),a=v=>v.reduce((x,y)=>x+y,0)/v.length;return a(g.r)>a(o.r)+.02?g.path.map((q,i)=>i<2||i>g.path.length-3?q:[(g.path[i-1][0]+q[0]+g.path[i+1][0])/3,(g.path[i-1][1]+q[1]+g.path[i+1][1])/3]):p}catch{return p}}
function parse(j){const marks={...shot.marks};for(const l of j.landmarks||[])if(M.LM[l.name]&&okPt(l.at))marks[l.name]=cv1(l.at);
 const L=[];for(const l of j.lines||[]){if(!KIND[l.kind])continue;let p=cvP(l.points);if(p.length<2||M.len(p)<(['bond','children','healer','travel'].includes(l.kind)?5:14))continue;
  L.push({kind:l.kind,px:snap(p),bpx:(l.branches||[]).map(cvP).filter(b=>b.length>1),gpx:(l.gaps||[]).map(cvP).filter(b=>b.length>1),ipx:cvP(l.islands),chained:!!l.chained,weak:l.certainty!='clear'})}
 const G=(j.signs||[]).filter(s=>okPt(s.at)).map(s=>({t:s.type,p:cv1(s.at),weak:s.certainty!='clear'}));return build(L,G,marks,true,shot.fl)}

/* ——— Крок 2. Звірка з атласом: на пристрої, без ШІ ——— */
/* пальці: довжини міряємо на самому фото, бо вирівняна карта їх спотворює */
function handFingers(list){const F={};for(const k in shot.fing)F[k]={...shot.fing[k]};let seen=0;
 for(const v of list||[]){const d=M.FG[v.name];if(!d||![v.base,v.knuckle,v.joint,v.tip].every(okPt))continue;const[b,k,j,q]=[v.base,v.knuckle,v.joint,v.tip].map(cv1);if(dist(b,q)<dist(d.b,d.t)*.5||dist(b,q)>dist(d.b,d.t)*1.6||dist(q,d.t)>95)continue;seen++;F[v.name]={...F[v.name],b,k,j,t:q,w:d.w.slice(),shape:v.tipShape=='unclear'?null:v.tipShape,lean:v.lean,joints:v.joints,seen:1}}
 if(seen)widths(F);shot.fing=F;
 const px=q=>ap(shot.inv,q),l=(a,b)=>dist(px(a),px(b)),info={},N=['index','middle','ring','little'];for(const n in F){const f=F[n],a=[l(f.b,f.k),l(f.k,f.j),l(f.j,f.t)],q=a[0]+a[1]+a[2];info[n]={len:q,ph:a.map(v=>v/q),shape:f.shape,lean:f.lean,joints:f.joints,seen:f.seen}}
 const ids=new Set(shot.shape.fingers);if(N.every(n=>F[n].seen)){for(const i of[...ids])if(/^p-(index|middle|ring|little)-|^p-knotty|^p-smooth/.test(i))ids.delete(i);
  const b=(n,v,s0,l0)=>v<s0?ids.add(`p-${n}-short`):v>l0&&ids.add(`p-${n}-long`);b('index',info.index.len/info.ring.len,.88,1.03);b('ring',info.ring.len/info.index.len,.97,1.14);b('little',info.little.len/info.ring.len,.63,.8);
  const sh=N.map(n=>info[n].shape).filter(Boolean),top=['pointed','conic','square','spatulate'].find(q=>sh.filter(v=>v==q).length>=3);if(top)ids.add('p-tip-'+top);
  const kn=N.map(n=>info[n].joints);if(kn.filter(v=>v=='knotty').length>=3)ids.add('p-knotty');else if(kn.filter(v=>v=='smooth').length==4)ids.add('p-smooth');
  const av=[0,1,2].map(i=>N.reduce((q,n)=>q+info[n].ph[i],0)/4);if(av[2]>.375)ids.add('p-phal-top');else if(av[1]>.355)ids.add('p-phal-mid');else if(av[0]>.415)ids.add('p-phal-base')}
 for(const n in info)info[n].rel=info[n].len/info.middle.len;return{info,ids:[...ids]}}
function build(L,G,marks,ai,fl){
 const f=M.fit(marks),fr=p=>f.from(...p),lines=L.slice(0,60).map(l=>{let p=l.px.map(fr);const o=M.orient(l.kind,p);if(o!==p)l.px=l.px.slice().reverse();return{...l,path:o,branches:l.bpx.map(b=>b.map(fr)),gaps:l.gpx.map(b=>b.map(fr)),islands:l.ipx.map(fr)}});
 const hf=handFingers(fl),signs=G.slice(0,20).map(s=>{const[x,y]=fr(s.p);return{...s,x,y}});
 const hits=M.match(lines,signs,(k,p)=>rank(k,p)[0].id,shot.q.soft||shot.q.dark);
 for(const l of lines)l.route=M.route(l.path);
 const type=shot.shape.type;try{localStorage.setItem('palm-hand',JSON.stringify({marks,type,lines:lines.map(l=>({k:l.kind,p:[l.path,...l.branches].map(q=>q.map(v=>v.map(Math.round))),w:l.weak?1:0})),fing:shot.fing}))}catch{}
 return{lines,signs,hits,marks,fit:f,cross:M.crossings(lines),ai,...shot.shape,fingers:hf.ids,finfo:hf.info,fing:shot.fing}}
const GAP=['між вказівним і середнім','між середнім і безіменним','між безіменним і мізинцем'];
const at=q=>{const g=M.gapOf(...q);return place(M.zoneOf(...q),M.cell(...q))+(g==null?'':', '+t(GAP[g]))};
const place=(z,c)=>t('{0}, клітинка {1}',zn(z.z),c)+(z.near?' '+t('(на межі з ділянкою {0})',zn(z.near)):'');
const routeText=l=>t('Початок: {0}. Кінець: {1}.',at(l.path[0]),at(l.path[l.path.length-1]))+(l.route.zones.length>2?' '+t('Дорогою проходить: {0}.',l.route.zones.slice(1,-1).map(zn).join(' → ')):'');
const lineName=l=>t(KIND[l.kind][0]);
const FNAME={thumb:'Великий',index:'Вказівний',middle:'Середній',ring:'Безіменний',little:'Мізинець'},TIPS={pointed:'загострений кінчик',conic:'конічний кінчик',round:'округлий кінчик',square:'квадратний кінчик',spatulate:'лопатоподібний кінчик'};
/* промт для глибокого аналізу: виміри, маршрути, перетини й тексти атласу саме для цих ознак */
function prompt(r,q){
 const o=[],put=(...a)=>o.push(...a),ent=h=>{const x=byId(h.id);if(!x)return'';return`  • ${x.name}${h.weak?' ('+t('не певно')+')':''}${h.at?' — '+place(M.zoneOf(...h.at),M.cell(...h.at)):''}. ${x.look}\n    ${t('Стара традиція')}: ${x.old||'—'}\n    ${t('Для самоаналізу')}: ${x.now}\n    ${t('Питання')}: ${x.ask}${x.alt?`\n    ${t('Інші трактування')}: ${x.alt.slice(0,4).join(' ')}`:''}`};
 put(t('Ти — досвідчений хіромант і уважний співрозмовник. Прочитай долоню за даними нижче. Лінії знято з фото, їхні координати приведено до карти долоні цієї людини й звірено з атласом.'),'');
 put('# '+t('Форма руки'),t('Тип: {0}. {1}',t(HT[r.type]),byId('e-'+r.type).now));
 if(r.finfo&&r.ai){put('','# '+t('Пальці'),t('Довжина у відсотках від середнього пальця; фаланги від кінчика до основи — світ ідей, світ справ, світ тіла.'));for(const n of FN){const v=r.finfo[n];if(!v||!v.seen)continue;put(`- ${t(FNAME[n])}: ${n=='thumb'?'':Math.round(v.rel*100)+'%, '}${n=='thumb'?t('фаланги {0}',v.ph.slice(1).reverse().map(q=>Math.round(q/(v.ph[1]+v.ph[2])*100)+'%').join(' / ')):t('фаланги {0}',v.ph.slice().reverse().map(q=>Math.round(q*100)+'%').join(' / '))}${v.shape?', '+t(TIPS[v.shape]):''}${v.lean=='towards_thumb'?', '+t('хилиться до великого пальця'):v.lean=='towards_little'?', '+t('хилиться до мізинця'):''}`)}}
 r.fingers.map(byId).filter(Boolean).forEach(x=>put(`- ${x.name}: ${x.old} ${x.now}`));
 put('','# '+t('Лінії та їхній маршрут'));
 r.lines.forEach((l,i)=>{const kin=r.lines.filter(z=>z.kind==l.kind).length>1?' '+(r.lines.slice(0,i+1).filter(z=>z.kind==l.kind).length):'';put(`- ${lineName(l)}${kin}${l.weak?' ('+t('не певно')+')':''}. ${routeText(l)}`);
  l.branches.forEach(b=>{const a=b[0],e=b[b.length-1];put('  '+t('Гілка: {0} → {1}.',at(a),at(e)))});l.gaps.forEach(b=>put('  '+t('Розрив: {0}.',place(M.zoneOf(...b[0]),M.cell(...b[0])))));
  r.hits.filter(h=>h.line==i).forEach(h=>put(ent(h)))});
 if(r.cross.length)put('','# '+t('Перетини'),...r.cross.map(c=>`- ${lineName(r.lines[c.a])} × ${lineName(r.lines[c.b])}: ${place(M.zoneOf(...c.at),M.cell(...c.at))}`));
 const G=r.hits.filter(h=>h.line<0);if(G.length)put('','# '+t('Знаки й простір між лініями'),...G.map(ent));
 const Z=[...new Set(r.lines.flatMap(l=>[l.route.start.z,l.route.end.z,l.route.start.near,l.route.end.near,...l.branches.map(b=>M.zoneOf(...b[b.length-1]).z)]).concat(r.signs.map(s=>M.zoneOf(s.x,s.y).z)).filter(Boolean))];
 put('','# '+t('Ділянки, де лінії починаються й закінчуються'),...Z.map(z=>{const x=byId('g-'+z);return`- ${x.name}: ${x.old} ${x.now}`}));
 if(q)put('','# '+t('Питання людини'),q.replace(/\s+/g,' '),t('Почни з відповіді на це питання і тримай його в центрі всього читання.'));
 put('','# '+t('Як відповідати'),
  '- '+t('Спершу дивись, у якій ділянці лінія починається і в яку приходить: це головне. Поясни, що це означає саме для цієї лінії. Якщо кінець на межі двох ділянок, дай обидва прочитання.'),
  '- '+t('Зв’яжи лінії між собою: що повторюється, що сперечається, як їх змінюють перетини, гілки й форма руки. Не переказуй довідник по черзі.'),
  '- '+t('Пальці важать не менше за лінії: довжина, фаланги, форма кінчиків і нахил показують, як людина проживає те, про що кажуть лінії. Лінії без назви читай за ділянками, які вони з’єднують.'),
  '- '+t('Спирайся лише на ці дані. Не додавай ліній і знаків, яких тут немає. Непевні ознаки називай непевними. Якщо автори суперечать одне одному, скажи про це.'),
  '- '+t('Це самопізнання, а не вирок: жодних прогнозів про смерть, хвороби, вагітність, дату шлюбу чи гроші.'),
  '- '+t('Побудова: загальний портрет; пальці й форма руки; головні лінії; рідкісні лінії, знаки й перетини; внутрішні суперечності; три питання до себе й одна вправа на тиждень. Заголовки починай з ##, решта — звичайні абзаци без таблиць і списків.'),
  '- '+t('Пиши українською, на «ти», живо й конкретно, до семисот слів. Текст читатиме диктор: числа пиши словами, без латиниці, без назв клітинок і без емодзі.'));
 return o.join('\n')}
/* без ШІ: короткий текст із атласу */
function localText(r){const o=[];r.lines.forEach((l,i)=>{const H=r.hits.filter(h=>h.line==i).map(h=>byId(h.id)).filter(Boolean);if(!H.length)return;o.push('## '+lineName(l));o.push(t('Іде з ділянки {0} до ділянки {1}.',zn(l.route.start.z),zn(l.route.end.z)));H.forEach(x=>o.push(`${x.name}. ${x.now} ${x.ask}`))});
 const e=byId('e-'+r.type);o.push('## '+t('Форма руки'),`${e.name}. ${e.now}`);return o.join('\n\n')}

/* ——— Хід читання ——— */
async function start(my){
 const A=H.PalmAI,key=await A.key();if(my!=run)return;
 if(!key)return ask(t('Для глибокого читання потрібен твій ключ Anthropic. Без нього застосунок сам знайде лише головні лінії, і не завжди точно.'),[[t('Додати ключ'),()=>{A.settings(()=>{if(my==run)start(my)})},1],[t('Без ШІ'),()=>local(my)]]);
 if(!await A.consent())return my==run&&ask(t('Щоб прочитати лінії, знімок руки й результат звірки підуть до Anthropic (Claude) з твого ключа. Кімнату навколо руки зафарбовано. Фото застосунок не зберігає. Кожен квадрат сітки читається окремо, тому одне читання коштує орієнтовно від 15 до 60 центів із твого рахунку, залежно від режиму в налаштуваннях ШІ.'),[[t('Надіслати'),async()=>{await A.consent(true);if(my==run)see(my)},1],[t('Без ШІ'),()=>local(my)]]);
 if(my==run)see(my)}
const PRICE={[MODEL]:[2,10],[FAST]:[.1,.5]}; // доларів за мільйон токенів: запит і відповідь
const call=async(body,my)=>{const q={model:MODEL,...body},r=await H.PalmAI.call(q,abort.signal);if(my!=run)throw{stale:1};const u=r.usage||{},c=PRICE[q.model];shot.cost=(shot.cost||0)+((u.input_tokens||0)*c[0]+(u.output_tokens||0)*c[1])/1e6;return r};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),undone=()=>({message:t('Claude не завершив розбір знімка. Спробуй ще раз.')});
async function json(content,schema,effort,max,my,model=MODEL){for(let n=0;;n++){try{const r=await call({model,max_tokens:max,output_config:{effort,format:{type:'json_schema',schema}},messages:[{role:'user',content}]},my);if(r.stop_reason!='end_turn')throw{...undone(),again:1};try{return JSON.parse(textOf(r))}catch{throw{...undone(),again:1}}}
  catch(e){if(e.stale||my!=run)throw{stale:1};if(model!=MODEL&&(e.status==400||e.status==404||e.status==403||n>=1&&e.again)){model=MODEL;n=-1;shot.swap=1;continue}if(n>=2||!(e.again||e.status==429||e.status>=500))throw e;await wait([3000,9000][n]*(1+Math.random()*.4))}}}
function oops(e,again,my){if(e&&e.stale||my!=run)return;ask(e&&e.message||t('Не вдалося отримати відповідь.'),[[t('Спробувати ще'),again,1],...(R?[[t('Показати без аналізу'),()=>finish(localText(R),my)]]:[[t('Без ШІ'),()=>local(my)]])])}
/* квадрат без складок: читати там нічого, запит не шлемо */
function crease(T){const m=shot.crease.maps;let n=0,a=0;for(let y=T[1]+2;y<T[1]+T[3]-2;y+=2)for(let x=T[0]+2;x<T[0]+T[2]-2;x+=2){if(x<8||y<8||x>PW-9||y>PH-9||!solid(x,y))continue;n++;let v=0;for(const q of m)v=Math.max(v,q[y*PW+x]);if(v>.2)a++}return n?a/n:0}
const bare=T=>crease(T)<BARE;const BARE=.01;
async function see(my){state('work');abort=new AbortController();
 const cover=T=>{let n=0,a=0;for(let i=0;i<6;i++)for(let j=0;j<6;j++){n++;if(solid(T[0]+(i+.5)*T[2]/6,T[1]+(j+.5)*T[3]/6))a++}return a/n};
 shot.tiles=shot.tiles||TILES.filter(T=>cover(T)>.25).map((T,i)=>({T,n:i+1,segs:null}));const fast=await H.PalmAI.cheap()?FAST:MODEL;if(my!=run)return;shot.cheap=fast==FAST;for(const q of shot.tiles)if(!q.segs&&bare(q.T)){q.segs=[];q.signs=[];q.skip=1}const jobs=shot.tiles.filter(q=>!q.segs),all=shot.tiles.length+1;if(!shot.fl)jobs.push({fing:1});
 const say=()=>hint(t('Читаю квадрат за квадратом: {0} із {1}',shot.tiles.filter(q=>q.segs).length+(shot.fl?1:0),all));say();fxWork();
 let hard=null;const one1=async q=>{q.on=1;try{
   if(q.fing){const j=await json([part(FR.x,FR.y,FR.w,400,fast==FAST?.75:1,100,{lines:true}),{type:'text',text:P_FING}].map((v,i)=>i?v:jpg(v)),S_FING,'low',8000,my,fast);shot.fl=j.fingers||[]}
   else{const[x,y,w,h]=q.T,m=13,k=2.6,b=[x,y,x+w,y+h].map((v,i)=>Math.round((v-(i%2?FR.y:FR.x))*Q)),j=await json([jpg(part(x-m,y-m,w+2*m,h+2*m,k,50,{relief:70})),{type:'text',text:P_TILE(q.n,b)}],S_TILE,'low',12000,my,fast);
    q.segs=(j.creases||[]).map(c=>({...c,px:cvP(c.points)})).filter(c=>c.px.length>1);q.signs=j.signs||[]}
  }catch(e){if(e.stale)throw e;if([400,401,403,404].includes(e.status)||e.net)hard=hard||e;q.err=e}finally{q.on=0;if(my==run)say()}};
 try{const line=jobs.slice(),work=async()=>{while(line.length&&!hard&&my==run)await one1(line.shift())};await Promise.all([work(),work(),work(),work()]);if(my!=run)return;
  if(hard)throw hard;const done=shot.tiles.filter(q=>q.segs&&!q.skip);if(shot.tiles.filter(q=>q.segs).length<shot.tiles.length*.7)throw(shot.tiles.find(q=>q.err)||{}).err||undone();
  if(!done.some(q=>q.segs.length))return ask(t('Claude не бачить на цьому знімку ліній. Спробуй інше світло.'),[[t('Перезняти'),openCam,1]]);
  hint(t('Збираю шматки в цілі лінії'));const txt=done.map(q=>`Square ${q.n}:\n`+q.segs.map(c=>`${c.strength}${c.note&&c.note!='plain'?' '+c.note:''} ${JSON.stringify(c.points)}`).join('\n')+(q.signs.length?'\nsigns: '+q.signs.map(g=>`${g.certainty} ${g.type} ${JSON.stringify(g.at)}`).join('; '):'')).join('\n\n');
  const j=await json([jpg(part(FR.x,FR.y,FR.w,FR.h,1,100,{lines:true})),jpg(part(-8,18,292,342,1.2,100,{relief:90})),{type:'text',text:P_JOIN(txt)}],S_JOIN,'medium',32000,my);
  if(!j.usable||!(j.lines||[]).length)return ask(t('Claude не бачить на цьому знімку ліній. Спробуй інше світло.'),[[t('Перезняти'),openCam,1]]);
  R=parse(j);if(!R.lines.length)throw undone();keep();R.prompt=prompt(R);await reveal(my);if(my==run)think(my)}catch(e){oops(e,()=>see(my),my)}}
/* збережена рука: лише координати й виміри, без фото */
const KEEP='palm-last',r1=p=>p.map(q=>q.map(v=>Math.round(v*10)/10));
function keep(){try{localStorage.setItem(KEEP,JSON.stringify({v:1,when:Date.now(),marks:R.marks,type:R.type,fingers:R.fingers,finfo:R.finfo,fing:R.fing,cross:R.cross,hits:R.hits,signs:R.signs,lines:R.lines.map(l=>({kind:l.kind,weak:l.weak,chained:l.chained,route:l.route,px:r1(l.px),bpx:l.bpx.map(r1),path:r1(l.path),branches:l.branches.map(r1),gaps:l.gaps.map(r1),islands:r1(l.islands)}))}))}catch{}}
const kept=()=>{try{const k=JSON.parse(localStorage.getItem(KEEP));return k&&k.v==1&&k.lines.length&&k.fing?k:null}catch{return null}};
function recall(){const k=kept();if(!k)return;stopCam();run++;abort&&abort.abort();const my=run,f=M.fit(k.marks||{}),b=mk(FR.w*S,FR.h*S),x=b.getContext('2d'),fill=p=>{x.beginPath();p.forEach(q=>x.lineTo(...P0(q)));x.closePath();x.fill()};
 x.fillStyle='#b98a78';fill(M.OUT.map(q=>f.to(...q)));for(const n in k.fing)fill(M.fingerOutline(k.fing[n]));shot={base:b,night:night(b),marks:k.marks||{},fing:k.fing,tiles:[],fl:[]};
 R={...k,fit:f,ai:true};layer=0;$('cv').width=FR.w*S;$('cv').height=FR.h*S;state('done');$('out').hidden=true;paint();
 const d=new Date(k.when).toLocaleDateString(N.LANG,{day:'numeric',month:'long'});hint(t('Збережена рука, {0}',d));
 $('ask').hidden=false;$('ask').innerHTML=`<label for="qq">${t('Про що спитати руку? Можна лишити порожнім.')}</label><textarea id="qq" rows="2" maxlength="300"></textarea><p class="dim">${t('Лінії вже прочитано, тож це один запит: кілька центів.')}</p><div><button class="main">${t('Прочитати')}</button></div>`;
 $('ask').onclick=async e=>{if(!e.target.closest('.main'))return;const q=$('qq').value.trim();$('ask').hidden=true;R.prompt=prompt(R,q);const A=H.PalmAI;if(!await A.key())return A.settings(()=>my==run&&recall());if(!await A.consent())return ask(t('Координати ліній і тексти атласу підуть до Anthropic (Claude) з твого ключа. Фото не надсилається.'),[[t('Надіслати'),()=>my==run&&think(my),1]]);if(my==run)think(my)}}
$('kept').onclick=recall;
async function think(my){state('work');abort=abort&&!abort.signal.aborted?abort:new AbortController();hint(t('Claude читає маршрути ліній'));if(!shot.tiles.length)fxFlow();
 try{const v=await H.PalmAI.voice(),r=await call({max_tokens:12000,messages:[{role:'user',content:R.prompt+(v?'\n\n'+v:'')}]},my),x=textOf(r);if(!x||r.stop_reason=='refusal')throw{message:t('Не вдалося отримати відповідь.')};
  finish(x+(r.stop_reason=='max_tokens'?'…':''),my,true)}catch(e){oops(e,()=>think(my),my)}}
function local(my){state('work');hint(t('Аналізую лінії…'));setTimeout(()=>{if(my!=run)return;const m=shot.m,g=(s,ch)=>{const d=draw(mk(PW*s,PH*s),m,s).getImageData(0,0,PW*s,PH*s).data,o=new Float32Array(PW*PH*s*s);for(let i=0;i<o.length;i++)o[i]=ch?d[i*4+2]:d[i*4]*.3+d[i*4+1]*.6+d[i*4+2]*.1;return o};
  const A=analysePalm(g(1),g(2),[],null,g(1,1)).lines,L=['heart','head','life','fate'].filter(k=>A[k]).map(k=>({kind:k,px:A[k].path,bpx:[],gpx:[],ipx:[],chained:false,weak:A[k].sure==1||A[k].strength<.33}));
  if(!L.length)return ask(t('Ліній не видно. Спробуй бокове світло.'),[[t('Перезняти'),openCam,1]]);
  R=build(L,[],shot.marks,false);R.hits=R.hits.filter(h=>h.id!='f-none');R.prompt=prompt(R);reveal(my).then(()=>my==run&&finish(localText(R),my))},60)}
async function reveal(my){hint(t('Звіряю з атласом'));const N0=R.lines.length;for(let i=1;i<=N0&&my==run;i++){paint(i);hint(`${t('Звіряю з атласом')} · ${lineName(R.lines[i-1])}`);await new Promise(r=>setTimeout(r,calm?20:Math.min(420,3200/N0)))}}
/* шари знімка: магія → ділянки й сітка → чисте фото; перемикає дотик до фото */
const LAY=['Лінії','Ділянки й сітка','Чисте фото'],ZC={jupiter:'#7fa8ff',saturn:'#b9a3d9',sun:'#ffc94d',mercury:'#5fe0d0',marslow:'#ff8a6b',marsup:'#ff6b8f',plain:'#e8b48a',venus:'#6fe08a',moon:'#9fd6ff',neptune:'#8f8cff'};
const P0=q=>[(q[0]-FR.x)*S,(q[1]-FR.y)*S],G=M.GLYPH;
function sigil(x,k,a,b,r,c,al=1){x.save();x.translate(a,b);x.globalAlpha=al;x.shadowColor=c;x.shadowBlur=r*.9;x.strokeStyle=c;x.lineWidth=1.1;x.beginPath();x.arc(0,0,r*1.45,0,7);x.stroke();x.beginPath();x.arc(0,0,r*1.62,0,7);x.setLineDash([1.5,r*.32]);x.stroke();x.setLineDash([]);x.scale(r/12,r/12);x.translate(-12,-12);x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(G[k]));x.restore()}
/* золотий край іде по самій шкірі, тож підходить будь-якій руці */
function skinEdge(x,glow){if(!shot.edge){const b=shot.base,c=mk(b.width,b.height),y=c.getContext('2d'),m=mk(b.width,b.height),z=m.getContext('2d');z.drawImage(b,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#f3cf7a';z.fillRect(0,0,m.width,m.height);for(let a=0;a<16;a++)y.drawImage(m,Math.cos(a*Math.PI/8)*1.5,Math.sin(a*Math.PI/8)*1.5);y.globalCompositeOperation='destination-out';y.drawImage(m,0,0);shot.edge=c}
 x.save();x.shadowColor='#f3b95a';x.shadowBlur=glow;x.drawImage(shot.edge,0,0);x.drawImage(shot.edge,0,0);x.restore()}
function paint(n=99){const c=$('cv'),x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.drawImage(layer==2||!R&&$('scan').dataset.st=='done'?shot.base:shot.night,0,0);if(layer==2){fxClear();return}
 const f=R?R.fit:M.fit(shot.marks),fing=shot.fing,P=(a,b)=>P0([a,b]);x.lineCap=x.lineJoin='round';
 if(layer==1){for(const k in M.Z){x.beginPath();M.walk([...M.Z[k],M.Z[k][0]],8).forEach(q=>x.lineTo(...P(...f.to(...q))));x.closePath();x.fillStyle=ZC[k]+'30';x.fill();x.strokeStyle=ZC[k];x.lineWidth=2;x.stroke()}}
 handGrid(x,P,fing,f,{rgb:'243,207,122',fine:layer==1,lab:layer==1,alpha:layer==1?1:.42,lw:1.4});skinEdge(x,layer==1?6:16);
 if(layer==0)for(const k in M.Z)sigil(x,k,...P(...f.to(...M.zoneCenter(k))),k=='venus'||k=='moon'?21:15,'#ffe2a0',.8);
 if(R){const L=R.lines.slice(0,n);x.save();x.globalCompositeOperation='lighter';for(const pass of layer?[[4,.95,0]]:[[13,.13,20],[5.5,.42,8],[2.2,.8,0]])L.forEach(l=>{const c=KIND[l.kind][1],minor=l.kind=='other'||l.weak;[l.px,...l.bpx].forEach((p,i)=>{if(p.length<2)return;x.beginPath();curveTo(x,p.map(P0));x.setLineDash(l.weak&&pass[0]<5?[12,10]:[]);x.lineWidth=pass[0]*(minor?.6:1)*(i?.75:1)*Math.min(1,.45+M.len(l.px)/190);x.globalAlpha=pass[1]*(minor?.75:1);x.strokeStyle=x.shadowColor=c;x.shadowBlur=pass[2];x.stroke()})});x.restore();
  for(const l of L)for(const q of[l.px[0],l.px[l.px.length-1]])spark(x,...P0(q),M.len(l.px)<60||l.kind=='other'?5:10,layer?KIND[l.kind][1]:'#fff3cf');
  if(n>=R.lines.length)R.signs.forEach(s=>{const q=P0(s.p);x.save();x.strokeStyle=x.shadowColor='#fff0b8';x.shadowBlur=14;x.lineWidth=2;x.beginPath();x.arc(...q,19,0,7);x.stroke();x.restore()})}
 if(layer==1){x.font='600 25px '+getComputedStyle(document.documentElement).getPropertyValue('--serif');x.textAlign='center';x.lineWidth=6;for(const k in M.Z){const q=P(...f.to(...M.zoneCenter(k))),s=zn(k).split(/,| (?:або|or|oder) /)[0];x.strokeStyle='rgba(12,8,20,.85)';x.strokeText(s,...q);x.fillStyle='#fff3d6';x.fillText(s,...q)}}
 if($('scan').dataset.st=='done')layer==0?fxFlow():fxClear()}
function curveTo(x,p){x.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)x.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);x.lineTo(...p[p.length-1])}
/* жива магія поверх знімка: під час читання світяться квадрати й сплітаються нитки, після — іскри біжать лініями */
let fxId=0;const fx=$('fx');
function fxClear(){fxId++;fx.getContext('2d').clearRect(0,0,fx.width,fx.height)}
function fxRun(draw){fxClear();const id=fxId;if(fx.width!=FR.w*S){fx.width=FR.w*S;fx.height=FR.h*S}const x=fx.getContext('2d');let last=0;const go=now=>{if(id!=fxId)return;if(!document.hidden&&now-last>38){last=now;x.clearRect(0,0,fx.width,fx.height);x.save();draw(x,now/1000);x.restore()}if(!calm||!last)requestAnimationFrame(go);else setTimeout(()=>go(performance.now()),600)};requestAnimationFrame(go)}
function fxWork(){const f=M.fit(shot.marks);fxRun((x,s)=>{const T=shot.tiles||[];
 for(const q of T){const[a,b,w,h]=q.T,A=P0([a,b]),z=q.on?.5+.5*Math.sin(s*3+q.n):0;x.globalAlpha=1;if(q.on){const g=x.createRadialGradient(A[0]+w*S/2,A[1]+h*S/2,4,A[0]+w*S/2,A[1]+h*S/2,w*S*.62);g.addColorStop(0,`rgba(255,226,150,${.2+.2*z})`);g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(A[0],A[1],w*S,h*S);const y=A[1]+((s*.45+q.n*.21)%1)*h*S;x.strokeStyle='rgba(255,236,180,.75)';x.shadowColor='#ffd98a';x.shadowBlur=16;x.lineWidth=1.6;x.beginPath();x.moveTo(A[0]+8,y);x.lineTo(A[0]+w*S-8,y);x.stroke();x.shadowBlur=0}
  if(q.on||q.segs){x.strokeStyle=`rgba(255,222,150,${q.on?.75:.28})`;x.lineWidth=1.5;const r=20,X=A[0]+4,Y=A[1]+4,E=A[0]+w*S-4,F=A[1]+h*S-4;for(const c of[[X,Y,1,1],[E,Y,-1,1],[X,F,1,-1],[E,F,-1,-1]]){x.beginPath();x.moveTo(c[0]+r*c[2],c[1]);x.lineTo(c[0],c[1]);x.lineTo(c[0],c[1]+r*c[3]);x.stroke()}}
  if(q.segs&&!R){x.globalCompositeOperation='lighter';x.shadowColor='#ffcf7a';x.shadowBlur=8;for(const c of q.segs){x.globalAlpha=(c.strength=='clear'?.85:.42)*(.8+.2*Math.sin(s*2+c.px[0][0]));x.strokeStyle='#ffe0a0';x.lineWidth=c.strength=='clear'?2.4:1.5;x.beginPath();curveTo(x,c.px.map(P0));x.stroke()}x.globalCompositeOperation='source-over';x.shadowBlur=0}}
 x.globalAlpha=1;for(const n in shot.fing){const F=M.finger(shot.fing[n]),v=(s*.7+n.length*.3)%3.2;if(!shot.fl&&v<3)spark(x,...P0(F(0,v)),8,'#ffe9b0')}
 const c=P0(f.to(160,190));for(let i=0;i<3;i++){const k=(s*.22+i/3)%1;x.globalAlpha=(1-k)*.35;x.strokeStyle='#ffdf9a';x.lineWidth=1.2;x.beginPath();x.arc(...c,30+k*330,0,7);x.stroke()}})}
function fxFlow(){if(!R)return;const L=R.lines.filter(l=>l.kind!='other').map(l=>({p:M.walk(l.px,1.2),c:KIND[l.kind][1],n:M.len(l.px)}));fxRun((x,s)=>{x.globalCompositeOperation='lighter';L.forEach((l,i)=>{const h=((s*34/l.n+i*.37)%1.35)*l.p.length;for(let k=0;k<26;k++){const q=l.p[Math.round(h-k)];if(!q)continue;const a=1-k/26,z=P0(q);x.globalAlpha=a*.55;x.fillStyle=k<3?'#fff8e0':l.c;x.beginPath();x.arc(...z,1.2+a*4,0,7);x.fill()}});
 for(const[i,l]of L.entries()){const q=P0(l.p[l.p.length-1]);x.globalAlpha=1;spark(x,...q,8+5*Math.sin(s*2.2+i),'#fff3cf')}})}
$('view').onclick=()=>{if($('scan').dataset.st!='done'||!R)return;layer=(layer+1)%3;paint();hint(t(LAY[layer])+' · '+t('торкнись фото, щоб змінити вигляд'))};
/* небесне коло позаду руки */
{const G8=['jupiter','saturn','sun','mercury','venus','moon','marslow','neptune'],pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)].map(v=>v.toFixed(1)).join(' ');let h='<g fill="none" stroke="#e9c674">';for(const[q,w]of[[196,.8],[190,.4],[150,.7],[96,.4]])h+=`<circle r="${q}" stroke-width="${w}"/>`;for(let i=0;i<72;i++){const a=i*Math.PI/36;h+=`<path d="M${pol(190,a)}L${pol(i%6?186:178,a)}" stroke-width=".7"/>`}for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+3*Math.PI/4;h+=`<path d="M${pol(150,a)}L${pol(150,b)}" stroke-width=".45"/><g transform="translate(${pol(170,a+Math.PI/8)}) rotate(${(a+Math.PI/8)*57.3+90}) scale(.95) translate(-12 -12)"><path d="${G[G8[i]]}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>`}for(let i=0;i<24;i++){const a=i*Math.PI/12;h+=`<path d="M${pol(96,a)}L${pol(i%2?108:126,a)}" stroke-width=".5"/>`}$('wheel').innerHTML=h+'</g>'}
const html=s=>s.split(/\n{1,}/).map(p=>p.trim()).filter(Boolean).map(p=>/^#{1,6}\s/.test(p)?`<h4>${esc(p.replace(/^#+\s*/,'').replace(/\*\*/g,''))}</h4>`:`<p>${esc(p.replace(/^[-*•]\s+/,'')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}</p>`).join('');
const r_f=()=>R.fingers.map(byId).filter(Boolean).map(x=>`<li style="--c:#c9b8ff"><b><a href="atlas.html#${x.id}">${esc(x.name)}</a></b><span>${esc(x.look)}</span></li>`).join('');
const plain=s=>s.replace(/^#+\s*(.+)$/gm,(_,a)=>/[.!?…:]$/.test(a)?a:a+'.').replace(/\*\*/g,'').replace(/^[-*•]\s+/gm,'');
function finish(text,my,ai){if(my!=run)return;state('done');layer=0;paint();hint(t('торкнись фото, щоб змінити вигляд'));
 const rows=R.lines.map((l,i)=>{const h=R.hits.filter(q=>q.line==i);return`<li style="--c:${KIND[l.kind][1]}"><b>${esc(lineName(l))}${l.weak?' ?':''}</b><span>${esc(routeText(l))}</span>${h.map(q=>`<a href="atlas.html#${q.id}">${esc(byId(q.id).name)}${q.weak?' ?':''}</a>`).join('')}</li>`}).join('')+r_f()+R.hits.filter(q=>q.line<0).map(q=>`<li style="--c:#fff0b8"><b><a href="atlas.html#${q.id}">${esc(byId(q.id).name)}${q.weak?' ?':''}</a></b>${q.at?`<span>${esc(place(M.zoneOf(...q.at),M.cell(...q.at)))}</span>`:''}</li>`).join('');
 $('out').innerHTML=`<article class="lamp"><button id="say" class="ico" aria-label="${t('Озвучити')}">🔊</button>${html(text)}${ai?`<button id="flag">${t('⚑ Поскаржитися')}</button>`:''}</article><details><summary>${t('Звірено з атласом')} · ${R.hits.length}</summary><ul class="hits">${rows}</ul></details><details><summary>${t('Промт для глибокого аналізу')}</summary>${shot.cost?`<p class="dim">${t('Це читання коштувало приблизно {0} $.',shot.cost.toFixed(shot.cost<.1?3:2))}${shot.tiles.length?' '+t(shot.swap?'Haiku не впорався з частиною квадратів, їх прочитав Sonnet.':shot.cheap?'Режим: дешево.':'Режим: точно.'):''}</p>`:''}<button id="copy">${t('Скопіювати')}</button><pre>${esc(R.prompt)}</pre></details>`;
 $('out').hidden=false;$('out').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='flag')H.PalmAI.report(text);if(b.id=='copy'){try{await navigator.clipboard.writeText(R.prompt);b.textContent=t('Скопійовано')}catch{b.textContent=t('Браузер не дозволив копіювання.')}}};
 $('say').addEventListener('click',()=>N.speak([plain(text)],$('say')));
 H.PalmAI.diary(plain(text));if(ai)N.speak([plain(text)],$('say'))}
(async()=>{try{BOOK=await(await fetch('book-'+N.LANG+'.json')).json();openCam()}catch(e){hint(t('Текст не завантажився. Закрий розділ і відкрий його знову.'))}})();
}
