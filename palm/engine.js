// Рушій пошуку ліній. Без мережі, без моделей: афінне вирівнювання, фільтр складок, динамічне програмування, порівняння форм.
const PW=300,PH=360,CAN=[[95,45],[240,85],[150,345]];
const BASE={
 heart:[
  {id:'h1',p:[[248,150],[205,142],[165,118],[130,90],[98,68]]},
  {id:'h2',p:[[248,150],[208,140],[175,112],[150,82],[133,58]]},
  {id:'h3',p:[[248,150],[222,143],[196,126],[174,100]]},
  {id:'h4',p:[[248,148],[200,132],[150,116],[96,102]]}],
 head:[
  {id:'m1',p:[[76,116],[120,122],[172,143],[226,164]]},
  {id:'m2',p:[[76,114],[112,114],[148,140],[186,188]]},
  {id:'m3',p:[[76,114],[112,118],[148,155],[178,205],[198,252]]},
  {id:'m4',p:[[76,114],[106,113],[134,128],[156,150]]}],
 life:[
  {id:'l1',p:[[74,116],[110,124],[142,165],[158,220],[157,275],[132,325]]},
  {id:'l2',p:[[74,122],[98,136],[116,178],[121,235],[110,302]]},
  {id:'l3',p:[[74,118],[106,126],[130,163],[141,212]]}],
 fate:[
  {id:'f1',p:[[150,328],[152,260],[155,180],[158,88]]},
  {id:'f2',p:[[155,215],[157,150],[160,88]]},
  {id:'f3',p:[[198,310],[182,240],[167,165],[158,88]]}]
};
function affine(src,dst){ // 3 точки -> [a,b,c,d,e,f]: x'=ax+by+c
 const [[x0,y0],[x1,y1],[x2,y2]]=src,D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
 if(Math.abs(D)<1)return null;
 const r=[];for(const k of[0,1]){const u=dst[1][k]-dst[0][k],v=dst[2][k]-dst[0][k];
  const a=(u*(y2-y0)-v*(y1-y0))/D,b=(v*(x1-x0)-u*(x2-x0))/D;r.push(a,b,dst[0][k]-a*x0-b*y0)}
 return r;
}
const ap=(m,[x,y])=>[m[0]*x+m[1]*y+m[2],m[3]*x+m[4]*y+m[5]];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function resample(p,step){ // ламана з рівним кроком
 const o=[p[0]];let need=step;
 for(let i=1;i<p.length;i++){let a=p[i-1],d=dist(a,p[i]);
  while(d>=need){const t=need/d;a=[a[0]+(p[i][0]-a[0])*t,a[1]+(p[i][1]-a[1])*t];o.push(a);d=dist(a,p[i]);need=step}
  need-=d}
 return o;
}
function spline(p){ // Кетмулл—Ром
 const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;
  for(let t=0;t<1;t+=.05)o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}
 o.push(p[p.length-1]);return o;
}
function blur(s,sg){const r=Math.ceil(sg*3),k=[];let n=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/2/sg/sg);k.push(v);n+=v}
 const t=new Float32Array(s.length),o=new Float32Array(s.length);
 for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){let v=0;for(let i=-r;i<=r;i++)v+=k[i+r]*s[y*PW+Math.min(PW-1,Math.max(0,x+i))];t[y*PW+x]=v/n}
 for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){let v=0;for(let i=-r;i<=r;i++)v+=k[i+r]*t[Math.min(PH-1,Math.max(0,y+i))*PW+x];o[y*PW+x]=v/n}
 return o}
function creases(gray){ // другі похідні темних складок, поділені на локальний контраст
 const m=blur(gray,12),q=blur(gray.map((v,i)=>(v-m[i])**2),18);
 const n=gray.map((v,i)=>Math.max(-3,Math.min(3,(v-m[i])/(Math.sqrt(q[i])+4))));
 return [1.6,2.6].map(s=>{const b=blur(n,s),xx=new Float32Array(b.length),yy=xx.slice(),xy=xx.slice();
  for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){const i=y*PW+x;
   xx[i]=(b[i-1]+b[i+1]-2*b[i])*s*s;yy[i]=(b[i-PW]+b[i+PW]-2*b[i])*s*s;xy[i]=(b[i+PW+1]+b[i-PW-1]-b[i+PW-1]-b[i-PW+1])/4*s*s}
  return{xx,yy,xy}})
}
function resp(C,x,y,nx,ny){x|=0;y|=0;if(x<2||y<2||x>PW-3||y>PH-3)return 0;const i=y*PW+x;if(C.used&&C.used[i])return 0;if(C.maps){let a=Math.atan2(ny,nx);if(a<0)a+=Math.PI;return Math.min(1.2,C.maps[Math.round(a*NO/Math.PI)%NO][i]*C.g)}let v=0;
 for(const c of C)v=Math.max(v,c.xx[i]*nx*nx+c.yy[i]*ny*ny+2*c.xy[i]*nx*ny);return Math.min(1.2,v)}
