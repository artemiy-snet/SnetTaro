/* Екран «Скан»: камера з сіткою → Claude повертає координати ліній → застосунок звіряє їх з атласом → складає промт → Claude пише аналіз. */
if(window.Narr){
const $=i=>document.getElementById(i),TR=window.PALM_TR||{},N=window.Narr,H=N.host,M=window.PalmMap;
const t=(k,...v)=>(TR[k]||k).replace(/\{(\d)\}/g,(_,d)=>v[d]),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const KIND={heart:['Лінія серця','#ff6b6b'],head:['Лінія голови','#5db7ff'],life:['Лінія життя','#6fe08a'],fate:['Лінія долі','#e79bff'],sun:['Лінія Сонця','#ffc94d'],mercury:['Лінія Меркурія','#5fe0d0'],mars:['Лінія Марса','#a4f08c'],influence:['Лінія впливу','#b48bff'],girdle:['Пояс Венери','#ff9ecb'],intuition:['Лінія інтуїції','#e8e4ff'],solomon:['Кільце Соломона','#fff08a'],saturn:['Кільце Сатурна','#ffa25e'],lasciva:['Via Lasciva','#7ff0ff'],bracelets:['Браслети','#ffbf94'],bond:["Лінія зв'язку",'#ff9ecb'],travel:['Лінія подорожей','#9fd6ff'],accident:['Спадна лінія від Сатурна','#d9a0a0'],children:['Лінії дітей','#ffd0e4'],healer:['Лінії цілителя','#a8ffd8'],sister:['Сестринська лінія','#c3b4ff'],single:['Єдина поперечна складка','#ff8f6b']};
const HT={earth:'Земля',air:'Повітря',water:'Вода',fire:'Вогонь'},MODEL='claude-sonnet-5-6',S=3,Q=4;
document.title=t('Лінії долоні');
for(const[i,l]of[['galL','Фото з галереї'],['ring','Зняти'],['torch','Ліхтарик'],['again','Новий скан']])$(i).setAttribute('aria-label',t(l));
$('again').textContent='↻';
let BOOK=null,src=null,pts=null,palmW=0,FIN=null,THUMB=null,KNOT=null,R=null,shot=null,run=0,layer=0,abort=null;
const byId=id=>{for(const c of BOOK.chapters)for(const x of c.items)if(x.id==id)return x},zn=k=>byId('g-'+k).name;
const state=s=>{$('scan').dataset.st=s;$('vid').hidden=$('ov').hidden=s!='cam';$('cv').hidden=s=='cam';$('deck').hidden=s!='cam';document.querySelector('.beam').hidden=s!='work';$('again').hidden=s!='done'};
const hint=m=>{if($('hint').textContent!=m)$('hint').textContent=m};

/* ——— Камера ——— */
const vid=$('vid'),ov=$('ov'),VW=120,VH=160,G0=[62,74,.235,0,1,1];
let stream=null,timer=0,fit=null,hold=0,best=null,lost=0,token=0,taking=false;
const grab=document.createElement('canvas');grab.width=VW;grab.height=VH;const gx=grab.getContext('2d',{willReadFrequently:true});
function frame(x,w,h){const a=vid.videoWidth,b=vid.videoHeight,k=Math.max(w/a,h/b);x.drawImage(vid,(w-a*k)/2,(h-b*k)/2,a*k,b*k)}
function stopCam(){token++;clearTimeout(timer);stream&&stream.getTracks().forEach(q=>q.stop());stream=null;vid.srcObject=null}
async function openCam(){
 stopCam();run++;abort&&abort.abort();N.stop();$('out').hidden=$('ask').hidden=true;state('cam');fit=null;hold=0;best=null;lost=0;taking=false;$('torch').style.visibility='hidden';outline(G0,'#d8b25c',0);const my=token;hint(t('Вмикаю камеру'));
 try{if(!navigator.mediaDevices)throw 0;
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false});
  if(my!=token){s.getTracks().forEach(q=>q.stop());return}
  stream=s;vid.srcObject=s;await vid.play();
 }catch(e){if(my!=token)return;stopCam();hint(t('Камера недоступна або не дозволена. Торкнись кола й обери фото.'));return}
 const c=stream.getVideoTracks()[0].getCapabilities?.()||{};$('torch').style.visibility=c.torch?'visible':'hidden';$('torch').setAttribute('aria-pressed',false);tick()}
/* контур руки, сітка в межах кадру й підписи на краях */
function outline(p,col,done){
 const w=ov.width=ov.clientWidth*2||780,h=ov.height=ov.clientHeight*2||1040,k=w/VW,x=ov.getContext('2d'),P=(a,b)=>place2(p,a,b).map(v=>v*k);
 const body=(g,c,o)=>{x.globalCompositeOperation=o;x.strokeStyle=x.fillStyle=c;x.lineCap=x.lineJoin='round';x.beginPath();PALM.forEach(q=>x.lineTo(...P(...q)));x.closePath();x.fill();x.lineWidth=g*2;if(g)x.stroke();
  for(const[a,b,r]of FINGERS){x.beginPath();x.moveTo(...P(...a));x.lineTo(...P(...b));x.lineWidth=2*r*p[2]*k+g*2;x.stroke()}};
 body(3,col,'source-over');body(0,'#000','destination-out');
 x.globalCompositeOperation='destination-over';x.fillStyle='rgba(8,6,14,.6)';x.fillRect(0,0,w,h);body(0,'#000','destination-out');x.globalCompositeOperation='source-over';
 grid(x,(a,b)=>P(a,b),1.4,col=='#6fe08a'?'111,224,138':'240,214,150');
 $('prog').style.strokeDashoffset=100-Math.min(1,done)*100}
