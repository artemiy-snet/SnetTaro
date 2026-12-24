{
const $=i=>document.getElementById(i),TR=window.PALM_TR||{};
const t=(k,...v)=>(TR[k]||k).replace(/\{(\d)\}/g,(_,d)=>v[d]);
{const w=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT,{acceptNode:n=>/SCRIPT|STYLE/.test(n.parentNode.nodeName)?2:1});for(let n;n=w.nextNode();){const k=n.nodeValue.trim();if(TR[k])n.nodeValue=n.nodeValue.replace(k,TR[k])}document.title=t('Лінії долоні')}

const KIND={heart:['Серце','#ff6b6b','palm'],head:['Голова','#5db7ff','palm'],life:['Життя','#6fe08a','palm'],fate:['Доля','#e79bff','palm'],sun:['Лінія Сонця','#ffc94d','palm'],mercury:['Меркурій','#5fe0d0','palm'],mars:['Марс','#a4f08c','palm'],influence:['Вплив','#b48bff','palm'],girdle:['Пояс Венери','#ff9ecb','palm'],intuition:['Інтуїція','#e8e4ff','palm'],solomon:['Кільце Соломона','#fff08a','palm'],saturn:['Кільце Сатурна','#ffa25e','palm'],lasciva:['Via Lasciva','#7ff0ff','palm'],bracelets:['Браслети','#ffbf94','palm'],
 bond:["Зв'язки",'#ff9ecb','edge'],travel:['Подорожі','#9fd6ff','edge'],bars:['Суглоби','#ffc94d','thumb'],rays:['Лінії Венери','#ff9ecb','thumb']};