const STEP=5,THR=.17;
function trace(C,tpl,R=18){ // найкращий шлях у коридорі ±R навколо зразка
 const p=resample(spline(tpl),STEP),N=p.length,W=2*R+1,cost=[],bk=[],rs=[];
 const nr=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(N-1,i+1)],d=dist(a,b)||1;return[-(b[1]-a[1])/d,(b[0]-a[0])/d]});
 for(let i=0;i<N;i++){cost.push(new Float32Array(W));bk.push(new Int8Array(W));rs.push(new Float32Array(W));
  for(let k=0;k<W;k++){const o=k-R,x=p[i][0]+nr[i][0]*o,y=p[i][1]+nr[i][1]*o;
   const r=rs[i][k]=resp(C,x,y,nr[i][0],nr[i][1]),g=r-THR-.12*(o/R)**2;
   if(!i){cost[0][k]=g;continue}
   let best=-1e9,bj=0;for(let j=Math.max(0,k-3);j<=Math.min(W-1,k+3);j++){const c=cost[i-1][j]-.035*(k-j)**2;if(c>best){best=c;bj=j}}
   cost[i][k]=best+g;bk[i][k]=bj}}
 let k=0;for(let j=0;j<W;j++)if(cost[N-1][j]>cost[N-1][k])k=j;
 const score=cost[N-1][k],path=[],r=[];
 for(let i=N-1;i>=0;i--){path.unshift([p[i][0]+nr[i][0]*(k-R),p[i][1]+nr[i][1]*(k-R)]);r.unshift(rs[i][k]);k=bk[i][k]}
 return{path,r,score};
}
function trim(t){ // відрізає кінці, де складки вже не видно: максимальна сума (r-поріг)
 let best=0,s=0,a=0,A=0,B=t.r.length-1,c=0;t.r.forEach((v,i)=>{c+=v-THR;if(c<0){c=0;a=i+1}if(c>best){best=c;A=a;B=i}});
 const path=t.path.slice(A,B+1),r=t.r.slice(A,B+1);
 return{path,r,gain:best,strength:r.reduce((x,y)=>x+y,0)/Math.max(1,r.length),seen:r.filter(v=>v>THR).length/Math.max(1,r.length)};
}
function shapeDist(a,b){ // форма + де закінчується лінія; невидимий початок карається слабко
 let A=resample(a,4);const B=resample(b,4),e=B[B.length-1];
 if(dist(A[0],B[0])+dist(A[A.length-1],e)>dist(A[0],e)+dist(A[A.length-1],B[0]))A=A.slice().reverse();
 const near=(p,q)=>p.reduce((s,v)=>s+Math.min(...q.map(w=>dist(v,w))),0)/p.length;
 return near(A,B)+.22*dist(A[A.length-1],e)+.06*dist(A[0],B[0]);
}
const similarity=d=>Math.round(100*Math.exp(-((d/32)**2)));
function rank(kind,path,mine=[]){ // що з бази найближче до знайденої лінії
 return BASE[kind].map(v=>{const d=Math.min(shapeDist(path,spline(v.p)),...mine.filter(m=>m.kind===kind&&m.id===v.id).map(m=>shapeDist(path,m.path)));
  return{id:v.id,d,sim:similarity(d)}}).sort((a,b)=>a.d-b.d);
}
function occupy(C,path,from=0){ // одна складка не може бути двома лініями одразу
 C.used=C.used||new Uint8Array(PW*PH);
 for(const[x,y]of path)if(x>=from)for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const X=x+i|0,Y=y+j|0;if(i*i+j*j<37&&X>=0&&Y>=0&&X<PW&&Y<PH)C.used[Y*PW+X]=1}
}
const MIN={heart:2,head:2,life:2.5,fate:4};
// проміжні зразки: лише допомагають знайти лінію, назву вона отримує від найближчого основного
const MORE={head:[[[76,114],[112,118],[152,146],[188,182],[216,216]],[[78,108],[118,116],[160,138],[200,172],[224,204]]]};
function kink(p){ // найрізкіший злам шляху, радіани: складка вигинається плавно, а перескок на сусідню дає кут
 let m=0;const n=KN;for(let i=n;i<p.length-n;i++){const a=Math.atan2(p[i][1]-p[i-n][1],p[i][0]-p[i-n][0]),b=Math.atan2(p[i+n][1]-p[i][1],p[i+n][0]-p[i][0]);let d=Math.abs(b-a);if(d>Math.PI)d=2*Math.PI-d;m=Math.max(m,d)}return m}
let KN=5,KT=.4,KC=10;
function findLine(C,kind,mine){
 const c=[...BASE[kind].map(v=>v.p),...(MORE[kind]||[])].map(p=>trim(trace(C,p))).filter(t=>t.path.length>7&&t.gain>=MIN[kind]);
 if(kind=='head')for(const t of c)t.gain-=KC*Math.max(0,kink(t.path)-KT); // лінія голови не пірнає в лінію долі
 c.sort((a,b)=>b.gain-a.gain);if(!c[0])return null;return{...c[0],rank:rank(kind,c[0].path,mine)};
}
// Пошук руки без моделей: маска за кольором шкіри + підгонка контуру долоні.
const FINGERS=[[[95,60],[80,-140],23],[[146,60],[145,-185],23],[[197,65],[208,-145],22],[[240,95],[272,-60],19],[[45,215],[-52,70],25]];
const PALM=[[72,45],[172,35],[222,48],[260,90],[258,175],[246,250],[226,318],[214,345],[92,345],[70,300],[32,245],[18,200],[52,160],[70,120]];
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
function segD(a,b,x,y){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
function handD(x,y){ // <0 всередині контуру
 if(inPoly(PALM,x,y))return -1;let d=1e9;for(const[a,b,r]of FINGERS)d=Math.min(d,segD(a,b,x,y)-r);
 for(let i=0,j=PALM.length-1;i<PALM.length;j=i++)d=Math.min(d,segD(PALM[i],PALM[j],x,y));return d}
const FITCAN=[[89,27],[248,62],[146,297]]; // виміряно на тестових фото
const IN=[],OUT=[];
for(let y=-240;y<345;y+=13)for(let x=-130;x<340;x+=13){const d=handD(x,y);if(d<0)IN.push([x,y]);else if(d>9&&d<48&&y<325)OUT.push([x,y])}
function skinMask(d,w,h,ref){ // d: RGBA; ref: частка кадру, де очікуємо долоню
 const n=w*h,cb=new Float32Array(n),cr=cb.slice(),Y=cb.slice(),pick=[];
 for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];Y[i]=.3*r+.59*g+.11*b;cb[i]=(b-Y[i])*.56;cr[i]=(r-Y[i])*.71;
  const x=i%w/w,y=(i/w|0)/h;if(ref?Math.abs(x-ref[0])<ref[2]&&Math.abs(y-ref[1])<ref[2]:cr[i]>5&&cr[i]<50&&cb[i]<2&&Y[i]>45)pick.push(i)}
 if(pick.length<n*.01)return null;
 const med=a=>{const v=pick.map(i=>a[i]).sort((p,q)=>p-q);return[v[v.length>>1],v[v.length*.8|0]-v[v.length*.2|0]]};
 const[mb,sb]=med(cb),[mr,sr]=med(cr),[my,sy]=med(Y),tb=Math.min(7,Math.max(4,sb)),tr=Math.min(8,Math.max(4.5,sr)),ty=Math.min(75,Math.max(45,sy*1.6));
 const m=new Float32Array(n),l=new Float32Array(n);let c=0;for(let i=0;i<n;i++){const q=((cb[i]-mb)/tb)**2+((cr[i]-mr)/tr)**2+((Y[i]-my)/ty)**2;m[i]=q<2.6?1:q<5?.4:0;l[i]=((cb[i]-mb)/tb)**2+((cr[i]-mr)/(tr*(cr[i]>mr?2.2:1)))**2+((Y[i]-my)/(ty*1.25))**2<5?1:0;c+=m[i]}
 return{m,l,w,h,luma:my,fill:c/n};
}
function soft(M,r){const{m,w,h}=M;let a=m;for(let k=0;k<2;k++)for(const[dx,dy]of[[1,0],[0,1]]){const o=new Float32Array(a.length);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++){const X=x+dx*i,Y=y+dy*i;if(X>=0&&Y>=0&&X<w&&Y<h)s+=a[Y*w+X]}o[y*w+x]=s/(2*r+1)}a=o}return{...M,m:a}}
// p=[cx,cy,масштаб,кут,пропорція,дзеркало]; центр контуру (145,120)
const place2=(p,x,y)=>{const X=(x-145)*p[5]*p[4]*p[2],Y=(y-120)*p[2],c=Math.cos(p[3]),s=Math.sin(p[3]);return[p[0]+X*c-Y*s,p[1]+X*s+Y*c]};
function fitScore(M,p){const f=(L)=>{let s=0,n=0;for(const q of L){const[x,y]=place2(p,q[0],q[1]),X=x|0,Y=y|0;if(X>=0&&Y>=0&&X<M.w&&Y<M.h){n++;s+=M.m[Y*M.w+X]}}return L==OUT?s/Math.max(n,L.length*.4):s/L.length};const i=f(IN),o=f(OUT);return{i,o,s:i-o-.5*Math.abs(Math.log(p[4]))}}
function climb(M,p,st,n){let b=fitScore(M,p).s;p=p.slice();for(let k=0;k<n;k++){let ch=false;for(let j=0;j<5;j++)for(const g of[1,-1]){const q=p.slice();q[j]+=g*st[j]*(j<3?p[2]:1);const v=fitScore(M,q).s;if(v>b){b=v;p=q;ch=true}}if(!ch){st=st.map(v=>v/2);if(st[0]<.8)break}}return{p,s:b}}
function fitHand(M,starts){const A=soft(M,Math.max(2,M.w/40|0));let c=starts.map(p=>climb(A,p,[24,24,.12,.12,.05],14)).sort((a,b)=>b.s-a.s).slice(0,3);
 const B=soft(M,1);c=c.map(q=>climb(B,q.p,[10,10,.05,.06,.03],24)).sort((a,b)=>b.s-a.s);return{...c[0],...fitScore(B,c[0].p),s:c[0].s}}