/* анатомічна сітка: клітинка завжди лежить на тому самому місці долоні */
function grid(x,P,lw,rgb,lab=true,fine=true){x.save();x.lineCap='butt';const line=(f,a,b)=>{x.beginPath();for(let i=0;i<=24;i++)x.lineTo(...P(...f(a+(b-a)*i/24)));x.stroke()};
 for(let i=0;i<=30;i++){const big=i%3==0;if(!big&&!fine)continue;x.lineWidth=big?lw:lw*.6;x.strokeStyle=`rgba(${rgb},${big?.34:.13})`;line(v=>[i*10,v],0,360)}
 for(let j=0;j<=36;j++){const big=j%3==0;if(!big&&!fine)continue;x.lineWidth=big?lw:lw*.6;x.strokeStyle=`rgba(${rgb},${big?.34:.13})`;line(v=>[v,j*10],0,300)}
 if(lab){x.fillStyle=`rgba(${rgb},.85)`;const u=Math.hypot(P(30,0)[0]-P(0,0)[0],P(30,0)[1]-P(0,0)[1]);x.font=`600 ${Math.max(11,u*.3)}px system-ui`;x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++)x.fillText(M.COLS[i],...P(i*30+15,8));for(let j=1;j<12;j++)x.fillText(j+1,...P(8,j*30+15))}x.restore()}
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
   if(q.i>(old?.57:.66)&&q.o<.27&&size>.35&&size<1.3){fit=f;lost=0;
    if(K.luma<70)msg=t('Темно. Додай світла');else if(K.luma>232)msg=t('Надто яскраво');else if(cut||size>1.02)msg=t('Відсунь телефон трохи далі');else if(size<.62)msg=t('Піднеси телефон ближче');else if(Math.abs(f.p[3])>.55)msg=t('Вирівняй руку: пальці вгору');else if(move>4)msg=t('Тримай рівно');else{ok=true;msg=t('Не рухай, сканую')}
   }else{if(++lost>2){fit=null;lost=0}msg=K.luma<55?t('Темно. Додай світла'):q.o>.45?t('Фон зливається з рукою. Зміни фон'):t('Розкрий долоню всередині контуру')}}
 }
 if(ok){hold++;const s=sharp();if(!best||s>best.s)best={s,c:still(),p:fit.p}}else{hold=Math.max(0,hold-2);if(!hold)best=null}
 hint(msg);outline(fit?fit.p:G0,ok?'#6fe08a':'#d8b25c',hold/8);
 if(hold>=8){shoot(best);return}
 timer=setTimeout(tick,110)}
async function photo(){ // фото з матриці: у кілька разів детальніше за кадр відео
 const tr=stream&&stream.getVideoTracks()[0];if(!tr||!window.ImageCapture)return null;
 try{const bl=await Promise.race([new ImageCapture(tr).takePhoto(),new Promise((_,n)=>setTimeout(()=>n(0),5000))]),im=await createImageBitmap(bl);
  const W=im.width,h=im.height,cw=Math.min(W,h*3/4),ch=cw*4/3,k=Math.min(1,3400/ch),c=document.createElement('canvas');c.width=cw*k|0;c.height=ch*k|0;c.getContext('2d').drawImage(im,(W-cw)/2,(h-ch)/2,cw,ch,0,0,c.width,c.height);im.close();return c.height>1100?c:null}catch{return null}}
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
 const k=Math.min(1,3400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
 const q=autoPoints(c);if(!q){clearTimeout(timer);if(stream)timer=setTimeout(tick,3500);hint(t('Руку на фото не розпізнано. Розкрий долоню, пальці нарізно, фон однотонний.'));return}stopCam();go(c,q)};
const small=(c,m)=>{const k=m/Math.max(c.width,c.height),o=document.createElement('canvas');o.width=c.width*k|0;o.height=c.height*k|0;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,o.width,o.height);return x.getImageData(0,0,o.width,o.height)};
function autoPoints(c,st){palmW=0;FIN=THUMB=KNOT=null;const d=small(c,160),K=skinMask(d.data,d.width,d.height);if(!K)return null;const f=fitHand(K,st?[st,...photoStarts(K)]:photoStarts(K));if(!(f.i>.65&&f.o<.25))return null;palmW=palmWidth(K,f.p)/K.w;readFingers(c,f.p,d.width);return anchors(K,f.p).map(p=>p.map(v=>Math.max(0,Math.min(1,v))))}
function readFingers(c,p,w0){const d=small(c,260),k=d.width/w0,K=skinMask(d.data,d.width,d.height);if(!K)return;
 const q=climb(soft(K,1),[p[0]*k,p[1]*k,p[2]*k,p[3],p[4],p[5]],[8,8,.04,.05,.03],12).p;FIN=measureFingers(K,q);THUMB=measureThumb(K,q,FIN);
 if(FIN){FIN.k=d.width;const h=small(c,1000),B=skinMask(h.data,h.width,h.height),s=h.width/d.width,up=v=>v.map(a=>[a[0]*s,a[1]*s]);if(B)KNOT=measureKnots(B,{base:up(FIN.base),tip:up(FIN.tip)})}}

