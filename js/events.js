import { sb, MONTHS, DOW } from './config.js?v=8';
import { state } from './state.js?v=8';
import { showMsg, fmtTime, sortByTime, lockSVG, pencilSVG, trashSVG, closeModal } from './utils.js?v=8';
import { loadMonth, visibleEvents, catColor } from './data.js?v=8';
import { render } from './calendar.js?v=8';
import { openNewCat } from './categories.js?v=9';

export function openDay(k){
  state.dayKey=k;
  renderDay();
  document.getElementById('dayModal').classList.add('show');
}
export function renderDay(){
  const parts=state.dayKey.split('-');
  const dt=new Date(+parts[0],+parts[1]-1,+parts[2]);
  document.getElementById('dayNum').textContent=dt.getDate();
  document.getElementById('dayDate').innerHTML=
    MONTHS[dt.getMonth()]+' '+dt.getFullYear()+'<small>'+DOW[dt.getDay()]+'</small>';
  const list=visibleEvents(state.dayKey);
  const box=document.getElementById('dayList');
  box.innerHTML='';
  if(!list.length){
    box.innerHTML='<div class="day-empty">Событий нет — нажмите «＋» вверху</div>';
    return;
  }
list.forEach(e=>{
    const row=document.createElement('div');
    row.className='devt'+(e.time?'':' allday');
    // Кнопки видим, только если событие действительно можно менять:
    // своё — всегда; чужое — только владельцу календаря и только публичное.
    const cur=state.calendars.find(c=>c.id===state.curCal);
    const isOwner=cur&&cur.owner_id===state.me;
    const canManage=e.author_id===state.me||(isOwner&&e.visibility!=='private');
    row.innerHTML='<span class="dot" style="background:'+catColor(e.category_id)+'"></span>'+
      '<span class="dtext">'+(e.time?'<span class="dt">'+fmtTime(e.time)+'</span>':'')+'<span class="dtit">'+e.title+'</span></span>'+
      (e.visibility==='private'?lockSVG():'')+
      (canManage
        ?'<span class="dbtns">'+
          '<button class="ibtn" data-act="edit" title="Изменить">'+pencilSVG()+'</button>'+
          '<button class="ibtn dang" data-act="del" title="Удалить">'+trashSVG()+'</button>'+
        '</span>'
        :'');
    if(canManage){
      row.querySelector('[data-act="edit"]').onclick=()=>openForm(state.dayKey,e);
      row.querySelector('[data-act="del"]').onclick=()=>deleteEvent(e.id);
    }
    box.appendChild(row);
  });
}
export function refreshDayIfOpen(){
  if(document.getElementById('dayModal').classList.contains('show'))renderDay();
}
export function buildCatSelect(sel){
  sel.innerHTML=state.CATS.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('');
}
export function openForm(k,e){
  state.editKey=k;state.editId=e?e.id:null;
  const parts=k.split('-');
  const dt=new Date(+parts[0],+parts[1]-1,+parts[2]);
  document.getElementById('evDateLabel').textContent=dt.getDate()+' '+MONTHS[dt.getMonth()].toLowerCase()+' '+dt.getFullYear()+', '+DOW[dt.getDay()];
  buildCatSelect(document.getElementById('fCat'));
  document.getElementById('evTitle').textContent=e?'Изменить событие':'Новое событие';
  document.getElementById('fTitle').value=e?e.title:'';
  document.getElementById('fTime').value=e?fmtTime(e.time):'';
  document.getElementById('fCat').value=(e&&e.category_id)?e.category_id:(state.CATS[0]?state.CATS[0].id:'');
  document.getElementById('fPriv').checked=e?(e.visibility==='private'):false;
  document.getElementById('fDesc').value=e?(e.description||''):'';
  showMsg('evMsg','');
  document.getElementById('evModal').classList.add('show');
  document.getElementById('fTitle').focus();
}
export async function saveEvent(){
  const t=document.getElementById('fTitle').value.trim();
  if(!t){showMsg('evMsg','err','Введите название события');return;}
  const payload={
    calendar_id:state.curCal,
    date:state.editKey,
    time:document.getElementById('fTime').value||null,
    title:t,
    description:document.getElementById('fDesc').value.trim()||null,
    visibility:document.getElementById('fPriv').checked?'private':'public',
    category_id:document.getElementById('fCat').value||null,
    author_id:state.me
  };
  let error;
  if(state.editId){
    ({error}=await sb.from('events').update(payload).eq('id',state.editId));
  }else{
    ({error}=await sb.from('events').insert(payload));
  }
  if(error){showMsg('evMsg','err',error.message);return;}
  closeModal('evModal');
  await loadMonth();
  render();refreshDayIfOpen();
}
export async function deleteEvent(id){
  const {error}=await sb.from('events').delete().eq('id',id);
  if(error){console.error(error.message);return;}
  await loadMonth();
  render();refreshDayIfOpen();
}

document.getElementById('btnDayPlus').addEventListener('click',()=>openForm(state.dayKey,null));
document.getElementById('btnEvSave').addEventListener('click',saveEvent);
document.getElementById('btnEvCancel').addEventListener('click',()=>closeModal('evModal'));
document.getElementById('btnNewCatFromForm').addEventListener('click',openNewCat);