function photoStarts(M){let sx=0,sy=0,n=0;M.m.forEach((v,i)=>{sx+=v*(i%M.w);sy+=v*(i/M.w|0);n+=v});const o=[],k=Math.sqrt(n/105000);
 for(const f of[1,-1])for(const a of[-.7,-.35,0,.35,.7])for(const g of[.8,1.05])o.push([sx/n,sy/n-20*k,k*g,a,1,f]);return o}
function anchors(M,p){ // 4 точки в частках кадру
 const out=FITCAN.map(c=>place2(p,...c));const b=place2(p,146,60),t=place2(p,145,-185),L=dist(b,t),u=[(t[0]-b[0])/L,(t[1]-b[1])/L];
 let e=L,miss=0;for(let d=L*.5;d<L*1.35;d+=.5){let hit=0;for(const s of[-.06,-.03,0,.03,.06]){const x=b[0]+u[0]*d-u[1]*L*s|0,y=b[1]+u[1]*d+u[0]*L*s|0;if(x>=0&&y>=0&&x<M.w&&y<M.h&&M.m[y*M.w+x]>.5)hit=1}if(hit){e=d;miss=0}else if(++miss>L*.05)break}
 out.push([b[0]+u[0]*e,b[1]+u[1]*e]);return out.map(q=>[q[0]/M.w,q[1]/M.h])}
function palmWidth(M,p){ // ширина за маскою, над основою великого пальця
 const L=[];for(const y of[95,105,115,125]){let n=0;for(const g of[1,-1])for(let x=160,m=0;x>20&&x<310;x+=g){const q=place2(p,x,y),X=q[0]|0,Y=q[1]|0;if(X>=0&&Y>=0&&X<M.w&&Y<M.h&&M.m[Y*M.w+X]>.3)m=0;else if(++m>8){n-=8;break}n++}
  L.push(n*p[2]*p[4])}return L.sort((a,b)=>a-b)[1]}