/* ——— Підготовка знімка ——— */
const QPOLY=[[72,45],[172,35],[222,48],[255,90],[250,175],[236,250],[215,310],[105,320],[80,290],[60,245],[60,200],[75,160],[80,120]];
function draw(c,m,s,ox=0,oy=0){const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.fillStyle='#0b0812';x.fillRect(0,0,c.width,c.height);x.setTransform(m[0]*s,m[3]*s,m[1]*s,m[4]*s,(m[2]-ox)*s,(m[5]-oy)*s);x.imageSmoothingQuality='high';x.drawImage(src,0,0);x.setTransform(1,0,0,1,0,0);return x}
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
function go(c,q){src=c;pts=q;run++;state('work');$('out').hidden=$('ask').hidden=true;const x=$('cv').getContext('2d');x.fillStyle='#0b0812';x.fillRect(0,0,900,1080);hint(t('Вирівнюю долоню під сітку'));const my=run;setTimeout(()=>{if(my==run)prepare(my)},60)}
/* усе, крім руки, зафарбовуємо ще до показу й відправлення: кімната нікому не потрібна */
function clear(inv0){const z=small(src,220),K=skinMask(z.data,z.width,z.height),w=z.width,h=z.height,c=mk(w,h),x=c.getContext('2d'),k=w/src.width;x.fillStyle=x.strokeStyle='#fff';x.lineJoin='round';
 if(K){const im=x.createImageData(w,h);for(let i=0;i<w*h;i++)if(K.m[i]>.5)im.data[i*4+3]=255;const b=mk(w,h);b.getContext('2d').putImageData(im,0,0);for(let a=0;a<16;a++)x.drawImage(b,Math.cos(a*Math.PI/8)*w*.012,Math.sin(a*Math.PI/8)*w*.012)}
 x.beginPath();PALM.forEach(q=>{const v=ap(inv0,q);x.lineTo(v[0]*k,v[1]*k)});x.closePath();x.fill();
 const o=mk(src.width,src.height),y=o.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,o.width,o.height);y.globalCompositeOperation='source-in';y.drawImage(src,0,0);y.globalCompositeOperation='destination-over';y.fillStyle='#0b0812';y.fillRect(0,0,o.width,o.height);src=o}
function prepare(my){
 const a=pts.map(p=>[p[0]*src.width,p[1]*src.height]),inv0=affine(CAN,a.slice(0,3));let m=affine(a.slice(0,3),CAN);
 if(!m||!inv0||Math.abs(inv0[0]*inv0[4]-inv0[1]*inv0[3])<.02)return fail(t('Руку на фото не розпізнано. Розкрий долоню, пальці нарізно, фон однотонний.'));
 const shape=handShape(a,inv0);if(shape.wid<.45||shape.wid>1.3)return fail(t('Руку на фото не розпізнано. Розкрий долоню, пальці нарізно, фон однотонний.'));
 const pose=findPose(creaseMap(blue(m)));const inv=affine(CAN,CAN.map(p=>ap(inv0,posed(pose,p))));m=affine(CAN.map(p=>ap(inv0,posed(pose,p))),CAN);
 const marks={};if(FIN){const k=src.width/FIN.k;FIN.web.forEach((w,i)=>{marks['web'+(i+1)]=ap(m,[w[0]*k,w[1]*k])})}
 shot={m,shape,marks,q:quality(m,dist(a[0],a[2])),crease:creaseMap(blue(m)),base:mk(900,1080)};clear(inv);draw(shot.base,m,S);R=null;layer=0;paint();
 const w=shot.q,why=[w.dark&&t('Темно: додай світла.'),w.shade&&t('На долоні тінь від телефона.'),w.soft&&t('Знімок м’який: дрібних ліній не видно.')].filter(Boolean);
 if(why.length)return ask(why.join(' '),[[t('Перезняти'),openCam,1],[t('Читати так'),()=>start(my)]]);
 start(my)}
function fail(msg){openCam();const my=token;setTimeout(()=>{if(my==token)hint(msg)},50);clearTimeout(timer);timer=setTimeout(tick,3500)}
function ask(msg,opts){state('done');hint('');$('ask').hidden=false;$('ask').innerHTML=`<p>${esc(msg)}</p><div>${opts.map((o,i)=>`<button data-i="${i}" class="${o[2]?'main':''}">${esc(o[0])}</button>`).join('')}</div>`;$('ask').onclick=e=>{const b=e.target.closest('[data-i]');if(b){$('ask').hidden=true;opts[b.dataset.i][1]()}}}

