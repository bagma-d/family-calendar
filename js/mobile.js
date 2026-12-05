// Мобильная версия: сетка без прокрутки, ячейки подбираются под экран.
// Высота каждой ячейки = высоте самой наполненной ячейки; максимум
// сохраняется между экранами — пустые периоды не сжимают ячейки.
// Свайп вниз — вперёд, свайп вверх — назад.
import { MONTHS } from './config.js';
import { state } from './state.js';
import { key, todayKey, fmtTime, lockSVG } from './utils.js';
import { visibleEvents, catColor, loadRange } from './data.js';
import { openDay, openForm } from './events.js';

let anchor=null;
let cols=1, rows=1;
const CELL_MIN=150, GAP=6;
const SWIPE_MIN=60;
const SHOWN_EVENTS=3;
const EST_CELL=140;      // оценка высоты ячейки до первого замера
const DOWS=['вс','пн','вт','ср','чт','пт','сб'];
let lastMaxH=0;          // высота самой наполненной ячейки за всю сессию

function anchorDate(){
  const p=anchor.split('-');
  return new Date(+p[0],+p[1]-1,+p[2]);
}
function mondayOf(d){
  const dt=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  dt.setDate(dt.getDate()-((dt.getDay()+6)%7));
  return dt;
}
function titleFor(end){
  const s=anchorDate();
  if(s.getMonth()===end.getMonth())
    return s.getDate()+' – '+end.getDate()+' '+MONTHS[s.getMonth()].slice(0,3);
  return s.getDate()+' '+MONTHS[s.getMonth()].slice(0,3)+' – '+
    end.getDate()+' '+MONTHS[end.getMonth()].slice(0,3);
}

function renderChips(){
  let html=state.CATS.map(c=>'<button class="chip'+(state.filters.has(c.id)?' active':'')+
    '" style="--chipc:'+c.color+';--chipbg:'+c.color+'1a" data-cat="'+c.id+'">'+
    '<span class="dot" style="background:'+c.color+'"></span>'+c.name+'</button>').join('');
  document.getElementById('mChips').innerHTML=html;
  document.querySelectorAll('#mChips .chip').forEach(ch=>{
    ch.onclick=()=>{
      const id=ch.dataset.cat;
      if(state.filters.has(id))state.filters.delete(id);else state.filters.add(id);
      renderChips();updateFunDot();renderMobile();
    };
  });
}
function updateFunDot(){
  document.getElementById('mFunBtn').classList.toggle('filtered',state.filters.size>0);
}

async function goTo(dt){
  const start=mondayOf(dt);
  anchor=key(start.getFullYear(),start.getMonth(),start.getDate());
  cols=colsFor();
  rows=estimateRows();
  await loadRange(anchor,rangeKey());
  renderMobile();
}
function colsFor(){
  const w=document.getElementById('mDays').clientWidth;
  return Math.max(1,Math.floor((w+GAP)/(CELL_MIN+GAP)));
}
function estimateRows(){
  const avail=document.getElementById('mDays').clientHeight-18;
  return Math.max(1,Math.floor((avail+GAP)/(Math.max(EST_CELL,lastMaxH)+GAP)));
}
function rangeKey(){
  const s=anchorDate();
  const e=new Date(s);
  e.setDate(s.getDate()+cols*rows-1);
  return key(e.getFullYear(),e.getMonth(),e.getDate());
}
function shift(dir){
  const d=anchorDate();
  const nd=new Date(d);
  nd.setDate(d.getDate()+dir*cols*rows);
  goTo(nd);
}

/* Естественная высота самой наполненной ячейки.
   Перед замером gridAutoRows сбрасывается в auto — иначе старое
   пиксельное значение обрезает ячейки и искажает замер. */
function measureMaxHeight(){
  const box=document.getElementById('mDays');
  box.style.gridAutoRows='auto';
  let maxH=0;
  for(const c of box.children)maxH=Math.max(maxH,c.offsetHeight);
  return maxH;
}