// ——— Додаткові лінії. Порядок: від довших до коротших. Кожну перевіряємо на випадковість:
// той самий зразок пробуємо в інших місцях цієї ж долоні; лінія «є», якщо на своєму місці вона помітно сильніша.
Object.assign(BASE,{
 sun:[{id:'s1',p:[[214,290],[208,225],[202,155],[197,92]]},{id:'s2',p:[[172,205],[182,160],[190,122],[196,92]]},{id:'s3',p:[[155,200],[172,160],[188,122],[195,92]]},{id:'s4',p:[[193,132],[196,108],[198,84]]}],
 mercury:[{id:'c1',p:[[178,320],[200,240],[222,165],[236,112]]},{id:'c2',p:[[142,300],[172,235],[208,170],[236,112]]}],
 mars:[{id:'x1',p:[[70,152],[90,164],[106,200],[112,245],[104,292]]}],
 girdle:[{id:'g1',p:[[122,64],[142,86],[172,97],[202,95],[222,80]]}],
 intuition:[{id:'i1',p:[[232,130],[212,168],[206,215],[215,262],[230,292]]}],
 solomon:[{id:'o1',p:[[74,84],[90,95],[106,90],[118,68]]}],
 saturn:[{id:'t1',p:[[125,64],[138,84],[158,86],[172,66]]}],
 influence:[{id:'n1',p:[[206,290],[184,250],[158,205]]}],
 lasciva:[{id:'v1',p:[[118,318],[155,300],[195,301],[232,314]]}],
 bracelets:[{id:'b1',p:[[98,336],[150,343],[208,336]]}]
});
const SINGLE=[[250,150],[200,138],[140,126],[78,118]];
function rnd(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function chance(C,tpl,gain,n=16){ // частка випадкових місць, де така сама форма слабша
 const r=rnd(7),cx=tpl.reduce((s,p)=>s+p[0],0)/tpl.length,cy=tpl.reduce((s,p)=>s+p[1],0)/tpl.length;let ok=0,low=0;
 for(let t=0;t<n*6&&ok<n;t++){const a=(r()-.5)*2.4,x=95+r()*140,y=95+r()*205,m=r()<.5?-1:1,q=tpl.map(p=>{const X=(p[0]-cx)*m,Y=p[1]-cy;return[x+X*Math.cos(a)-Y*Math.sin(a),y+X*Math.sin(a)+Y*Math.cos(a)]});
  if(q.some(p=>!inPoly(PALM,p[0],p[1]))||Math.hypot(x-cx,y-cy)<22)continue;ok++;if(trim(trace(C,q)).gain<gain)low++}
 return ok<6?.5:low/ok}
const MINOR=['sun','mercury','mars','influence','girdle','intuition','solomon','saturn','lasciva','bracelets'];
function findMinor(C,mine,out){
 for(const k of MINOR){const f=BASE[k].map(v=>({...trim(trace(C,v.p)),tpl:v.p})).filter(t=>t.path.length>6).sort((a,b)=>b.gain-a.gain)[0];
  if(!f||f.gain<1){out[k]=null;continue}
  const full=resample(spline(f.tpl),STEP).length,cover=f.path.length/full,p=chance(C,f.tpl,f.gain);
  const sure=(p>=.93&&cover>.6&&f.seen>.8&&(k=='bracelets'||(p==1&&cover>.7&&f.gain>3)))?2:(p>=.8&&cover>.45)?1:0;
  out[k]=sure?{...f,p,cover,sure,rank:rank(k,f.path,mine)}:null;if(sure==2)occupy(C,f.path)}
 return out}
function findSingle(C){const t=trim(trace(C,SINGLE));return{...t,cover:t.path.length/resample(spline(SINGLE),STEP).length}}
function finer(gray2,C){ // gray2: 600×720. Тонкі складки: рахуємо детально, лишаємо найсильнішу з кожних 2×2
 const W=PW*2,H=PH*2,N=W*H,bl=(s,sg)=>{const r=Math.ceil(sg*2.5),k=[];let n=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/2/sg/sg);k.push(v);n+=v}for(let i=0;i<k.length;i++)k[i]/=n;
  const t=new Float32Array(N),o=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++){const X=x+i;v+=k[i+r]*s[y*W+(X<0?0:X>=W?W-1:X)]}t[y*W+x]=v}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++){const Y=y+i;v+=k[i+r]*t[(Y<0?0:Y>=H?H-1:Y)*W+x]}o[y*W+x]=v}return o};
 const m=bl(gray2,14),q=bl(gray2.map((v,i)=>(v-m[i])**2),20),n=gray2.map((v,i)=>Math.max(-3,Math.min(3,(v-m[i])/(Math.sqrt(q[i])+4)))),b=bl(n,1.7),s2=1.7*1.7*1.15;
 const xx=new Float32Array(PW*PH),yy=xx.slice(),xy=xx.slice();
 for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){let best=-1,I=0;for(const d of[0,1,W,W+1]){const i=(y*2)*W+x*2+d,a=b[i-1]+b[i+1]-2*b[i],c=b[i-W]+b[i+W]-2*b[i];if(a+c>best){best=a+c;I=i}}
  if(!I)continue;const o=y*PW+x;xx[o]=(b[I-1]+b[I+1]-2*b[I])*s2;yy[o]=(b[I-W]+b[I+W]-2*b[I])*s2;xy[o]=(b[I+W+1]+b[I-W-1]-b[I+W-1]-b[I-W+1])/4*s2}
 const F=[...C,{xx,yy,xy}];F.used=C.used;return F}
// ——— Пальці: осі, кінчики й перетинки за маскою руки. Повертає довжини від перетинки до кінчика.
function measureFingers(M,p){
 const at=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h?M.m[(y|0)*M.w+(x|0)]:0,U=p[2],ax=[],loose=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h?M.l[(y|0)*M.w+(x|0)]:0;
 for(let f=0;f<4;f++){const[a,b,r]=FINGERS[f],B=place2(p,...a),T=place2(p,...b),L=dist(B,T),a0=Math.atan2(T[1]-B[1],T[0]-B[0]);let best=null;
  for(let d=-.42;d<=.42;d+=.03)for(let sh=-16;sh<=16;sh+=4){const c=Math.cos(a0+d),s=Math.sin(a0+d),bx=B[0]-s*sh*U,by=B[1]+c*sh*U;let v=-Math.abs(d)*4-Math.abs(sh)*.05;
   for(let t=.25;t<1;t+=.05){const x=bx+c*L*t,y=by+s*L*t,o=r*1.75*U;v+=at(x,y)+.5*(at(x-s*r*.7*U,y+c*r*.7*U)+at(x+s*r*.7*U,y-c*r*.7*U))-.5*(at(x-s*o,y+c*o)+at(x+s*o,y-c*o))}
   if(!best||v>best.v)best={v,b:[bx,by],c,s}}
  let e=0,miss=0;for(let t=L*.4;t<L*1.4;t+=.5){let h=0;for(const o of[-.4,0,.4])h=Math.max(h,loose(best.b[0]+best.c*t-best.s*o*r*U,best.b[1]+best.s*t+best.c*o*r*U));if(h>.3){e=t;miss=0}else if((miss+=.5)>L*.07)break}
  ax.push({...best,tip:[best.b[0]+best.c*e,best.b[1]+best.s*e],e,r:r*U,L})}
 const web=[];
 for(let f=0;f<3;f++){const A=ax[f],B=ax[f+1],P=t=>[(A.b[0]+A.c*t+B.b[0]+B.c*t)/2,(A.b[1]+A.s*t+B.b[1]+B.s*t)/2];let w=null,out=0;
  for(let t=A.L*.8;t>-A.L*.3;t-=.5){const q=P(t);if(at(...q)<.3)out++;else if(out>A.L*.2&&[1,2,3,4].every(k=>at(...P(t-k))>.3)){w=q;break}}
  web.push(w)}
 if(web.some(w=>!w))return null; // пальці стулені або фон зливається
 {const ex=[[122,42],[176,47],[224,80]].map(q=>place2(p,...q)),A=ax[1],al=(w,e)=>(w[0]-e[0])*A.c+(w[1]-e[1])*A.s,r=web.map((w,i)=>al(w,ex[i])),m=r.slice().sort((a,b)=>a-b)[1];web.forEach((w,i)=>{if(Math.abs(r[i]-m)>.1*A.L)web[i]=[w[0]+A.c*(m-r[i]),w[1]+A.s*(m-r[i])]})}
 const base=[],off=(w,A,k)=>[w[0]-A.s*A.r*k,w[1]+A.c*A.r*k],side=Math.sign((ax[1].b[0]-ax[0].b[0])*-ax[0].s+(ax[1].b[1]-ax[0].b[1])*ax[0].c)||1;
 base[0]=off(web[0],ax[0],-side);base[1]=[(web[0][0]+web[1][0])/2,(web[0][1]+web[1][1])/2];base[2]=[(web[1][0]+web[2][0])/2,(web[1][1]+web[2][1])/2];base[3]=off(web[2],ax[3],side);
 const len=ax.map((A,f)=>(A.tip[0]-base[f][0])*A.c+(A.tip[1]-base[f][1])*A.s),ang=ax.map(A=>Math.atan2(A.s,A.c)),gap=[0,1,2].map(f=>Math.abs(ang[f+1]-ang[f])*57.3);
 return{len,gap,web,base,tip:ax.map(A=>A.tip),ratio:len.map(l=>l/len[1])}}
