/* Карта долоні: ділянки (горби), сітка А–J × 1–12, підлаштування під руку, маршрути ліній і звірка з атласом.
   Усе в координатах атласу 300×360, великий палець ліворуч. Чисті функції, без DOM. */
window.PalmMap=(()=>{
const COLS='ABCDEFGHIJ',CELL=30;
/* межі ділянок: сусідні мають спільні вершини, тому проміжків немає */
const Z={
 jupiter:[[64,62],[72,40],[96,30],[124,44],[122,98],[100,114],[68,120],[62,140]],
 saturn:[[124,44],[150,32],[177,48],[173,106],[122,98]],
 sun:[[177,48],[200,40],[223,82],[212,124],[173,106]],
 mercury:[[223,82],[244,68],[260,92],[264,140],[212,124]],
 marslow:[[62,140],[68,120],[100,114],[126,132],[114,174],[40,184],[48,166]],
 marsup:[[212,124],[264,140],[258,214],[204,206],[206,152]],
 plain:[[100,114],[122,98],[173,106],[212,124],[206,152],[204,206],[178,242],[148,216],[114,174],[126,132]],
 venus:[[40,184],[114,174],[148,216],[158,264],[138,318],[88,344],[52,288],[16,236],[20,208]],
 moon:[[204,206],[258,214],[246,264],[230,316],[222,346],[174,336],[178,242]],
 neptune:[[138,318],[158,264],[148,216],[178,242],[174,336],[222,346],[222,362],[90,362],[88,344]]};
/* опорні точки руки: за ними сітка підлаштовується під конкретну долоню */
const LM={web1:[124,44],web2:[177,49],web3:[223,83],heartEdge:[262,132],lifeEdge:[64,134],wristThumb:[92,344],wristLittle:[222,344]};
const inP=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const seg=(a,b,x,y)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
const edge=(p,x,y)=>Math.min(...p.map((a,i)=>seg(a,p[(i+1)%p.length],x,y)));
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* ділянка точки; near — сусідня ділянка, якщо точка біля самої межі */
function zoneOf(x,y,tol=9){const L=Object.keys(Z).map(k=>[inP(Z[k],x,y)?0:edge(Z[k],x,y),k]).sort((a,b)=>a[0]-b[0]);return{z:L[0][1],near:L[1][0]<=tol?L[1][1]:null}}
const cell=(x,y)=>COLS[Math.max(0,Math.min(9,x/CELL|0))]+(Math.max(0,Math.min(11,y/CELL|0))+1);
function walk(p,st=4){const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.max(1,Math.ceil(D(a,b)/st));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o}
const len=p=>p.reduce((s,q,i)=>i?s+D(q,p[i-1]):0,0);
/* маршрут: ділянки по черзі; зачіпання коротше за 10 одиниць не рахуємо, крім початку й кінця */
function route(p){const w=walk(p),o=[];for(const[x,y]of w){const z=zoneOf(x,y).z,l=o[o.length-1];if(l&&l.z==z)l.n++;else o.push({z,n:1})}
 const k=o.filter((q,i)=>i==0||i==o.length-1||q.n*4>=10),r=[];for(const q of k)if(r[r.length-1]!=q.z)r.push(q.z);
 const a=p[0],b=p[p.length-1];return{zones:r,start:zoneOf(...a),end:zoneOf(...b),from:cell(...a),to:cell(...b)}}
/* сплайн тонкої пластини: переносить точки атласу на цю руку і назад */
function tps(src,dst,lam=60){const n=src.length,N=n+3,U=r=>r<1e-6?0:r*r*Math.log(r),A=[];
 for(let i=0;i<N;i++){A.push(new Float64Array(N+2))}
 for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]=U(D(src[i],src[j]))+(i==j?lam:0);A[i][n]=A[n][i]=1;A[i][n+1]=A[n+1][i]=src[i][0];A[i][n+2]=A[n+2][i]=src[i][1];A[i][N]=dst[i][0];A[i][N+1]=dst[i][1]}
 for(let c=0;c<N;c++){let m=c;for(let r=c+1;r<N;r++)if(Math.abs(A[r][c])>Math.abs(A[m][c]))m=r;[A[c],A[m]]=[A[m],A[c]];if(Math.abs(A[c][c])<1e-9)return(x,y)=>[x,y];for(let r=0;r<N;r++)if(r!=c){const f=A[r][c]/A[c][c];if(f)for(let k=c;k<N+2;k++)A[r][k]-=f*A[c][k]}}
 const w=k=>A.map((r,i)=>r[N+k]/r[i]),X=w(0),Y=w(1);
 return(x,y)=>[X,Y].map(q=>{let v=q[n]+q[n+1]*x+q[n+2]*y;for(let i=0;i<n;i++)v+=q[i]*U(D(src[i],[x,y]));return v})}