/* ——— Крок 1. Claude дивиться на фото й повертає лише координати ——— */
const jpg=c=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:c.toDataURL('image/jpeg',.9).split(',')[1]}});
function ruler(x,ox,oy,w,h,k,lines){ // підписи — піксельні координати основного знімка
 x.save();x.textBaseline='top';for(let X=Math.ceil(ox/50)*50;X<ox+w;X+=50)for(let Y=Math.ceil(oy/50)*50;Y<oy+h;Y+=50){const u=(X-ox)*k,v=(Y-oy)*k;x.fillStyle='rgba(0,255,255,.9)';x.fillRect(u-1.5,v-1.5,3,3)}
 if(lines){x.strokeStyle='rgba(0,255,255,.4)';x.lineWidth=1;for(let X=0;X<=ox+w;X+=100){x.beginPath();x.moveTo((X-ox)*k,0);x.lineTo((X-ox)*k,h*k);x.stroke()}for(let Y=0;Y<=oy+h;Y+=100){x.beginPath();x.moveTo(0,(Y-oy)*k);x.lineTo(w*k,(Y-oy)*k);x.stroke()}}
 x.font='bold 19px monospace';const lab=(s,u,v)=>{x.fillStyle='#000';x.fillRect(u,v,s.length*11.6+6,21);x.fillStyle='#0ff';x.fillText(s,u+3,v+1)};
 for(let X=Math.ceil(ox/100)*100;X<ox+w-20;X+=100)lab('x'+X,(X-ox)*k+2,0);for(let Y=Math.ceil((oy+20)/100)*100;Y<oy+h-10;Y+=100)lab('y'+Y,0,(Y-oy)*k+2);x.restore()}
function images(){const m=shot.m,A=mk(PW*Q,PH*Q);draw(A,m,Q);const B=mk(PW*Q,PH*Q);ruler(draw(B,m,Q),0,0,PW*Q,PH*Q,1,true);const o=[jpg(A),jpg(B)],w=640,h=760,k=1.75;
 for(const[ox,oy]of[[180,60],[1200-w,60],[60,1440-h],[1200-w-100,1440-h]]){const c=mk(w*k,h*k);ruler(draw(c,m,Q*k,ox/Q,oy/Q),ox,oy,w,h,k,false);o.push(jpg(c))}return o}
const pt={type:'array',items:{type:'integer'}},path={type:'array',items:pt},obj=(p,r)=>({type:'object',properties:p,required:r||Object.keys(p),additionalProperties:false});
const SCHEMA=obj({usable:{type:'boolean'},landmarks:{type:'array',items:obj({name:{type:'string',enum:Object.keys(M.LM)},at:pt})},
 lines:{type:'array',items:obj({kind:{type:'string',enum:Object.keys(KIND)},certainty:{type:'string',enum:['clear','faint']},points:path,branches:{type:'array',items:path},gaps:{type:'array',items:path},islands:path,chained:{type:'boolean'}})},
 signs:{type:'array',items:obj({type:{type:'string',enum:['star','cross','square','triangle','grille','circle','spot','fish','tassel']},at:pt,certainty:{type:'string',enum:['clear','faint']}})}});