// ——— Ознаки головних ліній
function features(C,o){const s=[],pal=(a,b)=>Math.min(...b.map(q=>dist(a,q)));
 if(o.head&&o.life&&o.head.path[0][0]<104){const d=pal(o.head.path[0],o.life.path.slice(0,12));if(d<8)s.push('l-joined');else if(d>17)s.push('l-apart')}
 const br=(k,a,b,id)=>{const f=o[k];if(!f)return;const n=f.path.length,i=n*.55|0,q=f.path[i],U=C.used;C.used=null;const A=trim(trace(C,[q,a[0],a[1]])),B=trim(trace(C,[q,b[0],b[1]]));C.used=U;const e=(t,z)=>dist(t.path[t.path.length-1]||[0,0],z)<26&&t.seen>.85&&t.strength>.3;if(e(A,a[1])&&e(B,b[1]))s.push(id)};
 br('head',[[188,150],[220,160]],[[176,172],[192,208]],'m-fork');br('heart',[[124,86],[98,72]],[[136,78],[126,58]],'h-fork');
 for(const[k,id]of[['life','l-over'],['heart','h-break'],['fate','f-break']]){const f=o[k];if(!f)continue;let run=0,m=0;f.r.slice(3,-3).forEach(v=>{run=v<THR*.45?run+1:0;m=Math.max(m,run)});if(m>=4)s.push(id)}
 return s}
// ——— Бік долоні. Дві точки задають вісь: основа мізинця (або великого пальця) -> зап'ястя. Шукаємо поперечні складки.
const SW=160,SH=360;
function sideMap(a,b){ // фото -> смуга 160×360, вісь згори вниз
 const L=dist(a,b)||1,k=300/L,c=(b[0]-a[0])/L,s=(b[1]-a[1])/L;return[s*k,-c*k,80-(s*a[0]-c*a[1])*k,c*k,s*k,30-(c*a[0]+s*a[1])*k]}
function sideLines(gray,mask){ // gray: 160×360 -> [{path,y,len,str}]
 const G=new Float32Array(PW*PH);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)G[y*PW+x]=gray[y*SW+Math.min(SW-1,Math.max(0,x-70))];
 const C=creases(G),inside=(x,y)=>!mask||mask[(y|0)*SW+Math.min(SW-1,Math.max(0,(x|0)-70))]>.5,o=[];
 // знаходимо найсильнішу риску, займаємо її місце й шукаємо наступну: так сусідні риски не зливаються
 for(let n=0;n<12;n++){let b=null;for(let y=20;y<345;y+=6){const t=trim(trace(C,[[82,y],[150,y],[218,y]]));if(t.path.length<6||t.seen<.8||t.strength<.27||t.gain<1.2||(b&&t.gain<=b.gain))continue;
   if(t.path.every(q=>inside(q[0],q[1])))b=t}
  if(!b)break;occupy(C,b.path);o.push({path:b.path.map(q=>[q[0]-70,q[1]]),y:b.path[b.path.length>>1][1],gain:b.gain,str:b.strength})}
 return o}
function sideRead(L,kind){ // зони вздовж осі у частках 0..1
 const z=l=>(l.y-30)/300;if(kind=='thumb')return{ring:L.filter(l=>z(l)<.2),rays:L.filter(l=>z(l)>=.2)};
 // лінія серця виходить на ребро найдовшою складкою приблизно на 15–42 % шляху
 const h=L.filter(l=>z(l)>.15&&z(l)<.42).sort((a,b)=>b.gain-a.gain)[0],hz=h&&h.gain>3?z(h):.3;
 return{heart:h&&h.gain>3?h:null,bond:L.filter(l=>z(l)>.02&&z(l)<hz-.025),travel:L.filter(l=>z(l)>.52&&z(l)<.97)}}

// ——— Знаки. «Промені» навколо точки: сила складки в 16 напрямках. Хрест — дві лінії, зірка — три й більше.
const NR=16;
function rays(F,x,y,r0=2,r1=11){const o=new Float32Array(NR);for(let k=0;k<NR;k++){const a=k*2*Math.PI/NR,c=Math.cos(a),s=Math.sin(a);let v=0,n=0,lo=9;for(let r=r0;r<=r1;r+=1.5){let b=0;for(const e of[-1.2,0,1.2])b=Math.max(b,resp(F,x+c*r-s*e,y+s*r+c*e,-s,c));v+=b;lo=Math.min(lo,b);n++}o[k]=v/n*.7+lo*.3}return o}
function junctions(F,zone){ // кандидати на хрест і зірку
 const out=[];for(let y=52;y<322;y+=2)for(let x=60;x<246;x+=2){if(!zone(x,y))continue;const q=rays(F,x,y),line=[];
  for(let k=0;k<NR/2;k++)line.push(Math.min(q[k],q[k+NR/2]));
  const pk=[];for(let k=0;k<NR/2;k++){const a=line[(k+7)%8],b=line[(k+1)%8];if(line[k]>.2&&line[k]>=a&&line[k]>b)pk.push([k,line[k]])}
  pk.sort((a,b)=>b[1]-a[1]);if(pk.length<2)continue;const d=Math.min(Math.abs(pk[0][0]-pk[1][0]),8-Math.abs(pk[0][0]-pk[1][0]));
  const bg=line.filter((v,k)=>!pk.some(p=>Math.min(Math.abs(p[0]-k),8-Math.abs(p[0]-k))<2)),m=bg.length?bg.reduce((s,v)=>s+v,0)/bg.length:0;
  if(pk.length>=3&&pk[2][1]>.22)out.push({t:'star',x,y,s:pk[2][1]-m*.5+.1});else if(d>=2&&pk[1][1]>.24)out.push({t:'cross',x,y,s:pk[1][1]-m})}
 return out}