/* marks — знайдені на цій руці точки. Чого немає або що стоїть неправдоподібно, лишається на місці атласу */
function fit(marks={}){const s=[],d=[],used=[];for(const k in LM){const m=marks[k],ok=m&&isFinite(m[0])&&isFinite(m[1])&&D(m,LM[k])<48;s.push(LM[k]);d.push(ok?m:LM[k]);if(ok)used.push(k)}
 return{to:tps(s,d),from:tps(d,s),used}}
/* знаки планет, поле 24×24 */
const MARS='M10 8.6a5.6 5.6 0 1 0 .01 0M14 10.4L20.4 4M15 4h5.4v5.4',GLYPH={jupiter:'M5.5 8.5C5.5 3.6 12.8 3.4 12.8 8.6 12.8 12.6 9 15 5 16H19.5M15.8 4.5V21',saturn:'M8.5 3V17M5 6.8H13.2M8.5 11.6C11.2 7.8 16.6 9 15.8 13.6 15.3 16.4 12.8 17.2 13.4 19.8 13.8 21.4 16 21.2 16.6 19.8',sun:'M12 3.6a8.4 8.4 0 1 0 .01 0M12 11.2a.8 .8 0 1 0 .01 0',mercury:'M7.6 2.6C7.6 7 16.4 7 16.4 2.6M12 5.8a4.4 4.4 0 1 0 .01 0M12 14.6V21.6M8.6 18.2H15.4',venus:'M12 2.8a5 5 0 1 0 .01 0M12 12.8V21.4M7.8 17.2H16.2',moon:'M15.6 3.2A9 9 0 1 0 15.6 20.8 11 11 0 0 1 15.6 3.2z',neptune:'M12 3V21M8 17.6H16M5 4V7.6C5 16 19 16 19 7.6V4M3.4 5.6L5 3.8 6.6 5.6M17.4 5.6L19 3.8 20.6 5.6M10.4 4.8L12 3 13.6 4.8',marslow:MARS,marsup:MARS,plain:'M12 4L20 12 12 20 4 12zM12 9L15 12 12 15 9 12z'};
/* кадр цілої руки: долоня з пальцями */
const FR={x:-105,y:-240,w:400,h:600},OUT=[[92,360],[84,328],[52,292],[20,240],[6,205],[34,176],[58,140],[70,105],[72,50],[72,42],[124,44],[177,48],[223,82],[258,92],[262,140],[256,215],[240,280],[226,325],[222,360]];
/* пальці зразка: b — основа, k — нижній суглоб, j — верхній, t — кінчик, w — півширина в цих місцях */
const FG={thumb:{b:[42,222],k:[8,160],j:[-28,112],t:[-68,56],w:[34,25,24,17]},index:{b:[97,46],k:[90,-30],j:[85,-92],t:[80,-160],w:[25,23,21,16]},middle:{b:[149,42],k:[148,-46],j:[147,-122],t:[146,-204],w:[25,23,21,16]},ring:{b:[200,58],k:[203,-26],j:[206,-96],t:[208,-166],w:[24,22,20,15]},little:{b:[241,84],k:[251,28],j:[259,-24],t:[268,-78],w:[20,18,17,13]}};
const TIPN={pointed:1.25,conic:1.75,round:2.1,square:3.4,spatulate:4};
/* сітка пальця: u — від −1 до 1 упоперек, v — від 0 (основа) до 3 (кінчик); цілі v — межі фаланг */
function finger(f){const P=[f.b,f.k,f.j,f.t],g=(a,b,c,d,t)=>[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)),ext=(a,b)=>[2*a[0]-b[0],2*a[1]-b[1]],Q=[ext(P[0],P[1]),...P,ext(P[3],P[2])];
 const mid=v=>{const i=Math.max(0,Math.min(2,Math.floor(v)));return g(Q[i],Q[i+1],Q[i+2],Q[i+3],v-i)},n=TIPN[f.shape]||2.1;
 return(u,v)=>{v=Math.max(0,Math.min(3,v));const a=mid(Math.max(0,v-.04)),b=mid(Math.min(3,v+.04)),l=D(a,b)||1,i=Math.min(2,Math.floor(v)),q=v-i;let w=f.w[i]+(f.w[i+1]-f.w[i])*q;if(v>2.45){const z=(v-2.45)/.55;w=(f.w[2]*.35+f.w[3]*.65)*(f.shape=='spatulate'?1.18:1.08)*Math.pow(Math.max(0,1-Math.pow(z,n)),1/n)}const m=mid(v);return[m[0]-(b[1]-a[1])/l*w*u,m[1]+(b[0]-a[0])/l*w*u]}}