const LOOK=`You map the creases of a human palm for a palmistry app. Do not interpret anything: only report where creases really run. The app compares your coordinates with its atlas, and in palmistry the exact zone where a line starts and ends changes the meaning, so endpoints matter most.

Images: (1) the palm, 1200x1440 px, normalised so the fingers point up and the thumb is on the LEFT; (2) the same picture with a ruler every 100 px and cyan dots every 50 px; (3)-(6) four enlarged, overlapping parts: upper left, upper right, lower left, lower right. The cyan labels and dots in every image give pixel coordinates of image (1). The dots, lines and labels are an overlay, not skin.

Return every coordinate as [x, y] in pixels of image (1), whichever image you read it from.

landmarks, on the skin outline (leave out any you cannot see): web1 = the lowest point of the gap between index and middle finger; web2 = between middle and ring; web3 = between ring and little; heartEdge = the outer edge of the palm on the little-finger side, at the height where the heart line begins; lifeEdge = the edge of the palm on the thumb side where the life line begins; wristThumb and wristLittle = the two ends of the top wrist crease.

lines: follow each crease with 6 to 14 points placed ON the crease, from its true start to its true end. Do not stop where another line crosses it: look past the crossing and continue if the crease goes on. Do not extend a line past the place where it disappears. Do not copy a textbook palm.
- heart: starts at the little-finger edge, runs under the fingers. head: starts between thumb and index finger, crosses the palm. life: curves around the thumb. single: use instead of heart and head only if one crease replaces both.
- fate: runs up toward the middle finger; it may start at the wrist, the life line, the outer lower palm or mid-palm, and may cross both the head and heart lines. sun: up toward the ring finger. mercury: diagonal toward the little finger.
- mars: inner arc beside the life line. influence: from the outer lower palm, joining the fate line. girdle: arc above the heart line. intuition: curve on the little-finger side. solomon, saturn: small arcs under the index or middle finger. accident: from the middle finger down to the life line. lasciva: low across the palm base. bracelets: wrist creases. bond: short horizontal lines on the edge under the little finger. children: fine verticals on them. healer: three or more fine verticals under the little finger. travel: horizontals on the lower outer edge. sister: a long companion parallel to a main line.
- Several creases of one kind (bond, sun, double fate or head): one entry each.
- branches: each visible fork or offshoot as its own path, beginning at the point where it leaves the line. gaps: [end of one piece, start of the next] where the crease is truly broken. islands: centres of places where the crease splits and rejoins. A fork is not an island. A crossing is not a break.
signs: only separate marks made of real creases. Ordinary skin texture and simple crossings of main lines are not signs.

certainty is "clear" if the crease is obvious, "faint" if you see it but could be wrong. Leave out what you do not see: a missing item is better than an invented one. Check the enlarged parts before you decide on endpoints, forks, gaps, islands and signs. usable is false only if this is not a palm or no creases can be seen.`;
const textOf=r=>(r.content||[]).filter(b=>b.type=='text').map(b=>b.text).join('\n').trim();
const okPt=p=>Array.isArray(p)&&p.length>1&&p.slice(0,2).every(Number.isFinite)&&p[0]>=-20&&p[0]<=1220&&p[1]>=-20&&p[1]<=1460,cv1=p=>[Math.max(0,Math.min(PW,p[0]/Q)),Math.max(0,Math.min(PH,p[1]/Q))],cvP=l=>(Array.isArray(l)?l:[]).filter(okPt).map(cv1);
/* точки Claude приблизні: підтягуємо їх до найближчої справжньої складки, не далі ніж на 7 одиниць */
function snap(p){if(M.len(p)<55)return p;try{const C=shot.crease,g=trace(C,p,7),o=trace(C,p,0),a=v=>v.reduce((x,y)=>x+y,0)/v.length;return a(g.r)>a(o.r)+.02?g.path.map((q,i)=>i<2||i>g.path.length-3?q:[(g.path[i-1][0]+q[0]+g.path[i+1][0])/3,(g.path[i-1][1]+q[1]+g.path[i+1][1])/3]):p}catch{return p}}
function parse(j){const marks={...shot.marks};for(const l of j.landmarks||[])if(M.LM[l.name]&&okPt(l.at))marks[l.name]=cv1(l.at);
 const L=[];for(const l of j.lines||[]){if(!KIND[l.kind])continue;let p=cvP(l.points);if(p.length<2||M.len(p)<(['bond','children','healer','travel'].includes(l.kind)?5:18))continue;
  L.push({kind:l.kind,px:snap(p),bpx:(l.branches||[]).map(cvP).filter(b=>b.length>1),gpx:(l.gaps||[]).map(cvP).filter(b=>b.length>1),ipx:cvP(l.islands),chained:!!l.chained,weak:l.certainty!='clear'})}
 const G=(j.signs||[]).filter(s=>okPt(s.at)).map(s=>({t:s.type,p:cv1(s.at),weak:s.certainty!='clear'}));return build(L,G,marks,true)}

/* ——— Крок 2. Звірка з атласом: на пристрої, без ШІ ——— */
function build(L,G,marks,ai){
 const f=M.fit(marks),fr=p=>f.from(...p),lines=L.slice(0,40).map(l=>{let p=l.px.map(fr);const o=M.orient(l.kind,p);if(o!==p)l.px=l.px.slice().reverse();return{...l,path:o,branches:l.bpx.map(b=>b.map(fr)),gaps:l.gpx.map(b=>b.map(fr)),islands:l.ipx.map(fr)}});
 const signs=G.slice(0,20).map(s=>{const[x,y]=fr(s.p);return{...s,x,y}});
 const hits=M.match(lines,signs,(k,p)=>rank(k,p)[0].id,shot.q.soft||shot.q.dark);
 for(const l of lines)l.route=M.route(l.path);
 const type=shot.shape.type;try{localStorage.setItem('palm-hand',JSON.stringify({marks,type,lines:lines.map(l=>({k:l.kind,p:[l.path,...l.branches].map(q=>q.map(v=>v.map(Math.round))),w:l.weak?1:0}))}))}catch{}
 return{lines,signs,hits,fit:f,cross:M.crossings(lines),ai,...shot.shape}}
