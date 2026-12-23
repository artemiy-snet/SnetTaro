/* Міст до диктора SnetTaro: той самий голос, музика, наголоси й налаштування, що й у розкладах.
   Сторінки з palm/ працюють лише всередині застосунку (iframe з того ж домену). */
(function(){
let host=null;
try{ if(parent!==self && parent.ttsSpeakPlain) host=parent; }catch(e){}
if(!host){ location.replace('../index.html#palm'); return; }
const LANG=host.LANG||'uk';
document.documentElement.lang=LANG;
/* тема застосунку: ті самі змінні, що й у головному index.html */
{ const css=host.getComputedStyle(host.document.documentElement); for(const v of ['bg','panel','panel2','gold','gold-dim','teal','parchment','serif','sans','backArt']) document.documentElement.style.setProperty('--'+v,css.getPropertyValue('--'+v)); }
/* Українська модель читає лише літери, тому числа й латиницю подаємо словами */
const UK=[[/Дослідження 2019 року/g,'Дослідження дві тисячі дев’ятнадцятого року'],[/в 1 із 30 людей/g,'в однієї з тридцяти людей'],
 [/^1448:/,'Тисяча чотириста сорок восьмий рік:'],[/44 зображення/g,'сорок чотири зображення'],[/^1839:/,'Тисяча вісімсот тридцять дев’ятий рік:'],
 [/1895:/g,'Тисяча вісімсот дев’яносто п’ятий рік:'],[/1902:/g,'Тисяча дев’ятсот другий рік:'],[/XX ст\./g,'двадцятого століття'],[/12-го тижня/g,'дванадцятого тижня'],
 [/1974 — зв'язку немає \(51 тіло\)/g,'тисяча дев’ятсот сімдесят четвертий рік, зв’язку немає, досліджено п’ятдесят одне тіло'],[/1990 — зв'язок знайдено \(100\)/g,'тисяча дев’ятсот дев’яностий, зв’язок знайдено, сто тіл'],[/2019 — зв'язку немає \(60\)/g,'дві тисячі дев’ятнадцятий, зв’язку немає, шістдесят тіл'],
 [/до 21 року/g,'до двадцяти одного року'],[/до 42 під/g,'до сорока двох під'],
 [/Palmistry for All/g,'Хіромантія для всіх'],[/La Chirognomie/g,'Ла Хірогномі'],[/«Нотатки» з PMC/g,'Старі нотатки'],[/Via Lasciva/g,'Віа Лясціва'],[/ \+ /g,' плюс ']];
const DE=[[/ \+ /g,' und ']],EN=[[/ \+ /g,' and ']];
const spoken=s=>{ s=String(s); for(const [a,b] of ({uk:UK,de:DE,en:EN}[LANG]||[])) s=s.replace(a,b); s=s.trim(); return s&&!/[.!?…:]$/.test(s)?s+'.':s; };
let last=null;
function stop(){ if(last&&last.onclick) last.onclick(); last=null; host.ttsStopAll&&host.ttsStopAll(); }
/* parts — масив рядків; кнопка сама стає «Зупинити» і повертає напис, коли читання завершено */
function speak(parts,btn){ if(btn&&btn.onclick) return; stop(); last=btn; const text=parts.filter(Boolean).map(spoken).join('\n'),label=btn?btn.textContent:'';
  setTimeout(()=>{ if(last===btn) host.ttsSpeakPlain(text,btn,label); },0); } /* після обробки кліку: ttsSpeakPlain ставить на кнопку власний onclick */
addEventListener('pagehide',stop);
window.Narr={host,LANG,speak,stop,spoken};
})();