function squares(F,zone){const out=[];for(let y=60;y<312;y+=3)for(let x=70;x<238;x+=3){if(!zone(x,y))continue;let b=null;for(const h of[6,8,10])for(let k=0;k<6;k++){const a=k*Math.PI/12,c=Math.cos(a),s=Math.sin(a);let mn=9,sum=0;
   for(let e=0;e<4&&mn>.17;e++){const nx=Math.cos(a+e*Math.PI/2),ny=Math.sin(a+e*Math.PI/2);let v=0,n=0;for(let u=-h*.8;u<=h*.8;u+=1.6){let z=0;for(const w of[-1,0,1])z=Math.max(z,resp(F,x+nx*(h+w)-ny*u,y+ny*(h+w)+nx*u,nx,ny));v+=z;n++}mn=Math.min(mn,v/n);sum+=v/n}
   if(mn>.2){let inn=0;for(const[u,w]of[[0,0],[h*.4,0],[-h*.4,0],[0,h*.4],[0,-h*.4]])inn+=Math.max(resp(F,x+u,y+w,1,0),resp(F,x+u,y+w,0,1))/5;const sc=mn+sum/8-inn*.6;if(!b||sc>b.s)b={t:'square',x,y,s:sc,h,a}}}
  if(b)out.push(b)}return out}
function grilles(F,zone){const out=[];for(let y=70;y<300;y+=6)for(let x=76;x<232;x+=6){if(!zone(x,y))continue;let b=null;for(let k=0;k<6;k++){const a=k*Math.PI/12;const cnt=t=>{const c=Math.cos(t),s=Math.sin(t);let n=0,on=false;for(let d=-15;d<=15;d++){let v=0;for(let u=-9;u<=9;u+=3)v+=resp(F,x+c*d-s*u,y+s*d+c*u,c,s)/7;if(v>.2){if(!on)n++;on=true}else if(v<.12)on=false}return n};const p=cnt(a),q=cnt(a+Math.PI/2),s=Math.min(p,q);if(!b||s>b.s)b={t:'grille',x,y,s}}if(b.s>=3)out.push(b)}return out}
function topMarks(L,n=2,gap=16){L.sort((a,b)=>b.s-a.s);const o=[];for(const m of L)if(!o.some(q=>Math.hypot(q.x-m.x,q.y-m.y)<gap)){o.push(m);if(o.length>=n)break}return o}
function companion(F,path){ // друга складка поруч із лінією: короткий обхід — острівець, довга паралель — подвійна лінія
 const N=path.length,off=[];for(let i=0;i<N;i++){const a=path[Math.max(0,i-1)],b=path[Math.min(N-1,i+1)],d=dist(a,b)||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;let best=[0,0];for(let o=-17;o<=17;o++){if(Math.abs(o)<4)continue;const v=resp(F,path[i][0]+nx*o,path[i][1]+ny*o,nx,ny);if(v>best[1])best=[o,v]}off.push(best[1]>.2?best[0]:0)}
 const runs=[];let s=-1;for(let i=0;i<=N;i++){const ok=i<N&&off[i]&&(s<0||(Math.sign(off[i])==Math.sign(off[i-1])&&Math.abs(off[i]-off[i-1])<=3.5));if(ok&&s<0)s=i;else if(!ok&&s>=0){runs.push([s,i-1]);s=i<N&&off[i]?i:-1}}
 const isl=[];let dbl=null;for(const[a,b]of runs){const n=b-a+1,m=off.slice(a,b+1).map(Math.abs),mx=Math.max(...m);if(n>=Math.max(9,N*.42)&&Math.max(...m)-Math.min(...m)<9)dbl=[a,b];else if(n>=3&&n<=7&&mx<=9&&a>1&&b<N-2&&m[0]<=mx-0&&Math.min(m[0],m[n-1])<=5.5)isl.push([a,b])}
 return{isl,dbl,at:r=>path[(r[0]+r[1])>>1]}}
function texture(F){ // частка складчастих точок довкола: у дрібній сітці шкіри окремих знаків не шукаємо
 const D=new Float32Array(PW*PH);for(let y=3;y<PH-3;y++)for(let x=3;x<PW-3;x++){const i=y*PW+x;let v=0;for(const c of F){const a=c.xx[i],b=c.yy[i],q=c.xy[i];v=Math.max(v,(a+b)/2+Math.sqrt(((a-b)/2)**2+q*q))}D[i]=v>.22?1:0}
 return blur(D,11)}
const MOUNTS={jupiter:[95,76],saturn:[147,72],sun:[196,82],mercury:[236,112],marslow:[72,150],marsup:[238,182],plain:[160,185],moon:[220,268],venus:[88,235]};
const mountOf=(x,y)=>Object.keys(MOUNTS).sort((a,b)=>Math.hypot(MOUNTS[a][0]-x,MOUNTS[a][1]-y)-Math.hypot(MOUNTS[b][0]-x,MOUNTS[b][1]-y))[0];
function findMarks(F,lines,skin){
 const main=Object.values(lines).filter(l=>l&&l.path&&l.sure!==1).flatMap(l=>l.path),T=texture(F),ok=(x,y)=>[[0,0],[13,0],[-13,0],[0,13],[0,-13]].every(d=>skin(x+d[0],y+d[1]));
 const free=r=>(x,y)=>inPoly(PALM,x,y)&&ok(x,y)&&!main.some(q=>Math.abs(q[0]-x)<r&&Math.abs(q[1]-y)<r&&Math.hypot(q[0]-x,q[1]-y)<r),tx=(x,y)=>T[(y|0)*PW+(x|0)],calm=q=>{q.d=tx(q.x,q.y);return q.d<.3};
 const J=junctions(F,free(11)).filter(calm),o=[...topMarks(J.filter(q=>q.t=='star'&&q.s>.3),1),...topMarks(J.filter(q=>q.t=='cross'&&q.s>.24),2),...topMarks(squares(F,free(11)).filter(q=>calm(q)&&q.s>.36),1),...topMarks(grilles(F,free(9)).filter(q=>tx(q.x,q.y)>.27&&q.s>=3),1)].map(m=>({...m,mount:mountOf(m.x,m.y)}));
 // хрест між лініями серця й голови
 const h=lines.heart,g=lines.head;if(h&&g)for(const m of o)if(m.t=='cross'){const a=yAt(h.path,m.x),b=yAt(g.path,m.x);if(a&&b&&m.y>a+5&&m.y<b-5&&m.x>112&&m.x<208)m.t='mystic'}
 return o.filter((m,i)=>!o.slice(0,i).some(q=>Math.hypot(q.x-m.x,q.y-m.y)<13))}