const place=(z,c)=>t('{0}, клітинка {1}',zn(z.z),c)+(z.near?' '+t('(на межі з ділянкою {0})',zn(z.near)):'');
const routeText=l=>t('Початок: {0}. Кінець: {1}.',place(l.route.start,l.route.from),place(l.route.end,l.route.to))+(l.route.zones.length>2?' '+t('Дорогою проходить: {0}.',l.route.zones.slice(1,-1).map(zn).join(' → ')):'');
const lineName=l=>t(KIND[l.kind][0]);
/* промт для глибокого аналізу: виміри, маршрути, перетини й тексти атласу саме для цих ознак */
function prompt(r){
 const o=[],put=(...a)=>o.push(...a),ent=h=>{const x=byId(h.id);if(!x)return'';return`  • ${x.name}${h.weak?' ('+t('не певно')+')':''}${h.at?' — '+place(M.zoneOf(...h.at),M.cell(...h.at)):''}. ${x.look}\n    ${t('Стара традиція')}: ${x.old||'—'}\n    ${t('Для самоаналізу')}: ${x.now}\n    ${t('Питання')}: ${x.ask}${x.alt?`\n    ${t('Інші трактування')}: ${x.alt.slice(0,4).join(' ')}`:''}`};
 put(t('Ти — досвідчений хіромант і уважний співрозмовник. Прочитай долоню за даними нижче. Лінії знято з фото, їхні координати приведено до карти долоні цієї людини й звірено з атласом.'),'');
 put('# '+t('Форма руки'),t('Тип: {0}. {1}',t(HT[r.type]),byId('e-'+r.type).now));r.fingers.map(byId).filter(Boolean).forEach(x=>put(`- ${x.name}: ${x.now}`));
 put('','# '+t('Лінії та їхній маршрут'));
 r.lines.forEach((l,i)=>{const kin=r.lines.filter(z=>z.kind==l.kind).length>1?' '+(r.lines.slice(0,i+1).filter(z=>z.kind==l.kind).length):'';put(`- ${lineName(l)}${kin}${l.weak?' ('+t('не певно')+')':''}. ${routeText(l)}`);
  l.branches.forEach(b=>{const a=b[0],e=b[b.length-1];put('  '+t('Гілка: {0} → {1}.',place(M.zoneOf(...a),M.cell(...a)),place(M.zoneOf(...e),M.cell(...e))))});l.gaps.forEach(b=>put('  '+t('Розрив: {0}.',place(M.zoneOf(...b[0]),M.cell(...b[0])))));
  r.hits.filter(h=>h.line==i).forEach(h=>put(ent(h)))});
 if(r.cross.length)put('','# '+t('Перетини'),...r.cross.map(c=>`- ${lineName(r.lines[c.a])} × ${lineName(r.lines[c.b])}: ${place(M.zoneOf(...c.at),M.cell(...c.at))}`));
 const G=r.hits.filter(h=>h.line<0);if(G.length)put('','# '+t('Знаки й простір між лініями'),...G.map(ent));
 const Z=[...new Set(r.lines.flatMap(l=>[l.route.start.z,l.route.end.z,l.route.start.near,l.route.end.near,...l.branches.map(b=>M.zoneOf(...b[b.length-1]).z)]).concat(r.signs.map(s=>M.zoneOf(s.x,s.y).z)).filter(Boolean))];
 put('','# '+t('Ділянки, де лінії починаються й закінчуються'),...Z.map(z=>{const x=byId('g-'+z);return`- ${x.name}: ${x.old} ${x.now}`}));
 put('','# '+t('Як відповідати'),
  '- '+t('Спершу дивись, у якій ділянці лінія починається і в яку приходить: це головне. Поясни, що це означає саме для цієї лінії. Якщо кінець на межі двох ділянок, дай обидва прочитання.'),
  '- '+t('Зв’яжи лінії між собою: що повторюється, що сперечається, як їх змінюють перетини, гілки й форма руки. Не переказуй довідник по черзі.'),
  '- '+t('Спирайся лише на ці дані. Не додавай ліній і знаків, яких тут немає. Непевні ознаки називай непевними. Якщо автори суперечать одне одному, скажи про це.'),
  '- '+t('Це самопізнання, а не вирок: жодних прогнозів про смерть, хвороби, вагітність, дату шлюбу чи гроші.'),
  '- '+t('Побудова: загальний портрет; головні лінії; рідкісні лінії, знаки й перетини; внутрішні суперечності; три питання до себе й одна вправа на тиждень. Заголовки починай з ##, решта — звичайні абзаци без таблиць і списків.'),
  '- '+t('Пиши українською, на «ти», живо й конкретно, до семисот слів. Текст читатиме диктор: числа пиши словами, без латиниці, без назв клітинок і без емодзі.'));
 return o.join('\n')}
/* без ШІ: короткий текст із атласу */
function localText(r){const o=[];r.lines.forEach((l,i)=>{const H=r.hits.filter(h=>h.line==i).map(h=>byId(h.id)).filter(Boolean);if(!H.length)return;o.push('## '+lineName(l));o.push(t('Іде з ділянки {0} до ділянки {1}.',zn(l.route.start.z),zn(l.route.end.z)));H.forEach(x=>o.push(`${x.name}. ${x.now} ${x.ask}`))});
 const e=byId('e-'+r.type);o.push('## '+t('Форма руки'),`${e.name}. ${e.now}`);return o.join('\n\n')}