function fingerOutline(f){const F=finger(f),l=D(f.b,f.k)||1,dx=(f.b[0]-f.k[0])/l*16,dy=(f.b[1]-f.k[1])/l*16,in_=u=>{const q=F(u*.72,0);return[q[0]+dx,q[1]+dy]},o=[in_(-1)];for(let v=0;v<=3.001;v+=.05)o.push(F(-1,v));for(let v=3;v>=-.001;v-=.05)o.push(F(1,v));o.push(in_(1));return o}
/* проміжок між пальцями, якщо точка біля перетинки */
const gapOf=(x,y)=>[0,1,2].find(i=>D([x,y],LM['web'+(i+1)])<17);
/* форма руки для атласу: квадратна чи довга долоня, короткі чи довгі пальці */
const TYPE={earth:[1.07,.93,.8],air:[1.07,.93,1.12],water:[.9,1.03,1.14],fire:[.92,1.03,.82]};
const shape=t=>{const[a,b,f]=TYPE[t]||[1,1,1];return(x,y)=>{const X=150+(x-150)*a;return y>=45?[X,45+(y-45)*b]:[X,45+(y-45)*f]}};
const zoneCenter=k=>({jupiter:[94,78],saturn:[148,72],sun:[196,84],mercury:[239,110],marslow:[80,150],marsup:[233,176],plain:[160,160],venus:[86,250],moon:[212,274],neptune:[158,320]})[k];

/* ——— Звірка з атласом ———
   L — лінії: {kind,path,branches:[path],gaps:[[x,y,x,y]],islands:[[x,y]],chained,weak}; S — знаки {t,x,y,weak}; напрям ліній уже вирівняно */
