/* Спільні малюнки для сканера й атласу. Координати долоні 300×360, великий палець ліворуч */
window.PalmShapes=(()=>{
const COL={life:'#6fe08a',head:'#5db7ff',heart:'#ff6b6b',fate:'#e79bff',sun:'#ffc94d',mercury:'#5fe0d0',bond:'#ff9ecb',minor:'#c3b4ff',mounts:'#ffb27a',signs:'#fff0b8',shape:'#d8b25c',field:'#9fd6ff',fingers:'#f6dc98',thumbside:'#ffb27a'};
const PALM='M92 360C84 325 40 285 24 235 18 205 50 175 62 140 72 110 72 75 72 40Q95 26 120 38 146 24 172 36 198 32 222 48 246 60 260 90C264 160 256 235 236 290 226 320 222 340 222 360Z';
const HAND='M92 360C84 325 40 285 12 238-6 205-34 170-40 140-38 118-14 118 2 136 18 156 36 172 50 160 66 140 72 95 72 45L70-20Q72-46 95-46 118-46 118-20L120 38Q124 46 128 38L128-34Q130-58 151-58 172-58 172-34L173 42Q177 50 181 44L186-18Q190-42 208-40 226-38 224-14L219 70Q222 84 228 78L244 14Q252-8 270-2 286 4 282 26L258 100C262 160 256 235 236 290 226 320 222 340 222 360Z';
const MAIN=[['life','74,116 110,124 142,165 158,220 157,275 132,325',118,300],['head','76,114 112,114 148,140 196,196',205,205],['heart','248,150 208,140 175,112 150,82 124,54',205,128],['fate','152,328 154,260 157,180 160,88',166,250],['sun','196,170 197,130 198,82',0,0],['mercury','180,318 202,240 222,175 238,105',0,0],['bond','262,122 238,120',0,0]];
function curve(s){const p=s.trim().split(/\s+/).map(q=>q.split(',').map(Number));if(p.length<3)return'M'+p.map(q=>q.join(' ')).join('L');let d='M'+p[0].join(' ');for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d}
function mark(t,x,y,r){const l=(a,b,c,d)=>`M${x+a} ${y+b}L${x+c} ${y+d}`;return{X:l(-r,-r,r,r)+l(r,-r,-r,r),S:l(-r,0,r,0)+l(0,-r,0,r)+l(-r*.7,-r*.7,r*.7,r*.7)+l(r*.7,-r*.7,-r*.7,r*.7),Q:`M${x-r} ${y-r}h${2*r}v${2*r}h${-2*r}z`,T:`M${x} ${y-r}L${x+r} ${y+r*.8}L${x-r} ${y+r*.8}z`,G:[-1,-.33,.33,1].map(k=>l(k*r,-r,k*r,r)+l(-r,k*r,r,k*r)).join(''),F:`M${x-r*1.6} ${y}Q${x} ${y-r*1.3} ${x+r} ${y}Q${x} ${y+r*1.3} ${x-r*1.6} ${y}M${x+r} ${y}l${r*.8} ${-r*.7}v${r*1.4}z`}[t]}
function draw(shape,col,cid){
 if(shape=='-')return'';if(shape[0]=='F')return tipPic(shape.slice(2),col);if('WVU'.includes(shape[0]))return handPic(shape,col);if(shape[0]=='B')return thumbPic(shape,col);let o='';const has=c=>shape.split(';').some(s=>s[0]==c);
 for(const s of shape.split(';')){const t=s[0],a=s.slice(2),st=`fill="none" stroke="${col}" stroke-width="${t=='L'?9:7}" stroke-linecap="round" stroke-linejoin="round"`;
  if(t=='L')o+=`<path d="${curve(a)}" ${st}/>`;
  else if(t=='H')o+=`<path d="${curve(a)}" ${st} stroke-width="13" stroke-dasharray="1 17"/><path d="${curve(a)}" fill="none" stroke="${col}" stroke-width="4"/>`;
  else if(t=='A')o+=`<path d="M${a.replace(/ /g,'L')}z" fill="${col}" fill-opacity=".55" stroke="${col}" stroke-width="4"/>`;
  else{const[x,y]=a.split(' ')[0].split(',').map(Number),r=+a.split(' ')[1]||0;
   o+=t=='Z'?`<circle cx="${x}" cy="${y}" r="36" fill="${col}" fill-opacity=".75"/>`:t=='I'?`<ellipse cx="${x}" cy="${y}" rx="16" ry="9" ${st} transform="rotate(30 ${x} ${y})"/>`:t=='O'?(r?`<circle cx="${x}" cy="${y}" r="11" fill="${col}"/>`:`<circle cx="${x}" cy="${y}" r="20" ${st}/>`):`<path d="${mark(t,x,y,19)}" ${st}/>`}}
 const base=MAIN.slice(0,3).filter(m=>m[0]!=cid).map(m=>`<path d="${curve(m[1])}"/>`).join('');
 return`<svg viewBox="0 20 285 345" aria-hidden="true"><path d="${PALM}" fill="#33284f" stroke="#8a7238" stroke-width="4"/><g fill="none" stroke="#8574a3" stroke-width="4">${base}</g>${o}</svg>`}
/* пальці: W палець масштаб · V проміжок · U гнучкість великого · B бік великого пальця */
function handPic(s,col){const[t,a,b]=s.split(' '),F=[[95,60,84,-95],[146,56,146,-130],[197,62,206,-98],[238,95,264,-25]],o=[];
 const cap=(x,y,X,Y,w,c,op=1)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`,dim='#5a4a80';
 F.forEach(([x,y,X,Y],i)=>{const on=t=='W'&&(a==i||a==9),k=on&&a!=9?+b:1,tx=x+(X-x)*k,ty=y+(Y-y)*k;o.push(cap(x,y,tx,ty,40,on?col:dim));
  if(t=='W'&&a==9&&b=='1')o.push(`<ellipse cx="${(x+X)/2}" cy="${(y+Y)/2}" rx="25" ry="13" fill="${col}"/>`)});
 if(t=='V'&&a>4){o.push(cap(45,215,a=='5'?-70:-14,a=='5'?40:126,42,col));return`<svg viewBox="-90 -165 390 475" aria-hidden="true"><path d="${PALM}" fill="${dim}"/>${o.join('')}</svg>`}
 const th=t=='U'||(t=='V'&&a=='4');o.push(t=='U'&&a=='1'?`<path d="M45 215L-18 122Q-34 92 -62 98" stroke="${col}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`:cap(45,215,t=='V'&&a=='4'?-75:-42,t=='V'&&a=='4'?125:92,42,th?col:dim));
 if(t=='V'&&a!='4'){const p=F[+a],q=F[+a+1];o.push(`<path d="M${(p[0]+q[0])/2} 48L${p[2]+16} ${p[3]-14}L${q[2]-10} ${q[3]-14}Z" fill="${col}" opacity=".9"/>`)}
 return`<svg viewBox="-90 -165 390 475" aria-hidden="true"><path d="${PALM}" fill="${dim}"/>${o.join('')}</svg>`}
/* кінчики й фаланги: F назва */
function tipPic(k,col){const M=window.PalmMap;if(!M)return'';const d=p=>'M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z',i={top:2,mid:1,base:0}[k];
 if(k=='low'){return`<svg viewBox="55 -215 235 330" aria-hidden="true"><path d="${PALM}" fill="#33284f"/>${['index','middle','ring','little'].map(n=>{let f=M.FG[n];if(n=='little'){const m=v=>[v[0],v[1]+34];f={...f,b:m(f.b),k:m(f.k),j:m(f.j),t:m(f.t)}}return`<path d="${d(M.fingerOutline(f))}" fill="${n=='little'?col:'#5a4a80'}"/>`}).join('')}</svg>`}
 const f={b:[50,190],k:[50,125],j:[50,68],t:[50,8],w:[25,24,22,19],shape:i==null?k:'round'},F=M.finger(f);let o=`<path d="${d(M.fingerOutline(f))}" fill="#5a4a80" stroke="#8a7238" stroke-width="2"/>`;
 const seg=(a,b)=>{const p=[];for(let v=a;v<=b+.001;v+=.05)p.push(F(-1,v));for(let v=b;v>=a-.001;v-=.05)p.push(F(1,v));return d(p)};o+=`<path d="${i==null?seg(2.1,3):seg(i,i+1)}" fill="${col}"/>`;for(const v of[1,2])o+=`<path d="M${F(-1,v).join(' ')}L${F(1,v).join(' ')}" stroke="#120f1c" stroke-width="2"/>`;return`<svg viewBox="-10 -4 120 215" aria-hidden="true">${o}</svg>`}
function thumbPic(s,col){const n=s.split(' ')[1],one=a=>a.map(q=>`<path d="${q}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`).join(''),V={4:['M104 112Q150 122 196 112'],5:['M104 116Q150 134 196 108','M112 114Q150 90 186 100'],6:['M104 114Q150 122 196 112','M124 115Q150 96 174 114'],7:['M104 104Q150 100 184 108','M108 120Q150 128 196 122'],8:['M104 114L148 116','M136 102L196 118']}[n],l=V?one(V):n=='1'?`<path d="M104 112Q150 92 196 112Q150 132 104 112Z" fill="none" stroke="${col}" stroke-width="7"/>`:(n=='2'?[[104,102],[102,114],[104,126]]:[[92,226],[88,254],[90,282]]).map(p=>`<path d="M${p[0]} ${p[1]}Q150 ${p[1]-8} ${300-p[0]} ${p[1]}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`).join('');
 return`<svg viewBox="40 -10 220 350" aria-hidden="true"><path d="M118 40Q122 6 150 4 178 6 182 40L186 100Q194 118 192 150C214 190 226 270 214 370L88 370C76 270 88 190 108 150Q106 118 114 100Z" fill="#33284f" stroke="#8a7238" stroke-width="4"/>${l}</svg>`}
return{COL,HAND,MAIN,curve,draw};
})();