function yAt(P,X){let b=null;for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i];if((p[0]-X)*(q[0]-X)<=0)b=p[1]+(q[1]-p[1])*(X-p[0])/((q[0]-p[0])||1)}return b}
function quadrangle(l){ // простір між лініями серця й голови
 if(!l.heart||!l.head)return null;const w=[];for(let x=115;x<=215;x+=5){const a=yAt(l.heart.path,x),b=yAt(l.head.path,x);if(a!=null&&b!=null)w.push(b-a)}
 if(w.length<4)return null;const m=w.reduce((s,v)=>s+v,0)/w.length;return{mean:m,min:Math.min(...w),max:Math.max(...w),id:m<30?'q-narrow':m>58?'q-wide':Math.max(...w)-Math.min(...w)<18?'q-even':null}}
// ——— Великий палець: довжина від перетинки до кінчика, вигин верхньої фаланги. Суглоби: ширина пальця на суглобі й поруч.
function measureThumb(M,p,f){ // f — результат measureFingers (або null)
 const L=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h?M.l[(y|0)*M.w+(x|0)]:0,U=p[2],c=Math.cos(p[3]),s=Math.sin(p[3]),inv=(X,Y)=>{const x=X-p[0],y=Y-p[1];return[(x*c+y*s)/U/p[4]/p[5]+145,(-x*s+y*c)/U+120]};
 const near=(x,y)=>{let n=0;for(let a=-2;a<=2;a+=2)for(let b=-2;b<=2;b+=2)n+=L(x+a,y+b);return n};
 let tip=null,far=0;const Q=place2(p,62,232);for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(L(x,y)){const q=inv(x,y);if(q[0]>58-Math.max(0,75-q[1])*.45||q[0]<-190||q[1]>215||q[1]<-60)continue;const d=Math.hypot(x-Q[0],y-Q[1]);if(d>far&&near(x,y)>=6){far=d;tip=[x,y]}}
 if(!tip)return null;const I=f?f.tip[0]:place2(p,82,-130),R=dist(tip,I),ux=(I[0]-tip[0])/R,uy=(I[1]-tip[1])/R,C=place2(p,150,190),sg=Math.sign((C[0]-tip[0])*-uy+(C[1]-tip[1])*ux);
 // перетинка — найглибша точка «кишені» фону між великим і вказівним: заливаємо її від лінії між кінчиками
 let web=null,deep=0;const seen=new Uint8Array(M.w*M.h),st=[];for(let t=.03;t<.97;t+=.004){const x=tip[0]+ux*R*t|0,y=tip[1]+uy*R*t|0;if(x>=0&&y>=0&&x<M.w&&y<M.h&&!L(x,y)&&!seen[y*M.w+x]){seen[y*M.w+x]=1;st.push(x,y)}}
 while(st.length){const y=st.pop(),x=st.pop(),d=((x-tip[0])*-uy+(y-tip[1])*ux)*sg;if(d>deep){deep=d;web=[x,y]}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=M.w||Y>=M.h)return null;if(seen[Y*M.w+X]||L(X,Y)||((X-tip[0])*-uy+(Y-tip[1])*ux)*sg<-1)continue;seen[Y*M.w+X]=1;st.push(X,Y)}}
 if(!web||deep<25*U)return null;const l=dist(web,tip),vx=(tip[0]-web[0])/l,vy=(tip[1]-web[1])/l,o=Math.sign((I[0]-web[0])*-vy+(I[1]-web[1])*vx)||1;
 // середня лінія пальця: на скільки верхня фаланга відхиляється від нижньої
 const mid=t=>{let a=null,b=null;for(let d=-60*U;d<=60*U;d+=.5){const x=web[0]+vx*l*t-vy*d*o,y=web[1]+vy*l*t+vx*d*o;if(L(x,y)){if(a==null)a=d;b=d}}return a==null?0:(a+b)/2},sl=(a,b)=>(mid(b)-mid(a))/(l*(b-a));
 return{len:l,index:f?l/f.len[0]:null,bend:(Math.atan(sl(.25,.55))-Math.atan(sl(.62,.92)))*57.3,web,tip}}
function measureKnots(M,f){ // M — детальна маска; f — результат measureFingers у її пікселях
 const L=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h?M.l[(y|0)*M.w+(x|0)]:0,o=[];
 for(let i=0;i<3;i++){const B=f.base[i],T=f.tip[i],l=dist(B,T),c=(T[0]-B[0])/l,s=(T[1]-B[1])/l,W=[];for(let t=.12;t<.82;t+=.02){const x=B[0]+c*l*t,y=B[1]+s*l*t;let a=0,b=0;while(a<l*.22&&L(x-s*a,y+c*a))a+=.5;while(b<l*.22&&L(x+s*b,y-c*b))b+=.5;W.push(a+b)}
  const at=(p,q)=>W.slice(Math.round((p-.12)/.02),Math.round((q-.12)/.02)),md=v=>v.slice().sort((x,y)=>x-y)[v.length>>1],j=md(at(.4,.54)),k=(md(at(.2,.32))+md(at(.62,.74)))/2;o.push(j/k)}
 return o.sort((a,b)=>a-b)[1]}