/* ——— Хід читання ——— */
async function start(my){
 const A=H.PalmAI,key=await A.key();if(my!=run)return;
 if(!key)return ask(t('Для глибокого читання потрібен твій ключ Anthropic. Без нього застосунок сам знайде лише головні лінії, і не завжди точно.'),[[t('Додати ключ'),()=>{A.settings(()=>{if(my==run)start(my)})},1],[t('Без ШІ'),()=>local(my)]]);
 if(!await A.consent())return my==run&&ask(t('Щоб прочитати лінії, вирізаний знімок долоні й результат звірки підуть до Anthropic (Claude) з твого ключа. Кімнату навколо руки зафарбовано. Фото застосунок не зберігає. Одне читання коштує орієнтовно 10–20 центів із твого рахунку.'),[[t('Надіслати'),async()=>{await A.consent(true);if(my==run)see(my)},1],[t('Без ШІ'),()=>local(my)]]);
 if(my==run)see(my)}
const call=async(body,my)=>{abort=new AbortController();const r=await H.PalmAI.call({model:MODEL,...body},abort.signal);if(my!=run)throw{stale:1};return r};
function oops(e,again,my){if(e&&e.stale||my!=run)return;ask(e&&e.message||t('Не вдалося отримати відповідь.'),[[t('Спробувати ще'),again,1],...(R?[[t('Показати без аналізу'),()=>finish(localText(R),my)]]:[[t('Без ШІ'),()=>local(my)]])])}
async function see(my){state('work');hint(t('Claude шукає лінії. Це може тривати до двох хвилин'));
 try{const r=await call({max_tokens:20000,output_config:{format:{type:'json_schema',schema:SCHEMA}},messages:[{role:'user',content:[...images(),{type:'text',text:LOOK}]}]},my);
  let j;if(r.stop_reason!='end_turn')throw{message:t('Claude не завершив розбір знімка. Спробуй ще раз.')};try{j=JSON.parse(textOf(r))}catch{throw{message:t('Claude не завершив розбір знімка. Спробуй ще раз.')}}
  if(!j.usable||!(j.lines||[]).length)return ask(t('Claude не бачить на цьому знімку ліній. Спробуй інше світло.'),[[t('Перезняти'),openCam,1]]);
  R=parse(j);if(!R.lines.length)throw{message:t('Claude не завершив розбір знімка. Спробуй ще раз.')}
  R.prompt=prompt(R);await reveal(my);if(my==run)think(my)}catch(e){oops(e,()=>see(my),my)}}
async function think(my){state('work');hint(t('Claude читає маршрути ліній'));
 try{const v=await H.PalmAI.voice(),r=await call({max_tokens:12000,messages:[{role:'user',content:R.prompt+(v?'\n\n'+v:'')}]},my),x=textOf(r);if(!x||r.stop_reason=='refusal')throw{message:t('Не вдалося отримати відповідь.')};
  R.done=true;finish(x+(r.stop_reason=='max_tokens'?'…':''),my,true)}catch(e){oops(e,()=>think(my),my)}}
function local(my){state('work');hint(t('Аналізую лінії…'));setTimeout(()=>{if(my!=run)return;const m=shot.m,g=(s,ch)=>{const d=draw(mk(PW*s,PH*s),m,s).getImageData(0,0,PW*s,PH*s).data,o=new Float32Array(PW*PH*s*s);for(let i=0;i<o.length;i++)o[i]=ch?d[i*4+2]:d[i*4]*.3+d[i*4+1]*.6+d[i*4+2]*.1;return o};
  const A=analysePalm(g(1),g(2),[],null,g(1,1)).lines,L=['heart','head','life','fate'].filter(k=>A[k]).map(k=>({kind:k,px:A[k].path,bpx:[],gpx:[],ipx:[],chained:false,weak:A[k].sure==1||A[k].strength<.33}));
  if(!L.length)return ask(t('Ліній не видно. Спробуй бокове світло.'),[[t('Перезняти'),openCam,1]]);
  R=build(L,[],shot.marks,false);R.hits=R.hits.filter(h=>h.id!='f-none');R.prompt=prompt(R);reveal(my).then(()=>my==run&&finish(localText(R),my))},60)}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
