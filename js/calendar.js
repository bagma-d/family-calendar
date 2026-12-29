import { MONTHS } from './config.js?v=8';
import { state } from './state.js?v=8';
import { isoWeek, todayKey, fmtTime, lockSVG } from './utils.js?v=8';
import { visibleEvents, catColor } from './data.js?v=8';
import { openDay, openForm } from './events.js?v=9';

export function render(){
  const tk=todayKey();
  document.getElementById('monthTitle').textContent=MONTHS[state.view.m]+' '+state.view.y;
  const grid=document.getElementById('grid');
  grid.innerHTML='';
  const first=new Date(state.view.y,state.view.m,1);
  const wd=(first.getDay()+6)%7;
  const start=new Date(first); start.setDate(first.getDate()-wd);
  for(let r=0;r<6;r++){
    const wkcell=document.createElement('div');
    wkcell.className='wk';
    wkcell.textContent=isoWeek(new Date(start.getFullYear(),start.getMonth(),start.getDate()+r*7));
    grid.appendChild(wkcell);
    for(let c=0;c<7;c++){
      const dt=new Date(start.getFullYear(),start.getMonth(),start.getDate()+r*7+c);
      const k=key2(dt);
      const cell=document.createElement('div');
      cell.className='cell'+(dt.getMonth()!==state.view.m?' dim':'')+(k===tk?' today':'')+(c>=5?' we':'');
      cell.innerHTML='<div class="dnum">'+dt.getDate()+'</div>'+
        '<button class="plus-btn" title="Добавить событие">+</button>'+
        '<div class="evts"></div>';
      const evts=cell.querySelector('.evts');
      const list=visibleEvents(k);
      const shown=list.length>2?list.slice(0,1):list;
      shown.forEach(e=>{
        const d=document.createElement('div');
        d.className='evt'+(e.time?'':' allday');
        d.innerHTML='<span class="dot" style="background:'+catColor(e.category_id)+'"></span>'+
          '<span class="etext">'+(e.time?fmtTime(e.time)+' ':'')+e.title+'</span>'+
          (e.visibility==='private'?lockSVG():'');
        evts.appendChild(d);
      });
      if(list.length>2){
        const more=document.createElement('div');
        more.className='more';
        more.textContent='+'+(list.length-1);
        cell.appendChild(more);
      }
      cell.onclick=()=>openDay(k);
      cell.querySelector('.plus-btn').onclick=ev=>{ev.stopPropagation();openForm(k,null);};
      grid.appendChild(cell);
    }
  }
    if(state.afterRender)state.afterRender();
}
function key2(dt){return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');}