const DIR={heart:[-1,0],head:[1,0],life:[0,1],fate:[0,-1],sun:[0,-1],mercury:[0,-1],mars:[0,1],bond:[-1,0],influence:[0,-1],single:[-1,0],accident:[0,1]};
function orient(kind,p){const d=DIR[kind];if(!d||p.length<2)return p;const a=p[0],b=p[p.length-1];return(b[0]-a[0])*d[0]+(b[1]-a[1])*d[1]<0?p.slice().reverse():p}
const near=(q,p)=>Math.min(...walk(p).map(w=>D(q,w)));
const yAt=(p,X)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if((a[0]-X)*(b[0]-X)<=0)return a[1]+(b[1]-a[1])*(X-a[0])/((b[0]-a[0])||1)}return null};
function wavy(p){const w=walk(p,12);let n=0,s=0;for(let i=1;i<w.length-1;i++){const c=(w[i][0]-w[i-1][0])*(w[i+1][1]-w[i][1])-(w[i][1]-w[i-1][1])*(w[i+1][0]-w[i][0]);if(Math.abs(c)>22){const g=Math.sign(c);if(s&&g!=s)n++;s=g}}return n>=3}
const forkOf=l=>(l.branches||[]).filter(b=>len(b)>12);
function match(L,S,rankFn,poor){
 const out=[],add=(id,line,extra={})=>{if(!out.some(o=>o.id==id&&o.line==line))out.push({id,line,weak:line>=0&&!!L[line].weak,...extra})};
 const idx=k=>L.map((l,i)=>l.kind==k?i:-1).filter(i=>i>=0).sort((a,b)=>len(L[b].path)-len(L[a].path)),one=k=>{const i=idx(k)[0];return i==null?null:L[i]};
 const life=one('life'),head=one('head'),heart=one('heart'),fate=one('fate'),sun=one('sun'),merc=one('mercury'),E={};
 const last=p=>p[p.length-1],endFork=l=>forkOf(l).filter(b=>{const w=walk(l.path),i=w.reduce((m,q,j)=>D(q,b[0])<D(w[m],b[0])?j:m,0);return i>w.length*.5});
 for(const[k,l]of[['life',life],['head',head],['heart',heart],['fate',fate]])if(l)E[k]=L.indexOf(l);
 if(life){const i=E.life,p=life.path,e=last(p),s=p[0];
  if(len(p)<150&&e[1]<248)add('l-short',i);else{const mx=Math.max(...p.map(q=>q[0]));add(mx>=141?'l-wide':mx<128?'l-near':rankFn('life',p)=='l2'?'l-near':'l-wide',i)}
  if(s[1]<98)add('l-high',i);else if(s[1]>143)add('l-low',i);
  if(head&&head.path[0][0]<108){const d=Math.min(near(head.path[0],p.slice(0,Math.max(2,p.length/3|0))),near(s,head.path));if(d<8)add('l-joined',i);else if(d>15)add('l-apart',i)}
  const B=forkOf(life);if(B.some(b=>last(b)[1]<b[0][1]-12))add('l-up',i);
  if(e[0]>170&&e[1]>225||B.some(b=>last(b)[1]>225&&['moon','neptune'].includes(zoneOf(...last(b)).z)&&last(b)[0]>b[0][0]+12))add('l-moon',i);
  if(endFork(life).length>=2&&e[1]>240)add('z-tassel',i);
  if((life.gaps||[]).length)add('l-over',i)}
 if(head){const i=E.head,p=head.path,e=last(p),s=p[0],my=Math.max(...p.map(q=>q[1]));
  if(e[0]<172&&e[1]<190)add('m-short',i);else{const z=zoneOf(...e).z;add(z=='moon'&&e[1]>228?'m-moon':e[1]-s[1]<52?'m-straight':'m-gentle',i)}
  if(e[0]>240)add('m-long',i);if(s[1]<96)add('m-jupiter',i);
  if(life){const y=yAt(life.path,s[0]);if(s[1]>126&&(y==null?s[1]>life.path[0][1]+12:s[1]>y+10))add('m-inside',i)}
  if(endFork(head).length)add('m-fork',i);if(my-e[1]>13)add('m-upend',i);if(idx('head').filter(j=>len(L[j].path)>85).length>1)add('m-dual',i);if(wavy(p))add('m-wavy',i)}
 if(heart){const i=E.heart,p=heart.path,e=last(p),my=Math.min(...p.map(q=>q[1]));
  const ez=zoneOf(...e,9);add(e[0]<80&&len(p)>165?'h-edge':p[0][1]-e[1]<48&&e[0]<130?'h-straight':ez.z=='saturn'&&e[0]>134?'h-saturn':ez.z=='jupiter'&&e[0]<112?'h-jupiter':e[0]>172?'h-saturn':'h-between',i);
  if(endFork(heart).length)add('h-fork',i);if(e[1]-my>9)add('h-droop',i);if(heart.chained)add('h-chain',i);if((heart.gaps||[]).length)add('h-break',i)}
 if(idx('single').length)add('h-single',idx('single')[0]);
 if(heart&&head){const w=[];for(let x=115;x<=215;x+=5){const a=yAt(heart.path,x),b=yAt(head.path,x);if(a!=null&&b!=null)w.push(b-a)}
  if(w.length>4){const m=w.reduce((a,b)=>a+b,0)/w.length,sp=Math.max(...w)-Math.min(...w);if(m<24)add('h-low',E.heart);if(m<30)add('q-narrow',-1);else if(m>62)add('q-wide',-1);else if(sp<18)add('q-even',-1)}}
 if(fate){const i=E.fate,p=fate.path,s=p[0],e=last(p),z=zoneOf(...s).z;
  add(z=='moon'?'f-moon':life&&near(s,life.path)<11&&s[1]<305?'f-life':head&&near(s,head.path)<11?'f-head':s[1]>272?'f-wrist':s[1]>195?'f-middle':'f-head',i);
  if(zoneOf(...e).z=='jupiter'&&e[1]<92)add('f-jupiter',i);if(heart&&near(e,heart.path)<11&&e[1]>96)add('f-stoph',i);else if(head&&near(e,head.path)<11&&e[1]>120)add('f-stopm',i);
  if((fate.gaps||[]).length)add('f-break',i);if(idx('fate').filter(j=>len(L[j].path)>85).length>1)add('f-double',i);
  if(forkOf(fate).some(b=>['jupiter','sun','mercury'].includes(zoneOf(...last(b)).z)))add('f-branch',i);if((fate.islands||[]).length)add('f-island',i)}
 else if(!poor)add('f-none',-1);
 if(sun){const i=L.indexOf(sun),s=sun.path[0];add(idx('sun').length>1?'s-many':zoneOf(...s).z=='moon'?'s-moon':fate&&near(s,fate.path)<11&&!(life&&near(s,life.path)<near(s,fate.path))?'s-fate':life&&near(s,life.path)<11?'s-life':heart&&(near(s,heart.path)<13||s[1]<128)?'s-heart':head&&near(s,head.path)<12?'s-head':'s-mars',i)}
 if(merc){const i=L.indexOf(merc);add((merc.gaps||[]).length||wavy(merc.path)?'c-wavy':life&&near(merc.path[0],life.path)<12?'c-touch':'c-straight',i)}
 if(life&&head&&merc)add('q-tri',-1);
 {const b=idx('bond');if(b.length){const i=b[0],l=L[i],p=l.path,e=last(p),s=p[0];add(b.length>1?'r-many':'r-one',i);if(endFork(l).length)add('r-fork',i);else if(s[1]-e[1]>8)add('r-up',i);else if(e[1]-s[1]>8)add('r-down',i);if((l.gaps||[]).length)add('r-break',i);if(l.chained)add('r-chain',i);if((l.islands||[]).length)add('r-island',i);if(sun&&near(e,sun.path)<9)add('r-sun',i)}}
 for(const[k,id]of Object.entries({influence:'r-influence',mars:'n-mars',girdle:'n-girdle',intuition:'n-intuition',solomon:'n-solomon',saturn:'n-saturn',lasciva:'n-lasciva',bracelets:'n-bracelets',travel:'n-travel',accident:'n-accident',children:'r-children',healer:'n-healer',sister:'z-sister'}))if(idx(k).length)add(id,idx(k)[0]);
 L.forEach((l,i)=>{if(['heart','head','life','mercury'].includes(l.kind)){for(const q of l.islands||[])add('z-island',i,{at:q});if(l.chained&&l.kind!='heart')add('z-chain',i)}});
 const T={star:'z-star',cross:'z-cross',square:'z-square',triangle:'z-triangle',grille:'z-grille',circle:'z-circle',spot:'z-spot',fish:'z-fish',tassel:'z-tassel'};
 S.forEach((q,i)=>{let id=T[q.t];if(!id)return;const z=zoneOf(q.x,q.y).z;if(q.t=='square'&&z=='jupiter')id='z-teacher';
  if(q.t=='cross'){if(heart&&head){const a=yAt(heart.path,q.x),b=yAt(head.path,q.x);if(a!=null&&b!=null&&q.y>a+4&&q.y<b-4&&q.x>105&&q.x<215)id='n-mystic'}if(fate&&D(last(fate.path),[q.x,q.y])<14)id='f-cross'}
  out.push({id,line:-1,sign:i,at:[q.x,q.y],weak:!!q.weak})});
 return out}
/* де лінії перетинаються: у хіромантії це місце важить не менше за саму лінію */
function crossings(L){const M=['heart','head','life','fate','sun','mercury'],o=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){if(!M.includes(L[i].kind)||!M.includes(L[j].kind)||L[i].kind==L[j].kind)continue;const A=L[i].path,B=L[j].path;let hit=null;
  for(let a=1;a<A.length&&!hit;a++)for(let b=1;b<B.length;b++){const[p,q,r,s]=[A[a-1],A[a],B[b-1],B[b]],d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]);if(Math.abs(d)<1e-9)continue;const t=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d,u=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/d;if(t>=0&&t<=1&&u>=0&&u<=1){hit=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];break}}
  if(hit)o.push({a:i,b:j,at:hit})}return o}
return{GLYPH,Z,LM,FR,OUT,FG,finger,fingerOutline,gapOf,COLS,CELL,TYPE,zoneOf,cell,route,walk,len,fit,shape,zoneCenter,match,orient,crossings,near}})();