async function reveal(my){hint(t('Звіряю з атласом'));const N0=R.lines.length;for(let i=1;i<=N0&&my==run;i++){paint(i);hint(`${t('Звіряю з атласом')} · ${lineName(R.lines[i-1])}`);await new Promise(r=>setTimeout(r,calm?20:Math.min(420,3200/N0)))}}
/* шари знімка: лінії → ділянки → чисте фото; перемикає дотик до фото */
const LAY=['Лінії','Ділянки','Чисте фото'];
function paint(n=99){const x=$('cv').getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(shot.base,0,0);if(layer==2)return;const f=R?R.fit:M.fit(shot.marks),P=(a,b)=>f.to(a,b).map(v=>v*S);x.lineCap=x.lineJoin='round';
 if(layer==1){for(const k in M.Z){x.beginPath();M.walk([...M.Z[k],M.Z[k][0]],8).forEach(q=>x.lineTo(...P(...q)));x.closePath();x.fillStyle=ZC[k]+'2e';x.fill();x.strokeStyle=ZC[k];x.lineWidth=2.5;x.stroke()}}
 grid(x,P,1.5,'240,214,150',true,layer==0);
 const ln=(p,c,w,d)=>{if(p.length<2)return;x.setLineDash(d?[16,14]:[]);x.beginPath();p.forEach(q=>x.lineTo(q[0]*S,q[1]*S));x.strokeStyle='rgba(12,8,20,.75)';x.lineWidth=w+5;x.stroke();x.strokeStyle=c;x.lineWidth=w;x.stroke();x.setLineDash([])};
 if(R){R.lines.slice(0,n).forEach(l=>{const c=KIND[l.kind][1],w=layer==1?4:6.5;ln(l.px,c,w,l.weak);l.bpx.forEach(b=>ln(b,c,w*.7,l.weak));
  if(layer==0)for(const q of[l.px[0],l.px[l.px.length-1]]){x.beginPath();x.arc(q[0]*S,q[1]*S,8,0,7);x.fillStyle=c;x.fill();x.lineWidth=2.5;x.strokeStyle='#120f1c';x.stroke()}});
  if(n>=R.lines.length)R.signs.forEach(s=>{x.beginPath();x.arc(s.p[0]*S,s.p[1]*S,24,0,7);x.lineWidth=4;x.strokeStyle='#fff0b8';x.stroke()})}
 if(layer==1){x.font='600 27px '+getComputedStyle(document.documentElement).getPropertyValue('--serif');x.textAlign='center';x.lineWidth=6;for(const k in M.Z){const q=P(...M.zoneCenter(k)),s=zn(k).split(/,| або /)[0];x.strokeStyle='rgba(12,8,20,.85)';x.strokeText(s,...q);x.fillStyle='#fff3d6';x.fillText(s,...q)}}}
const ZC={jupiter:'#7fa8ff',saturn:'#b9a3d9',sun:'#ffc94d',mercury:'#5fe0d0',marslow:'#ff8a6b',marsup:'#ff6b8f',plain:'#e8b48a',venus:'#6fe08a',moon:'#9fd6ff',neptune:'#8f8cff'};
$('cv').onclick=()=>{if($('scan').dataset.st!='done'||!R)return;layer=(layer+1)%3;paint();hint(t(LAY[layer])+' · '+t('торкнись фото, щоб змінити вигляд'))};
const html=s=>s.split(/\n{1,}/).map(p=>p.trim()).filter(Boolean).map(p=>/^#{1,6}\s/.test(p)?`<h4>${esc(p.replace(/^#+\s*/,'').replace(/\*\*/g,''))}</h4>`:`<p>${esc(p.replace(/^[-*•]\s+/,'')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}</p>`).join('');
const plain=s=>s.replace(/^#+\s*(.+)$/gm,(_,a)=>/[.!?…:]$/.test(a)?a:a+'.').replace(/\*\*/g,'').replace(/^[-*•]\s+/gm,'');
function finish(text,my,ai){if(my!=run)return;state('done');layer=0;paint();hint(t(LAY[0])+' · '+t('торкнись фото, щоб змінити вигляд'));
 const rows=R.lines.map((l,i)=>{const h=R.hits.filter(q=>q.line==i);return`<li style="--c:${KIND[l.kind][1]}"><b>${esc(lineName(l))}${l.weak?' ?':''}</b><span>${esc(routeText(l))}</span>${h.map(q=>`<a href="atlas.html#${q.id}">${esc(byId(q.id).name)}${q.weak?' ?':''}</a>`).join('')}</li>`}).join('')+R.hits.filter(q=>q.line<0).map(q=>`<li style="--c:#fff0b8"><b><a href="atlas.html#${q.id}">${esc(byId(q.id).name)}${q.weak?' ?':''}</a></b>${q.at?`<span>${esc(place(M.zoneOf(...q.at),M.cell(...q.at)))}</span>`:''}</li>`).join('');
 $('out').innerHTML=`<article class="lamp"><button id="say" class="ico" aria-label="${t('Озвучити')}">🔊</button>${html(text)}${ai?`<button id="flag">${t('⚑ Поскаржитися')}</button>`:''}</article><details><summary>${t('Звірено з атласом')} · ${R.hits.length}</summary><ul class="hits">${rows}</ul></details><details><summary>${t('Промт для глибокого аналізу')}</summary><button id="copy">${t('Скопіювати')}</button><pre>${esc(R.prompt)}</pre></details>`;
 $('out').hidden=false;$('out').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='flag')H.PalmAI.report(text);if(b.id=='copy'){try{await navigator.clipboard.writeText(R.prompt);b.textContent=t('Скопійовано')}catch{b.textContent=t('Браузер не дозволив копіювання.')}}};
 $('say').addEventListener('click',()=>N.speak([plain(text)],$('say')));
 H.PalmAI.diary(plain(text));if(ai)N.speak([plain(text)],$('say'))}
(async()=>{try{BOOK=await(await fetch('book-'+N.LANG+'.json')).json();openCam()}catch(e){hint(t('Текст не завантажився. Закрий розділ і відкрий його знову.'))}})();
}