/* Рисуем сетку из cols×rows ячеек */
function drawCells(){
  const start=anchorDate();
  const end=new Date(start);
  end.setDate(start.getDate()+cols*rows-1);
  const tk=todayKey();

  document.getElementById('mMonthTitle').textContent=titleFor(end);
  renderChips();updateFunDot();

  const box=document.getElementById('mDays');
  box.innerHTML='';
  const cur=new Date(start);
  for(let i=0;i<cols*rows;i++){
    const k=key(cur.getFullYear(),cur.getMonth(),cur.getDate());
    const cell=document.createElement('div');
    cell.className='m-cell'+(k===tk?' today':'')+(cur.getDay()===0||cur.getDay()===6?' we':'');
    cell.innerHTML='<button class="m-plus" title="Добавить событие">＋</button>'+
      '<div class="m-dhead"><span class="m-dnum">'+cur.getDate()+'</span>'+
      '<span class="m-dow">'+DOWS[cur.getDay()]+'</span></div>'+
      '<div class="m-evts"></div>';
    const evts=cell.querySelector('.m-evts');
    const list=visibleEvents(k);
    if(!list.length){
      evts.innerHTML='<div class="m-empty">—</div>';
    }else{
      list.slice(0,SHOWN_EVENTS).forEach(e=>{
        const row=document.createElement('div');
        row.className='m-evt'+(e.time?'':' allday');
        row.innerHTML='<span class="dot" style="background:'+catColor(e.category_id)+'"></span>'+
          '<span class="m-etext">'+(e.time?'<span class="m-etime">'+fmtTime(e.time)+'</span>':'')+
          '<span class="m-etit">'+e.title+'</span></span>'+
          (e.visibility==='private'?lockSVG():'');
        evts.appendChild(row);
      });
      if(list.length>SHOWN_EVENTS){
        const more=document.createElement('div');
        more.className='m-more';
        more.textContent='+'+(list.length-SHOWN_EVENTS);
        evts.appendChild(more);
      }
    }
    cell.onclick=()=>openDay(k);
    cell.querySelector('.m-plus').onclick=ev=>{ev.stopPropagation();openForm(k,null);};
    box.appendChild(cell);
    cur.setDate(cur.getDate()+1);
  }
}

/* Отрисовка + высота по самой наполненной ячейке (максимум держится
   между экранами) + подбор числа строк. */
let fitting=false;
function renderMobile(){
  if(!state.curCal)return;
  if(!anchor){goTo(new Date());return;}
  drawCells();
  requestAnimationFrame(adjust);
}
function adjust(){
  if(fitting)return;
  const box=document.getElementById('mDays');
  const pad=18;                       // padding .m-days: 6px сверху + 12px снизу
  const avail=box.clientHeight-pad;
  if(avail<=0)return;
  const maxH=measureMaxHeight();
  if(!maxH)return;
  if(maxH>lastMaxH)lastMaxH=maxH;
  let guard=0;
  while(guard<3){
    guard++;
    // Сколько строк точно влезает — отрисовываем сразу столько
    const target=Math.max(1,Math.floor((avail+GAP)/(lastMaxH+GAP)));
    box.style.gridAutoRows=lastMaxH+'px';
    if(target===rows)return;
    fitting=true;
    rows=target;
    drawCells();
    const h2=measureMaxHeight();      // после перерисовки максимум мог вырасти
    if(h2>lastMaxH)lastMaxH=h2;
    fitting=false;
  }
  box.style.gridAutoRows=lastMaxH+'px';
}

/* ---------- Свайпы ---------- */
let tsX=0,tsY=0,tOn=false;
const dayBox=document.getElementById('mDays');
dayBox.addEventListener('touchstart',e=>{
  tOn=true;
  tsX=e.touches[0].clientX;tsY=e.touches[0].clientY;
},{passive:true});
dayBox.addEventListener('touchmove',e=>{
  if(tOn)e.preventDefault();
},{passive:false});
dayBox.addEventListener('touchend',e=>{
  if(!tOn)return;tOn=false;
  const dx=e.changedTouches[0].clientX-tsX;
  const dy=e.changedTouches[0].clientY-tsY;
  if(Math.abs(dy)<SWIPE_MIN)return;
  if(Math.abs(dx)>Math.abs(dy))return;
  shift(dy>0?1:-1);
});

/* ---------- Прочие обработчики ---------- */
document.getElementById('mPrevM').onclick=()=>shift(-1);
document.getElementById('mNextM').onclick=()=>shift(1);
document.getElementById('mTodayBtn').onclick=()=>goTo(new Date());
document.getElementById('mFunBtn').onclick=e=>{
  e.stopPropagation();
  document.getElementById('mFilterPop').classList.toggle('show');
};
document.getElementById('mFilterPop').onclick=e=>e.stopPropagation();
document.addEventListener('click',()=>{
  document.getElementById('mFilterPop').classList.remove('show');
});
document.getElementById('mPopClear').onclick=()=>{
  state.filters.clear();renderChips();updateFunDot();renderMobile();
};
let rsTimer=null;
window.addEventListener('resize',()=>{
  if(!anchor)return;
  clearTimeout(rsTimer);
  rsTimer=setTimeout(()=>goTo(anchorDate()),150);
});
/* Гамбургер: открываем то же меню, что и на десктопе */
const burger=document.getElementById('mBurger');
if(burger){
  burger.onclick=()=>{
    document.querySelector('.overlay').classList.add('show');
    document.querySelector('.drawer').classList.add('open');
  };
}

/* Хук: перерисовывать мобильный экран после каждого общего рендера */
state.afterRender=()=>{
  if(!anchor)goTo(new Date());
  else renderMobile();
};