// ——— Повний аналіз долоні: головні лінії, єдина складка, доля й рідкісні лінії, ознаки
function analysePalm(gray,gray2,mine,skin,blue){ // blue: синій канал — на ньому складки шкіри найконтрастніші
 const C=creases(gray),o={},D=creaseMap(blue||gray),one=findSingle(D);C.used=D.used=new Uint8Array(PW*PH);
 for(const k of['life','heart','head','fate']){const f=o[k]=findLine(D,k,mine);if(f){f.sure=2;occupy(C,f.path,k=='life'?118:0)}}
 const F=finer(gray2,C),hh=((o.heart||{}).gain||0)+((o.head||{}).gain||0),feat=features(C,o);
 F.used=C.used;
 if(!o.fate){const f=BASE.fate.map(v=>({...trim(trace(F,v.p)),tpl:v.p})).sort((x,y)=>y.gain-x.gain)[0],full=resample(spline(f.tpl),STEP).length;if(f.gain>1&&f.path.length/full>.45&&chance(F,f.tpl,f.gain)>=.8){o.fate={...f,sure:1,rank:rank('fate',f.path,mine)};occupy(F,f.path)}}
 findMinor(F,mine,o);if(!o.fate)o.influence=null;
 if(one.cover>.9&&one.seen>.9&&one.gain>hh*.75)feat.unshift('h-single');
 // острівці, ланцюг, подвійні лінії — на чистій карті складок
 const X=finer(gray2,C.map(c=>c)),marks=[];X.used=null;let dbl=false;
 for(const k of['life','heart','head']){const l=o[k];if(!l)continue;const c=companion(X,l.path);{const near=q=>{const p=c.at(q);return['life','heart','head','fate'].some(z=>z!=k&&o[z]&&o[z].path.some(w=>dist(w,p)<15))};c.isl=c.isl.filter(q=>!near(q))} /* де сходяться дві лінії — це не острівець */if(c.isl.length>=3)marks.push(mk('chain',c.at(c.isl[1])));else c.isl.forEach(q=>marks.push(mk('island',c.at(q))));
  if(c.dbl){if(k=='head')feat.push('m-dual');else if(k=='life'&&o.mars){}else if(!dbl){feat.push('z-sister');dbl=true}}}
 marks.push(...findMarks(X,o,skin||(()=>true)));
 const q=quadrangle(o);if(q&&q.id)feat.push(q.id);if(o.head&&o.life&&o.mercury)feat.push('q-tri');
 return{lines:o,feat,marks}}
const mk=(t,p)=>({t,x:p[0],y:p[1],s:.3,mount:mountOf(p[0],p[1])});
// ——— Спрямована карта складок. Світло вирівнюємо лише за шкірою; складка мусить бути темнішою за ОБИДВА боки (межа тіні темніша лише за один) і тягтися вздовж свого напрямку (зморшки й шум коротші).
const NO=12;
function creaseMap(gray,skin,cfg={}){
 const N=PW*PH,k=new Float32Array(N);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)k[y*PW+x]=!skin||skin(x,y)?1:0;
 const kb=blur(k,cfg.a||12),m=blur(gray.map((v,i)=>v*k[i]),cfg.a||12).map((v,i)=>v/(kb[i]+1e-3)),kq=blur(k,20),q=blur(gray.map((v,i)=>k[i]*(v-m[i])**2),20).map((v,i)=>v/(kq[i]+1e-3));
 const n=gray.map((v,i)=>k[i]?Math.max(-3,Math.min(3,(v-m[i])/(Math.sqrt(q[i])+(cfg.e||2)))):0),B=(cfg.s||[1.3,2.2]).map(s=>[blur(n,s),Math.round(s*2.2)]),ke=blur(k,3),maps=[],L=cfg.L||10;
 for(let o=0;o<NO;o++){const a=o*Math.PI/NO,nx=Math.cos(a),ny=Math.sin(a),v=new Float32Array(N);
  for(const[b,d]of B){const X=Math.round(nx*d),Y=Math.round(ny*d),D=Y*PW+X;for(let y=8;y<PH-8;y++)for(let x=8;x<PW-8;x++){const i=y*PW+x;if(ke[i]<.93)continue;const p=b[i+D]-b[i],r=b[i-D]-b[i],e=p<r?p:r,z=e+.25*((p>r?p:r)-e);if(z>v[i])v[i]=z}}
  for(let i=0;i<N;i++)if(v[i]>1.1)v[i]=1.1;
  const s=new Float32Array(N);for(let y=8;y<PH-8;y++)for(let x=8;x<PW-8;x++){const i=y*PW+x;let t=0,w=0;for(let j=-L;j<=L;j+=2){const xx=Math.round(x-ny*j),yy=Math.round(y+nx*j);if(xx<0||yy<0||xx>=PW||yy>=PH)continue;t+=v[yy*PW+xx];w++}s[i]=t/w}
  maps.push(s)}
 return{maps,g:cfg.g||1.15}}
const POSE0=[0,0,0,1];
const posed=(q,p)=>{const c=Math.cos(q[2])*q[3],s=Math.sin(q[2])*q[3],x=p[0]-160,y=p[1]-160;return[160+x*c-y*s+q[0],160+x*s+y*c+q[1]]};
function poseScore(M,q){ // три головні лінії разом: кожна сама може збрехати, а разом майже ні
 const one=k=>{let b=0,P=null;for(const v of BASE[k]){const t=trim(trace(M,v.p.map(p=>posed(q,p)),POSER)),g=t.gain/Math.sqrt(t.path.length+8);if(t.path.length>7&&g>b){b=g;P=t.path}}return[b,P]};
 const[h,H]=one('heart'),[m,D]=one('head'),[l]=one('life');let s=Math.min(h,1)+Math.min(m,1)+Math.min(l,1);
 if(H&&D){let n=0;for(const p of D)if(H.some(z=>dist(p,z)<6))n++;if(n>D.length*.3)s-=Math.min(h,m,1)*Math.min(1,n/D.length*2)}
 return s-LAM*((q[0]/22)**2+(q[1]/26)**2+(q[2]/.22)**2+((q[3]-1)/.14)**2)}
let POSER=10,LAM=.1;
function findPose(M){let c=[];
 for(let y=-36;y<=48;y+=12)for(let x=-24;x<=24;x+=12)for(const r of[-.2,0,.2]){const q=[x,y,r,1];c.push([poseScore(M,q),q])}
 c.sort((a,b)=>b[0]-a[0]);let best=null;
 for(let[s,q]of c.slice(0,3)){let st=[6,6,.1,.07];for(let k=0;k<3;k++){for(let j=0;j<4;j++)for(const g of[1,-1]){const z=q.slice();z[j]+=g*st[j];const v=poseScore(M,z);if(v>s){s=v;q=z}}st=st.map(v=>v/2)}
  if(!best||s>best[0])best=[s,q]}
 return best[1]}