const OPTS={bond:['r-one','r-many','r-up','r-fork','r-down','r-break','r-chain','r-island','r-sun','r-children'],travel:['n-travel'],bars:['t-bars','t-line','t-two','t-barley','t-open','t-small','t-torn'],rays:['t-rays']};
const pickOf=(q,n)=>q=='bond'?(n>1?'r-many':'r-one'):q=='bars'?(n==1?'t-line':n==2?'t-two':'t-bars'):OPTS[q][0];
const MODES={palm:'Долоня',edge:'Ребро під мізинцем',thumb:'Бік великого пальця'};
let MODE='palm';
let BOOK=null;
const ENTRY={h1:'h-jupiter',h2:'h-between',h3:'h-saturn',h4:'h-straight',m1:'m-straight',m2:'m-gentle',m3:'m-moon',m4:'m-short',l1:'l-wide',l2:'l-near',l3:'l-short',f1:'f-wrist',f2:'f-middle',f3:'f-moon',s1:'s-moon',s2:'s-mars',s3:'s-fate',s4:'s-heart',c1:'c-straight',c2:'c-touch',x1:'n-mars',g1:'n-girdle',i1:'n-intuition',o1:'n-solomon',t1:'n-saturn',n1:'r-influence',v1:'n-lasciva',b1:'n-bracelets'},ABSENT={fate:'f-none',sun:'s-none',mercury:'c-none'};
const CARD={h1:'Закохані',h2:'Помірність',h3:'Пустельник',h4:'Королева Мечів',m1:'Імператор',m2:'Справедливість',m3:'Місяць',m4:'Лицар Мечів',l1:'Сонце',l2:'Четвірка Пентаклів',l3:'Смерть як зміна',f1:'Колісниця',f2:'Вісімка Пентаклів',f3:'Зірка',none:'Блазень'};
const byId=id=>{for(const c of BOOK.chapters)for(const x of c.items)if(x.id==id)return x};
const entry=(k,p)=>p=='none'?(k=='fate'?byId('f-none'):{name:t('Лінії не видно'),look:t('Лінію не помічено. Це може бути слабка складка або світло.'),old:'',now:'',ask:t('Що в цій темі я ще не роздивився?')}):p?byId(ENTRY[p]||p):null;
const HT={earth:'Земля',air:'Повітря',water:'Вода',fire:'Вогонь'};
const kinds=Object.keys(KIND),KEY='snettaro_palm_base_v1';
let mine=[];try{mine=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
let cur='heart',src=null,drawing=false,stroke=null,lines={},type='earth',example=true,wipeArm=0;
const PT=[['Основа вказівного',.38,.42],['Основа мізинця',.66,.49],['Середина зап\'ястя',.47,.86],['Кінчик середнього',.52,.1]];
const PTS={palm:PT,edge:[['Основа мізинця',.5,.16],["Зап'ястя з цього боку",.5,.86]],thumb:[['Кінчик великого пальця',.5,.12],["Зап'ястя з цього боку",.5,.88]]};
const start=()=>PTS[MODE].map(p=>[p[1],p[2]]);
let palmW=0,pts=start(),FIN=null,FEAT=[],fp={index:'mid',middle:'mid',ring:'mid',little:'mid',gap:null,tlen:'mid',thumb:null,joint:null};
let MARKS=[],MNT=new Set(),placing=null,THUMB=null,KNOT=null;
const cv=$('cv'),cx=cv.getContext('2d'),S=3,newWarp=()=>{const c=document.createElement('canvas');c.width=PW*S;c.height=PH*S;return c};let warp=newWarp();
const VIEW={edge:{src:null,warp:newWarp(),pts:PTS.edge.map(p=>[p[1],p[2]]),palmW:0},thumb:{src:null,warp:newWarp(),pts:PTS.thumb.map(p=>[p[1],p[2]]),palmW:0}};
const inMode=()=>kinds.filter(k=>KIND[k][2]==MODE);
const say=t=>$('status').textContent=t;
const byTemplate=(k,id)=>{const path=spline(BASE[k].find(v=>v.id==id).p);return{path,pick:id,rank:rank(k,path),how:'example'}};
lines={heart:byTemplate('heart','h2'),head:byTemplate('head','m2'),life:byTemplate('life','l1'),fate:{path:null,pick:'none',rank:[],how:'example'}};
const blank=how=>({path:null,pick:null,rank:[],how});
for(const k of kinds)if(!lines[k])lines[k]=blank('example');
lines.bond={paths:[[[84,62],[130,60],[196,57]],[[96,84],[140,83],[188,80]]],pick:'r-many',rank:[],how:'example'};lines.travel={paths:[[[92,232],[140,230],[190,232]],[[88,262],[150,261],[206,258]]],pick:'n-travel',rank:[],how:'example'};
lines.bars={paths:[[[104,112],[150,109],[196,112]],[[106,120],[150,118],[192,120]]],pick:'t-bars',rank:[],how:'example'};lines.rays={paths:[[[96,232],[150,240],[206,236]],[[92,262],[150,272],[208,266]]],pick:'t-rays',rank:[],how:'example'};
const has=L=>L.path||(L.paths&&L.paths.length);
function setMode(m){if(m==MODE)return;VIEW[MODE]={src,warp,pts,palmW};MODE=m;({src,warp,pts,palmW}=VIEW[m]);cur=inMode()[0];drawing=false;stroke=null;closeAlign();dots();render();say(src?t('Перевір лінії на знімку.'):t(m=='palm'?'Приклад на схемі. Наведи камеру на долоню: знімок зробиться сам. Фото не залишає телефон.':m=='edge'?'Приклад на схемі. Зніми ребро долоні: мізинець угорі, легко зігнутий. Фото не залишає телефон.':'Приклад на схемі. Зніми великий палець збоку: кінчик угорі. Фото не залишає телефон.'))}

const HAND=new Path2D('M92 360 C84 325 40 285 12 238 C-6 205 -34 170 -40 140 C-38 118 -14 118 2 136 C18 156 36 172 50 160 C66 140 72 95 72 45 L70 -40 L118 -40 L120 38 Q124 46 128 38 L130 -60 L172 -60 L173 42 Q177 50 181 44 L190 -40 L224 -40 L219 70 Q222 84 228 78 L254 -10 L286 4 L258 100 C262 160 256 235 236 290 C226 320 222 340 222 360 Z');
const SIDE={edge:new Path2D('M112 -10 L112 22 Q92 40 84 80 C70 150 74 250 96 370 L212 370 C230 250 226 150 214 80 Q206 40 184 22 L184 -10 Z'),thumb:new Path2D('M118 40 Q122 6 150 4 Q178 6 182 40 L186 100 Q194 118 192 150 C214 190 226 270 214 370 L88 370 C76 270 88 190 108 150 Q106 118 114 100 Z')};
// вигляд знімка: вирівняне світло або негатив, щоб складки було видно оком
let look='photo',bare=false,enh={};
const LOOKS={photo:'Фото',contrast:'Контраст',negative:'Негатив'};
function enhanced(){
 const key=[look,warp.ver];if(enh.c&&enh.k==key.join()&&enh.w==warp)return enh.c;
 const W=PW*2,H=PH*2,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(warp,0,0,W,H);const im=x.getImageData(0,0,W,H),d=im.data,N=(W+1)*(H+1),A=new Float64Array(N),Q=new Float64Array(N);
 for(let y=0;y<H;y++){let a=0,q=0;for(let X=0;X<W;X++){const i=(y*W+X)*4,v=d[i+2]*.7+d[i+1]*.3,j=(y+1)*(W+1)+X+1;a+=v;q+=v*v;A[j]=A[j-W-1]+a;Q[j]=Q[j-W-1]+q}}
 const box=(I,X,y,r)=>{const a=Math.max(0,X-r),b=Math.min(W,X+r+1),e=Math.max(0,y-r),f=Math.min(H,y+r+1);return(I[f*(W+1)+b]-I[e*(W+1)+b]-I[f*(W+1)+a]+I[e*(W+1)+a])/((b-a)*(f-e))};
 for(let y=0;y<H;y++)for(let X=0;X<W;X++){const mean=box(A,X,y,28),sd=Math.sqrt(Math.max(0,box(Q,X,y,40)-box(A,X,y,40)**2)),k=Math.max(0,Math.min(1,.55+(box(A,X,y,1)-mean)/(sd+3)*.24)),i=(y*W+X)*4,g=look=='negative'?1-k:k;d[i]=18+g*237;d[i+1]=15+g*220;d[i+2]=28+g*160}
 x.putImageData(im,0,0);const o=document.createElement('canvas');o.width=warp.width;o.height=warp.height;o.getContext('2d').drawImage(c,0,0,o.width,o.height);enh={c:o,k:key.join(),w:warp};return o}
function paint(){
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#1b1428';cx.fillRect(0,0,cv.width,cv.height);
 if(src)cx.drawImage(look=='photo'?warp:enhanced(),0,0);
 else{cx.setTransform(S,0,0,S,0,0);{const g=cx.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#3a2f5c');g.addColorStop(1,'#221a38');cx.fillStyle=g;cx.fill(MODE=='palm'?HAND:SIDE[MODE]);cx.shadowColor='rgba(226,184,102,.6)';cx.shadowBlur=18;cx.strokeStyle='#c9a24b';cx.lineWidth=1.4;cx.stroke(MODE=='palm'?HAND:SIDE[MODE]);cx.shadowBlur=0}}
 cx.setTransform(S,0,0,S,0,0);cx.lineCap=cx.lineJoin='round';
 const ln=(p,c,w,d)=>{if(!p||p.length<2)return;cx.setLineDash(d?[6,6]:[]);cx.beginPath();p.forEach(q=>cx.lineTo(q[0],q[1]));cx.strokeStyle='#120f1cb0';cx.lineWidth=w+2.4;cx.stroke();cx.strokeStyle=c;cx.lineWidth=w;cx.stroke()};
 const all=(k,w)=>{const L=lines[k];(L.paths||[L.path]).forEach(p=>ln(p,KIND[k][1],w,L.sure==1))};
 if(!(bare&&src&&!drawing)){for(const k of inMode())if(k!=cur&&!(lines[k].sure==1&&MODE=='palm'))all(k,1.8);
 if(!stroke||lines[cur].paths)all(cur,3.6);}if(stroke)ln(stroke,KIND[cur][1],3.6);cx.setLineDash([]);
 if(MODE=='palm'&&!(bare&&src)){MARKS.forEach((q,i)=>{cx.strokeStyle='#120f1c';cx.lineWidth=4;cx.beginPath();cx.arc(q.x,q.y,11,0,7);cx.stroke();cx.strokeStyle='#fff0b8';cx.lineWidth=1.8;cx.stroke();cx.font='700 11px system-ui';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#120f1c';cx.strokeText(i+1,q.x+15,q.y-8);cx.fillStyle='#fff0b8';cx.fillText(i+1,q.x+15,q.y-8)});
  for(const k of MNT){const c=MOUNTS[k];cx.beginPath();cx.arc(c[0],c[1],k=='venus'||k=='moon'?30:17,0,7);cx.fillStyle='rgba(255,178,122,.28)';cx.fill();cx.strokeStyle='#ffb27a';cx.lineWidth=1.4;cx.stroke()}}
}
function render(){
 if(!BOOK)return;NARR&&NARR.stop();
 paint();const L=lines[cur];
 $('looks').hidden=!src;$('looks').innerHTML=Object.keys(LOOKS).map(k=>`<button class="chip" data-l="${k}" aria-pressed="${look==k}">${t(LOOKS[k])}</button>`).join('')+`<button class="chip" data-l="bare" aria-pressed="${bare}">${t('Без ліній')}</button>`;
 $('modes').innerHTML=Object.keys(MODES).map(m=>`<button class="chip" data-m="${m}" aria-pressed="${m==MODE}">${t(MODES[m])}</button>`).join('');
 $('tabs').innerHTML=inMode().map(k=>`<button class="chip dot${has(lines[k])||k==cur?'':' off'}" data-k="${k}" aria-pressed="${k==cur}" style="--c:${KIND[k][1]}">${t(KIND[k][0])}${lines[k].sure==1&&MODE=='palm'?' ?':''}</button>`).join('');
 const top=L.rank[0];
 $('note').textContent=L.paths&&L.how!='example'?(L.paths.length?t('Рисок знайдено: {0}. Перевір їх на фото: це підказка, а не точний підрахунок.',L.paths.length):t('Лінію не знайдено. Якщо ти її бачиш — обведи пальцем.')):L.how=='example'?t('Приклад. Обведи лінію, щоб побачити свій результат.'):drawing?t('Проведи пальцем по лінії на долоні.'):!L.path?t('Лінію не знайдено. Якщо ти її бачиш — обведи пальцем.'):L.how=='draw'?t('Порівняно з твоїм обведенням.'):(L.sure==1?t('Можлива лінія. Складка слабка, звір її з фото.'):L.strength<.33?t('Складка слабка — перевір лінію на фото.'):t('Складка чітка. Порівняй лінію з фото.'))+(L.rank[1]&&top.sim-L.rank[1].sim<8?' '+t('Два варіанти дуже близькі: обери сам.'):'');
 const sims=Object.fromEntries(L.rank.map(r=>[r.id,r.sim]));
 const base=BASE[cur],ids=!base?OPTS[cur]:L.rank.length?L.rank.map(r=>r.id):base.map(v=>v.id);
 $('vars').innerHTML=ids.map(id=>{const e=entry(cur,id);let pic;
  if(base){const d=spline(base.find(v=>v.id==id).p).map(p=>p.map(n=>n.toFixed(0)).join()).join(' ');pic=`<svg viewBox="0 0 300 360" aria-hidden="true"><path d="M92 360C84 325 40 285 30 230 50 160 72 95 72 40H240L258 100C262 160 256 235 236 290 226 320 222 340 222 360Z" fill="#33284f" stroke="#8a7238" stroke-width="5"/><polyline points="${d}" fill="none" stroke="${KIND[cur][1]}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
  else pic=PalmShapes.draw(e.shape,KIND[cur][1],'');
  return`<button data-v="${id}" aria-pressed="${L.pick==id}">${pic}<span>${e.name}</span>${id in sims?`<i>${sims[id]}%</i>`:''}</button>`}).join('');
 const x=entry(cur,L.pick);
 $('read').hidden=!x;$('read').innerHTML=x?`<h2>${t(KIND[cur][0])}: ${x.name}</h2><p class="dim">${x.look}</p>${[[t('Стара традиція'),x.old],[t('Для самоаналізу'),x.now],[t('Питання до себе'),x.ask,1],[t('Карта-перегук'),CARD[L.pick]&&(L.pick!='none'||cur=='fate')?t(CARD[L.pick]):'']].filter(r=>r[1]).map(r=>`<h4>${r[0]}</h4><p${r[2]?' class="ask"':''}>${r[1]}</p>`).join('')}<div class="row"><button id="sayLine" class="say">${t('🔊 Озвучити лінію')}</button>${x.id?`<a class="btn" href="atlas.html#${x.id}">${t('Відкрити в атласі')}</a>`:''}</div>${x.alt?`<details class="alt"><summary>${BOOK.ui.alt} · ${x.alt.length}</summary><p class="dim">${BOOK.ui.altnote}</p><ul>${x.alt.map(z=>`<li>${z}</li>`).join('')}</ul><div class="row"><button class="say" id="sayAlt">${t('🔊 Озвучити')}</button></div></details>`:''}`:'';
 $('draw').textContent=drawing?t('Скасувати обведення'):t('Обвести пальцем');$('draw').setAttribute('aria-pressed',drawing);
 extras();
 cv.style.touchAction=drawing?'none':'auto';
 $('types').innerHTML=Object.keys(HT).map(k=>`<button data-t="${k}" aria-pressed="${k==type}" class="chip">${t(HT[k])}</button>`).join('');
 $('typeText').textContent=byId('e-'+type).now;
 $('count').textContent=t('Вбудованих зразків: {0}. Твоїх: {1}.',Object.values(BASE).reduce((s,b)=>s+b.length,0),mine.length);
}
$('looks').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;if(b.dataset.l=='bare')bare=!bare;else look=b.dataset.l;render()};
$('modes').onclick=e=>{const b=e.target.closest('[data-m]');if(b)setMode(b.dataset.m)};
$('tabs').onclick=e=>{const b=e.target.closest('[data-k]');if(b){cur=b.dataset.k;drawing=false;stroke=null;render()}};
$('vars').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const L=lines[cur];L.pick=b.dataset.v;
 if(BASE[cur]&&(!L.path||L.how=='example')){lines[cur]={...byTemplate(cur,L.pick),how:src?'manual':'example'}}render()};
$('types').onclick=e=>{const b=e.target.closest('[data-t]');if(b){type=b.dataset.t;render()}};
$('none').onclick=()=>{lines[cur]={path:null,paths:BASE[cur]?undefined:[],pick:'none',rank:[],how:'manual'};drawing=false;render()};
$('draw').onclick=()=>{drawing=!drawing;stroke=null;render();if(drawing)cv.scrollIntoView({block:'center',behavior:'smooth'})};
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*PW,(e.clientY-r.top)/r.height*PH]};
cv.onclick=e=>{if(!placing||MODE!='palm')return;const p=pos(e);MARKS.push({t:placing,x:p[0],y:p[1],mount:mountOf(...p),own:1});placing=null;render()};
cv.onpointerdown=e=>{if(!drawing)return;cv.setPointerCapture(e.pointerId);stroke=[pos(e)];paint()};
cv.onpointermove=e=>{if(!stroke)return;const p=pos(e);if(dist(p,stroke[stroke.length-1])>2.5){stroke.push(p);paint()}};
cv.onpointerup=()=>{if(!stroke)return;const p=stroke;stroke=null;let len=0;for(let i=1;i<p.length;i++)len+=dist(p[i-1],p[i]);
 if(len<30){say(t('Лінія закоротка. Проведи ще раз.'));paint();return}
 if(!BASE[cur]){const L=lines[cur],q=[...(L.how=='example'?[]:L.paths||[]),p];lines[cur]={paths:q,rank:[],how:'draw',pick:pickOf(cur,q.length)};drawing=false;render();return}
 const r=rank(cur,p,mine);lines[cur]={path:p,rank:r,pick:r[0].id,how:'draw'};drawing=false;example=false;say(t('{0}: найближчий зразок — «{1}», {2}%.',t(KIND[cur][0]),entry(cur,r[0].id).name,r[0].sim));render()};
cv.onpointercancel=()=>{stroke=null;paint()};

$('file').onchange=$('snap').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 const url=URL.createObjectURL(f),im=new Image;im.src=url;
 try{await im.decode()}catch{URL.revokeObjectURL(url);say(t('Цей формат не відкрився. Обери JPG або PNG.'));return}
 const k=Math.min(1,2600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
 src=c;$('img').src=c.toDataURL('image/jpeg',.85);pts=start();if(MODE=='palm')FIN=THUMB=KNOT=null;
 if(MODE!='palm'){openAlign(SIDEMSG());return}
 const q=autoPoints(c);if(q)pts=q;openAlign(q?t('Рука знайдена, точки стоять. Перевір їх і натисни «Знайти лінії».'):t('Руку не розпізнано. Постав чотири точки сам.'))};
const small=(c,m)=>{const k=m/Math.max(c.width,c.height),o=document.createElement('canvas');o.width=c.width*k|0;o.height=c.height*k|0;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,o.width,o.height);return x.getImageData(0,0,o.width,o.height)};
function autoPoints(c,start){const d=small(c,160),M=skinMask(d.data,d.width,d.height);if(!M)return null;const f=fitHand(M,start?[start,...photoStarts(M)]:photoStarts(M));palmW=0;if(!(f.i>.65&&f.o<.25))return null;palmW=palmWidth(M,f.p)/M.w;readFingers(c,f.p,d.width);return anchors(M,f.p).map(p=>p.map(v=>Math.max(0,Math.min(1,v))))}

const SIDEMSG=()=>t(MODE=='edge'?'Постав дві точки: основа мізинця вгорі, складка зап\'ястя внизу.':'Постав дві точки: кінчик великого пальця вгорі, складка зап\'ястя внизу.');
function closeAlign(){$('align').hidden=true;$('result').hidden=$('info').hidden=false;$('again').hidden=!src}
function openAlign(msg){$('align').hidden=false;$('result').hidden=$('info').hidden=true;$('again').hidden=true;drawing=false;$('flip').hidden=MODE!='palm';$('alignNote').textContent=MODE=='palm'?t('Перетягни чотири точки на свої місця. Від них залежить точність. Якщо великий палець на фото праворуч, спершу натисни «Інша рука».'):SIDEMSG();$('img').src=src.toDataURL('image/jpeg',.85);say(msg||t('Постав точки на свої місця.'));place()}
$('again').onclick=()=>openAlign();
const dots=()=>{$('pts').innerHTML=PTS[MODE].map((p,i)=>`<button class="pt" data-i="${i}" aria-label="${t(p[0])}. ${t('Рухай стрілками')}"><b>${t(p[0])}</b></button>`).join('')};dots();
const place=()=>document.querySelectorAll('.pt').forEach((b,i)=>{b.style.left=pts[i][0]*100+'%';b.style.top=pts[i][1]*100+'%'});
$('flip').onclick=()=>{palmW=0;pts=pts.map(p=>[1-p[0],p[1]]);place()};
const lp=$('loupe'),lx=lp.getContext('2d');
function loupe(p){lp.hidden=false;lp.style.left=p[0]<.5?'auto':'8px';lp.style.right=p[0]<.5?'8px':'auto';const w=src.width*.16;lx.fillStyle='#120f1c';lx.fillRect(0,0,240,240);lx.drawImage(src,p[0]*src.width-w/2,p[1]*src.height-w/2,w,w,0,0,240,240);lx.strokeStyle='#d8b25c';lx.lineWidth=3;lx.beginPath();lx.moveTo(120,90);lx.lineTo(120,150);lx.moveTo(90,120);lx.lineTo(150,120);lx.stroke()}
let drag=null;const cl=v=>Math.max(0,Math.min(1,v));
$('pts').onpointerdown=e=>{const b=e.target.closest('.pt');if(!b)return;b.setPointerCapture(e.pointerId);const i=+b.dataset.i,r=$('photo').getBoundingClientRect();drag={i,dx:pts[i][0]-(e.clientX-r.left)/r.width,dy:pts[i][1]-(e.clientY-r.top)/r.height};loupe(pts[i])};
$('pts').onpointermove=e=>{if(!drag)return;const r=$('photo').getBoundingClientRect();pts[drag.i]=[cl((e.clientX-r.left)/r.width+drag.dx),cl((e.clientY-r.top)/r.height+drag.dy)];place();loupe(pts[drag.i])};
$('pts').onpointerup=$('pts').onpointercancel=()=>{drag=null;lp.hidden=true};
$('pts').onkeydown=e=>{const b=e.target.closest('.pt'),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!b||!d)return;e.preventDefault();const p=pts[+b.dataset.i];p[0]=cl(p[0]+d[0]*.005);p[1]=cl(p[1]+d[1]*.005);place()};
$('find').onclick=find;
function find(){say(t('Аналізую лінії…'));$('find').disabled=true;setTimeout(()=>{try{MODE=='palm'?findPalm():findSide()}finally{$('find').disabled=false}},40)}
function findSide(){
 const A=pts.map(p=>[p[0]*src.width,p[1]*src.height]);if(dist(A[0],A[1])<src.height*.12){openAlign(t('Точки надто близько. Розстав їх за підписами.'));return}
 const m=sideMap(A[0],A[1]),dr=(c,s,dx)=>{const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.fillStyle='#1b1428';x.fillRect(0,0,c.width,c.height);x.setTransform(m[0]*s,m[3]*s,m[1]*s,m[4]*s,(m[2]+dx)*s,m[5]*s);x.imageSmoothingQuality='high';x.drawImage(src,0,0);return x};
 dr(warp,S,70);warp.ver=(warp.ver||0)+1;const c=document.createElement('canvas');c.width=SW;c.height=SH;const d=dr(c,1,0).getImageData(0,0,SW,SH).data,g=new Float32Array(SW*SH);for(let i=0;i<g.length;i++)g[i]=d[i*4]*.3+d[i*4+1]*.6+d[i*4+2]*.1;
 const z=small(src,220),k=z.width/src.width,M=skinMask(z.data,z.width,z.height,[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2,.05]);let mask=null;
 if(M){mask=new Float32Array(SW*SH);const D=m[0]*m[4]-m[1]*m[3];for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){const u=x-m[2],v=y-m[5],X=(m[4]*u-m[1]*v)/D*k|0,Y=(m[0]*v-m[3]*u)/D*k|0;mask[y*SW+x]=X>=0&&Y>=0&&X<M.w&&Y<M.h?M.l[Y*M.w+X]:0}}
 const R=sideRead(sideLines(g,mask),MODE);let n=0;
 for(const q of inMode()){const p=(R[q]||[]).map(l=>l.path.map(a=>[a[0]+70,a[1]]));n+=p.length;lines[q]={paths:p,rank:[],how:'auto',sure:1,pick:p.length?pickOf(q,p.length):null}}
 closeAlign();say(n?t('Знайдено рисок: {0}. Перевір кожну на фото.',n):t('Рисок не видно. Спробуй бокове світло або обведи їх пальцем.'));render();$('status').scrollIntoView({block:'start'})}
// Якість знімка: тінь на долоні, різкість, скільки пікселів припадає на долоню
const QPOLY=[[72,45],[172,35],[222,48],[255,90],[250,175],[236,250],[215,310],[105,320],[80,290],[60,245],[60,200],[75,160],[80,120]];
function quality(px){
 const g=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(warp,0,0,w,h);return x.getImageData(0,0,w,h).data};
 const d=g(PW,PH),y=new Float32Array(PW*PH);for(let i=0;i<y.length;i++)y[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 const b=blur(y,7),v=[];for(let i=0;i<b.length;i+=3)if(inPoly(QPOLY,i%PW,i/PW|0))v.push(b[i]);v.sort((p,q)=>p-q);const hi=v[v.length*.75|0]||1,shade=v[v.length*.06|0]/hi;
 // різкість: дрібний рельєф шкіри відносно яскравості
 const W=PW*3,H=PH*3,e=g(W,H);let s=0,n=0;for(let Y=6;Y<H-6;Y+=2)for(let X=6;X<W-6;X+=2){if(!inPoly(QPOLY,X/3,Y/3))continue;const i=(Y*W+X)*4+1,q=(e[i]*4+e[i-4]+e[i+4]+e[i-W*4]+e[i+W*4])/8,o=(e[i-20]+e[i+20]+e[i-W*20]+e[i+W*20])/4;s+=Math.abs(q-o);n++}
 return{shade,sharp:s/n/hi*100,px,dark:hi<70}}
let QUAL=null;
const badPhoto=()=>QUAL&&(QUAL.shade<.5||QUAL.sharp<QSH||QUAL.px<QPX||QUAL.dark);
const QSH=.5,QPX=380; // підібрано на 10 руках: чіткі 0,65–1,9, розмиті здебільшого до 0,45
function findPalm(){
 const a=pts.map(p=>[p[0]*src.width,p[1]*src.height]),inv0=affine(CAN,a.slice(0,3));let m=affine(a.slice(0,3),CAN),inv=inv0;
 if(!m||!inv||Math.abs(inv[0]*inv[4]-inv[1]*inv[3])<.02){say(t('Точки стоять майже в одну лінію. Розстав їх за підписами.'));return}
 const draw=(c,s)=>{const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.fillStyle='#1b1428';x.fillRect(0,0,c.width,c.height);x.setTransform(m[0]*s,m[3]*s,m[1]*s,m[4]*s,m[2]*s,m[5]*s);x.imageSmoothingQuality='high';x.drawImage(src,0,0);return x};
 const blueOf=()=>{const c=document.createElement('canvas');c.width=PW;c.height=PH;const d=draw(c,1).getImageData(0,0,PW,PH).data,g=new Float32Array(PW*PH);for(let i=0;i<g.length;i++)g[i]=d[i*4+2];return g};
 // сітку ліній підганяємо до цієї руки: три головні лінії разом показують, де вона зсунута чи повернута
 const pose=findPose(creaseMap(blueOf())),b3=CAN.map(p=>ap(inv0,posed(pose,p)));m=affine(b3,CAN);inv=affine(CAN,b3);
 draw(warp,S);warp.ver=(warp.ver||0)+1;const c=document.createElement('canvas');c.width=PW;c.height=PH;const d=draw(c,1).getImageData(0,0,PW,PH).data,g=new Float32Array(PW*PH);
 for(let i=0;i<g.length;i++)g[i]=d[i*4]*.3+d[i*4+1]*.6+d[i*4+2]*.1;
 const c2=document.createElement('canvas');c2.width=PW*2;c2.height=PH*2;const d2=draw(c2,2).getImageData(0,0,PW*2,PH*2).data,g2=new Float32Array(PW*PH*4);for(let i=0;i<g2.length;i++)g2[i]=d2[i*4]*.3+d2[i*4+1]*.6+d2[i*4+2]*.1;
 const z=small(src,220),zk=z.width/src.width,ZM=skinMask(z.data,z.width,z.height),skin=ZM&&((X,Y)=>{const q=ap(inv,[X,Y]),a=q[0]*zk|0,b=q[1]*zk|0;return a>=0&&b>=0&&a<ZM.w&&b<ZM.h&&ZM.l[b*ZM.w+a]>.5});
 const R=analysePalm(g,g2,mine,skin,blueOf()),f=R.lines;QUAL=quality(dist(a[0],a[2]));const poor=badPhoto();FEAT=poor?R.feat.filter(x=>!['l-over','h-break','f-break','m-dual','z-sister'].includes(x)):R.feat;MARKS=poor?[]:R.marks;MNT=new Set();placing=null;let n=0,maybe=0;
 for(const k of inMode()){const L=f[k];if(L)L.sure==1?maybe++:n++;lines[k]=L?{...L,pick:L.rank[0].id,how:'auto'}:{path:null,pick:k=='fate'?'none':null,rank:[],how:'auto'}}
 const base=ap(inv0,[145,42]),palm=dist(base,a[2]),fin=dist(base,a[3])/palm,wid=(palmW?palmW*src.width:dist(ap(inv0,[74,140]),ap(inv0,[254,140])))/palm;
 if(wid<.5||wid>1.2){openAlign();say(t('Пропорції не схожі на долоню. Перевір, чи не переплутані вказівний і мізинець.'));$('status').scrollIntoView({block:'start'});return}
 Object.assign(fp,{index:'mid',middle:'mid',ring:'mid',little:'mid',gap:null,tlen:'mid',thumb:null,joint:null});
 if(THUMB){if(THUMB.index)fp.tlen=THUMB.index>1.02?'long':THUMB.index<.68?'short':'mid';if(THUMB.bend>25&&THUMB.bend<60)fp.thumb='p-thumb-supple'}
 if(KNOT)fp.joint=KNOT>1.08?'p-knotty':KNOT<.96?'p-smooth':null;
 if(FIN){const q=FIN.ratio,b=(v,s,l)=>v<s?'short':v>l?'long':'mid';fp.index=b(q[0]/q[2],.88,1.03);fp.ring=b(q[2]/q[0],.97,1.12);fp.middle=b(fin,.64,.86);fp.little=b(q[3]/q[2],.63,.8);const G=FIN.gap,m=G.indexOf(Math.max(...G)),o=[...G].sort((x,y)=>y-x);fp.gap=o[0]>11&&o[0]>o[1]*1.4?'p-gap-'+(m+1):null}
 type=wid>=.72?(fin<.82?'earth':'air'):(fin<.82?'fire':'water');
 $('ratio').textContent=t('Орієнтовно за точками: ширина долоні {0}% її довжини, середній палець {1}%. Якщо не згоден — обери сам.',Math.round(wid*100),Math.round(fin*100));
 
 example=false;cur='heart';$('align').hidden=true;$('result').hidden=$('info').hidden=false;$('again').hidden=false;say(n+maybe?t('Чітких ліній: {0}. Можливих: {1}. Перевір кожну.',n,maybe):t('Ліній не видно. Спробуй бокове світло або обведи їх пальцем.'));render();$('status').scrollIntoView({block:'start'})}
$('ratio').textContent=t('Долоня квадратна чи довга? Пальці короткі чи довгі? Обери тип або додай фото.');
$('save').onclick=()=>{const add=kinds.filter(k=>BASE[k]&&lines[k].path&&BASE[k].some(v=>v.id==lines[k].pick)&&['auto','draw'].includes(lines[k].how)&&!lines[k].saved);
 if(!add.length){say(t('Нових ліній немає. Спершу додай фото або обведи лінію.'));$('count').textContent=t('Нових ліній для збереження немає.');return}
 const next=[...mine,...add.map(k=>({kind:k,id:lines[k].pick,path:resample(lines[k].path,8).map(p=>p.map(Math.round))}))].slice(-200);
 try{localStorage.setItem(KEY,JSON.stringify(next));mine=next;add.forEach(k=>lines[k].saved=true);render();$('count').textContent+=' '+t('Додано: {0}.',add.length)}catch{$('count').textContent=t('Браузер не дозволив зберегти. Скопіюй базу.')}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({base:BASE,mine}));$('count').textContent=t('Базу скопійовано у форматі JSON.')}catch{$('count').textContent=t('Браузер не дозволив копіювання.')}};
$('wipe').onclick=()=>{if(!mine.length){$('count').textContent=t('Твоїх зразків ще немає.');return}
 if(Date.now()-wipeArm>5000){wipeArm=Date.now();$('count').textContent=t('Натисни «Очистити» ще раз, щоб стерти твої зразки ({0}).',mine.length);return}
 mine=[];wipeArm=0;try{localStorage.removeItem(KEY)}catch{}kinds.forEach(k=>delete lines[k].saved);render()};
const NARR=window.Narr;
const FN={index:'Вказівний',middle:'Середній',ring:'Підмізинний',little:'Мізинець'},SZ={short:'короткий',mid:'середній',long:'довгий'};
function readFingers(c,p,w0){const d=small(c,260),k=d.width/w0,M=skinMask(d.data,d.width,d.height);FIN=THUMB=KNOT=null;if(!M)return;
 const q=climb(soft(M,1),[p[0]*k,p[1]*k,p[2]*k,p[3],p[4],p[5]],[8,8,.04,.05,.03],12).p;FIN=measureFingers(M,q);THUMB=measureThumb(M,q,FIN);
 if(FIN){const h=small(c,1000),H=skinMask(h.data,h.width,h.height),s=h.width/d.width,up=v=>v.map(a=>[a[0]*s,a[1]*s]);if(H)KNOT=measureKnots(H,{base:up(FIN.base),tip:up(FIN.tip)})}}
const fingerIds=()=>[...Object.keys(FN).filter(f=>fp[f]!='mid').map(f=>`p-${f}-${fp[f]}`),fp.gap,fp.tlen!='mid'&&'p-thumb-'+fp.tlen,fp.thumb,fp.joint].filter(Boolean);
const mini=id=>{const x=byId(id);return`<details class="mini"><summary>${x.name}</summary><p class="dim">${x.look}</p><p>${x.now}</p><p class="ask">${x.ask}</p>${x.alt?`<p class="dim">${BOOK.ui.alt}: ${x.alt.join(' ')}</p>`:''}<a href="atlas.html#${id}">${t('Відкрити в атласі')}</a></details>`};
function qualUI(){const q=QUAL,x=$('qual');x.hidden=!(src&&MODE=='palm'&&badPhoto());if(x.hidden)return;
 const w=[q.dark&&t('Темно: додай світла.'),q.shade<.5&&t('На долоні тінь. Стань так, щоб телефон не затуляв лампу, або ввімкни ліхтарик.'),(q.sharp<QSH||q.px<QPX)&&t('Знімок м’який: дрібних складок на ньому не видно. Протри об’єктив, наблизь руку й не рухай.')].filter(Boolean);
 $('qualText').textContent=w.join(' ')+' '+t('Головні лінії тут можуть бути неточні, а острівці, розриви й знаки на такому знімку не шукаю: вийшли б вигадки.')}
$('qualAgain').addEventListener('click',()=>openCam());
function extras(){qualUI();
 const palm=MODE=='palm';for(const i of['featBox','markBox','mountBox','fingerBox','handBox'])$(i).hidden=!palm;if(!palm)return;
 $('featBox').hidden=!FEAT.length;$('feat').innerHTML=FEAT.map(mini).join('');
 marksUI();
 $('fingers').innerHTML=Object.keys(FN).map((f,i)=>`<div class="fr"><span>${t(FN[f])}</span><span class="fbar"><b style="width:${FIN?Math.min(100,FIN.ratio[i]*100/Math.max(...FIN.ratio)):0}%"></b></span><i>${FIN?Math.round(FIN.ratio[i]*100)+'%':'—'}</i></div><div class="fz">${Object.keys(SZ).map(z=>`<button class="chip" data-f="${f}" data-z="${z}" aria-pressed="${fp[f]==z}">${t(SZ[z])}</button>`).join('')}</div>`).join('');
 {const v=THUMB&&THUMB.index;$('fingers').innerHTML+=`<div class="fr"><span>${t('Великий')}</span><span class="fbar"><b style="width:${v?Math.min(100,v*85):0}%"></b></span><i>${v?Math.round(v*100)+'%':'—'}</i></div><div class="fz">${Object.keys(SZ).map(z=>`<button class="chip" data-f="tlen" data-z="${z}" aria-pressed="${fp.tlen==z}">${t(SZ[z])}</button>`).join('')}</div>`}
 $('fnote').textContent=FIN?t('Відсоток рахуємо від середнього пальця, а для великого — від вказівного. Для великого похибка більша, до 12 %. Поправ розмір, якщо бачиш інакше.'):t('Щоб виміряти пальці, зніми розкриту руку: пальці нарізно, фон однотонний. Або обери розміри сам.');
 const ch=(k,o)=>o.map(([v,n])=>`<button class="chip" data-x="${k}" data-v="${v}" aria-pressed="${fp[k]==v}">${t(n)}</button>`).join('');
 $('fmore').innerHTML=ch('thumb',[['p-thumb-supple','Великий палець гнучкий'],['p-thumb-firm','Великий палець твердий']])+ch('joint',[['p-knotty','Вузлуваті суглоби'],['p-smooth','Гладкі суглоби']]);
 const ids=fingerIds();$('fread').innerHTML=ids.map(mini).join('')||`<p class="note">${t('Виразних відмінностей немає: пальці врівноважені.')}</p>`}
$('fingerBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='sayFingers'){const i=fingerIds();NARR.speak([t('Пальці'),...(i.length?i.flatMap(short):[t('Виразних відмінностей немає: пальці врівноважені.')])],b);return}if(b.dataset.f)fp[b.dataset.f]=b.dataset.z;else if(b.dataset.x)fp[b.dataset.x]=fp[b.dataset.x]==b.dataset.v?null:b.dataset.v;else return;render()},true);
$('sayFeat').addEventListener('click',()=>NARR.speak(FEAT.flatMap(short),$('sayFeat')));
const SIGN={star:'z-star',cross:'z-cross',mystic:'n-mystic',healer:'n-healer',square:'z-square',grille:'z-grille',island:'z-island',chain:'z-chain',triangle:'z-triangle',circle:'z-circle',spot:'z-spot'};
const signId=q=>q.t=='square'&&q.mount=='jupiter'?'z-teacher':SIGN[q.t];
const mountName=k=>byId('g-'+k).name;
function marksUI(){
 $('marks').innerHTML=MARKS.map((q,i)=>{const x=byId(signId(q)),g=byId('g-'+q.mount);return`<details class="mini"><summary>${i+1}. ${x.name}${q.own?'':' ?'} · ${g.name}</summary><p class="dim">${x.look}</p><p>${x.now}</p><p class="ask">${x.ask}</p><p class="dim">${t('Місце')}: ${g.name}. ${g.now}</p><button data-del="${i}">${t('Прибрати знак')}</button> <a href="atlas.html#${signId(q)}">${t('Відкрити в атласі')}</a></details>`}).join('');
 $('markNote').textContent=placing?t('Торкнись місця на долоні, де бачиш знак.'):MARKS.some(q=>!q.own)?t('«?» — сканер не певен. Прибери знак, якщо його немає на руці, або додай свій.'):MARKS.length?'':t('Сканер знаків не бачить. Якщо бачиш ти — обери знак і торкнись місця на долоні.');
 $('markAdd').innerHTML=Object.keys(SIGN).map(k=>`<button class="chip" data-add="${k}" aria-pressed="${placing==k}">${byId(SIGN[k]).name}</button>`).join('');$('sayMarks').hidden=!MARKS.length;
 $('mountChips').innerHTML=Object.keys(MOUNTS).map(k=>`<button class="chip" data-g="${k}" aria-pressed="${MNT.has(k)}">${mountName(k)}</button>`).join('');$('mountRead').innerHTML=[...MNT].map(k=>mini('g-'+k)).join('');$('sayMounts').hidden=!MNT.size}
const markSay=()=>MARKS.flatMap(q=>{const x=byId(signId(q));return[x.name+'. '+t('Місце')+': '+mountName(q.mount),x.now,x.ask]}),mountSay=()=>[...MNT].flatMap(k=>short('g-'+k));
$('markBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='sayMarks')NARR.speak(markSay(),b);else if(b.dataset.del){MARKS.splice(+b.dataset.del,1);render()}else if(b.dataset.add){placing=placing==b.dataset.add?null:b.dataset.add;drawing=false;render();if(placing)cv.scrollIntoView({block:'center',behavior:'smooth'})}},true);
$('mountBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='sayMounts')NARR.speak(mountSay(),b);else if(b.dataset.g){MNT.has(b.dataset.g)?MNT.delete(b.dataset.g):MNT.add(b.dataset.g);render()}},true);
$('modes').setAttribute('aria-label',t('Що сканувати'));
const short=id=>{const x=byId(id);return[x.name,x.now,x.ask]};
const lineParts=k=>{const L=lines[k],x=entry(k,L.pick);return x?[t(KIND[k][0])+': '+x.name,x.look,x.old&&t('Стара традиція')+'. '+x.old,x.now&&t('Для самоаналізу')+'. '+x.now,x.ask]:[]};
$('read').addEventListener('click',e=>{const b=e.target.closest('#sayLine');if(b)NARR.speak(lineParts(cur),b);const q=e.target.closest('#sayAlt'),x=q&&entry(cur,lines[cur].pick);if(x)NARR.speak([BOOK.ui.alt+'. '+x.name,...x.alt],q)},true);
const allParts=()=>{const x=byId('e-'+type);const real=kinds.some(k=>lines[k].how!='example');return [...kinds.flatMap(k=>{const L=lines[k],x=entry(k,L.pick);return x&&(real?L.how!='example':KIND[k][2]=='palm')?[t(KIND[k][0])+': '+x.name,x.now,x.ask]:[]}),...FEAT.flatMap(short),...markSay(),...mountSay(),...fingerIds().flatMap(short),t('Тип руки')+': '+x.name,x.now]};
$('sayAll').addEventListener('click',()=>NARR.speak(allParts(),$('sayAll')));
$('toDiary').addEventListener('click',async()=>{const b=$('toDiary'),D=NARR.host.Diary;if(!D||!kinds.some(k=>lines[k].how!='example')&&!MARKS.length&&!MNT.size&&!fingerIds().length){say(t('Спершу проскануй руку або познач лінії.'));$('status').scrollIntoView({block:'start'});return}const ok=await D.addPalm(allParts().filter(Boolean).join('\n'));b.textContent=ok?t('✓ Збережено в щоденник'):t('Не вдалося зберегти');setTimeout(()=>{b.textContent=t('Зберегти в щоденник')},2500)});
(async()=>{try{BOOK=await(await fetch('book-'+NARR.LANG+'.json')).json();render()}catch(e){say(t('Текст не завантажився. Закрий розділ і відкрий його знову.'))}})();

// ——— Камера ———
const vid=$('vid'),ov=$('ov'),VW=120,VH=160,G0=[62,74,.235,0,1,1]; // стартовий контур у кадрі 120×160
let stream=null,facing='environment',timer=0,fit=null,hold=0,best=null,lost=0,token=0;
const grab=document.createElement('canvas');grab.width=VW;grab.height=VH;const gx=grab.getContext('2d',{willReadFrequently:true});
function frame(x,w,h){const a=vid.videoWidth,b=vid.videoHeight,k=Math.max(w/a,h/b);x.drawImage(vid,(w-a*k)/2,(h-b*k)/2,a*k,b*k)}
function stopCam(){token++;clearTimeout(timer);stream&&stream.getTracks().forEach(t=>t.stop());stream=null;vid.srcObject=null}
function closeScan(){stopCam();$('scan').hidden=true;$('modes').hidden=$('src').hidden=$('result').hidden=$('info').hidden=false}
async function openCam(){
 stopCam();const my=token;
 try{if(!navigator.mediaDevices)throw{name:'NotAllowedError'};
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1440}},audio:false});
  if(my!=token){s.getTracks().forEach(t=>t.stop());return}
  stream=s;vid.srcObject=s;await vid.play();
 }catch(e){if(my!=token)return;closeScan();say(e.name=='NotFoundError'?t('Камеру не знайдено. Обери фото з галереї.'):t('Жива камера тут недоступна або не дозволена. Натисни «Зняти фото»: відкриється камера телефону, а точки стануть самі.'));return}
 $('scan').hidden=false;$('align').hidden=$('result').hidden=$('info').hidden=$('src').hidden=$('modes').hidden=true;
 const c=stream.getVideoTracks()[0].getCapabilities?.()||{};$('torch').hidden=!c.torch;$('torch').setAttribute('aria-pressed',false);
 fit=null;hold=0;best=null;lost=0;say(t(MODE=='palm'?'Розкрий долоню, пальці трохи нарізно. Фон — темний або однотонний.':MODE=='edge'?'Поверни руку ребром до камери. Мізинець угорі, легко зігнутий: так складки видно краще.':'Поверни великий палець боком до камери, кінчик угорі.'));$('hint').textContent=t('Наведи долоню на контур');$('live').scrollIntoView({block:'center'});tick()}
function outline(p,col,done){ // спільний контур пальців і долоні
 const w=ov.width=ov.clientWidth*2,h=ov.height=ov.clientHeight*2,k=w/VW,x=ov.getContext('2d'),P=(a,b)=>place2(p,a,b).map(v=>v*k);
 const body=(g,c,o)=>{x.globalCompositeOperation=o;x.strokeStyle=x.fillStyle=c;x.lineCap=x.lineJoin='round';x.beginPath();PALM.forEach(q=>x.lineTo(...P(...q)));x.closePath();x.fill();x.lineWidth=g*2;if(g)x.stroke();
  for(const[a,b,r]of FINGERS){x.beginPath();x.moveTo(...P(...a));x.lineTo(...P(...b));x.lineWidth=2*r*p[2]*k+g*2;x.stroke()}};
 body(6,col,'source-over');body(0,'#000','destination-out');
 x.globalCompositeOperation='destination-over';x.fillStyle='#120f1c8c';x.fillRect(0,0,w,h);body(0,'#000','destination-out');x.globalCompositeOperation='source-over';
 if(done>0){const y=P(145,-210+done*560)[1];x.fillStyle='#d8b25c';x.fillRect(0,y,w,5)}}
function sharp(){const c=sharp.c||(sharp.c=Object.assign(document.createElement('canvas'),{width:180,height:180})),x=c.getContext('2d',{willReadFrequently:true}),q=place2(fit.p,150,170),a=vid.videoWidth,b=vid.videoHeight,k=Math.max(VW/a,VH/b);
 x.drawImage(vid,(q[0]-(VW-a*k)/2)/k-90,(q[1]-(VH-b*k)/2)/k-90,180,180,0,0,180,180);const d=x.getImageData(0,0,180,180).data;let s=0;for(let i=4;i<d.length-724;i+=8)s+=Math.abs(2*d[i+1]-d[i-3]-d[i+5])+Math.abs(d[i+1]-d[i+721]);return s}
function still(){const k=Math.min(1,1600/Math.max(vid.videoWidth,vid.videoHeight)),H=Math.round(Math.min(vid.videoHeight,vid.videoWidth*4/3)*k),c=document.createElement('canvas');c.height=H;c.width=H*3/4|0;frame(c.getContext('2d'),c.width,H);return c}
function sideGuide(){const w=ov.width=ov.clientWidth*2,h=ov.height=ov.clientHeight*2,x=ov.getContext('2d'),T=PTS[MODE],Y=i=>T[i][2]*h,X=w/2,R=w*(MODE=='edge'?.2:.16);
 x.fillStyle='#120f1c8c';x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';x.beginPath();x.roundRect(X-R,Y(0)-h*.05,R*2,Y(1)-Y(0)+h*.1,R*.8);x.fill();x.globalCompositeOperation='source-over';x.strokeStyle='#d8b25c';x.lineWidth=5;x.stroke();
 x.setLineDash([10,10]);x.lineWidth=3;for(const i of[0,1]){x.beginPath();x.moveTo(X-R*1.3,Y(i));x.lineTo(X+R*1.3,Y(i));x.stroke()}}
function tick(){
 if(!stream)return;if(MODE!='palm'){sideGuide();const m=t(MODE=='edge'?'Мізинець — верхня лінія, зап\'ястя — нижня':'Кінчик — верхня лінія, зап\'ястя — нижня');$('hint').textContent!=m&&($('hint').textContent=m);timer=setTimeout(tick,200);return}
 let msg=t('Наведи долоню на контур'),ok=false;
 if(vid.videoWidth){
  frame(gx,VW,VH);const d=gx.getImageData(0,0,VW,VH).data,c=fit?place2(fit.p,150,170):place2(G0,150,170);
  const M=skinMask(d,VW,VH,[c[0]/VW,c[1]/VH,.1]);
  if(M){const old=fit,A=soft(M,2);
   const f=old?climb(A,old.p,[10,10,.06,.08,.04],10):fitHand(M,[G0,[VW-G0[0],...G0.slice(1,5),-1],...photoStarts(M).filter(p=>Math.abs(p[3])<.6)]),q=fitScore(soft(M,1),f.p),size=f.p[2]*540/VH;
   const move=old&&old.p[5]==f.p[5]?Math.hypot(f.p[0]-old.p[0],f.p[1]-old.p[1])+Math.abs(f.p[2]-old.p[2])*200:99;
   const bx=[[145,-185],[72,45],[258,120],[146,297]].map(p=>place2(f.p,...p)),cut=bx.some(p=>p[0]<0||p[1]<0||p[0]>VW||p[1]>VH);
   if(q.i>(old?.57:.66)&&q.o<.27&&size>.35&&size<1.3){fit=f;lost=0;
    if(M.luma<70)msg=t('Темно. Додай світла');else if(M.luma>232)msg=t('Надто яскраво');else if(cut||size>1.02)msg=t('Відсунь телефон трохи далі');else if(size<.62)msg=t('Піднеси телефон ближче');else if(Math.abs(f.p[3])>.55)msg=t('Вирівняй руку: пальці вгору');else if(move>4)msg=t('Тримай рівно');else{ok=true;msg=t('Не рухай, сканую')}
   }else{if(++lost>2){fit=null;lost=0}msg=M.luma<55?t('Темно. Додай світла'):q.o>.45?t('Фон зливається з рукою. Зміни фон'):t('Розкрий долоню всередині контуру')}}
 }
 if(ok){hold++;const s=sharp();if(!best||s>best.s)best={s,c:still(),p:fit.p}}else{hold=Math.max(0,hold-2);if(!hold)best=null}
 $('hint').textContent!=msg&&($('hint').textContent=msg);outline(fit?fit.p:G0,ok?'#6fe08a':'#d8b25c',hold/8);
 if(hold>=8){shoot(best);return}
 if(!taking)timer=setTimeout(tick,110)}
async function photo(){ // справжнє фото з матриці: у кілька разів детальніше за кадр відео
 const tr=stream&&stream.getVideoTracks()[0];if(!tr||!window.ImageCapture)return null;
 try{const bl=await Promise.race([new ImageCapture(tr).takePhoto(),new Promise((_,n)=>setTimeout(()=>n(0),5000))]),im=await createImageBitmap(bl);
  const W=im.width,H=im.height,cw=Math.min(W,H*3/4),ch=cw*4/3,k=Math.min(1,2600/ch),c=document.createElement('canvas');c.width=cw*k|0;c.height=ch*k|0;c.getContext('2d').drawImage(im,(W-cw)/2,(H-ch)/2,cw,ch,0,0,c.width,c.height);im.close();return c.height>1100?c:null}catch{return null}}
let taking=false;
async function shoot(b){if(taking)return;taking=true;clearTimeout(timer);$('hint').textContent=t('Не рухай: роблю чітке фото');
 const f=b?b.c:still(),p=b?b.p:fit&&fit.p,my=token,big=await photo();taking=false;if(my!=token||!stream)return;stopCam();navigator.vibrate?.(60);
 // якщо на фото руку не розпізнано, повертаємось до кадру, на якому вона точно була
 let c=big||f;if(big&&MODE=='palm'&&!autoPoints(big))c=f;
 $('modes').hidden=false;src=c;$('img').src=c.toDataURL('image/jpeg',.85);if(MODE!='palm'){$('scan').hidden=true;$('src').hidden=false;pts=start();openAlign(SIDEMSG());return}const k=160/VH,q=autoPoints(c,p&&[p[0]*k,p[1]*k,p[2]*k,p[3],p[4],p[5]]);
 $('scan').hidden=true;$('src').hidden=false;
 if(q){pts=q;find()}else{pts=start();openAlign(t('Руку на знімку не розпізнано. Постав чотири точки сам.'))}}
$('cam').onclick=openCam;$('stop').onclick=()=>{closeScan();say(t('Сканування закрито.'))};$('shot').onclick=()=>vid.videoWidth&&shoot(null);
$('turn').onclick=()=>{facing=facing=='user'?'environment':'user';openCam()};
$('torch').onclick=async()=>{const on=$('torch').getAttribute('aria-pressed')!='true';try{await stream.getVideoTracks()[0].applyConstraints({advanced:[{torch:on}]});$('torch').setAttribute('aria-pressed',on)}catch{$('torch').hidden=true}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){closeScan();say(t('Камеру вимкнено. Натисни «Сканувати камерою», щоб продовжити.'))}});
}
