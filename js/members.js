import { sb } from './config.js?v=8';
import { state } from './state.js?v=8';
import { showMsg, initials, displayName, trashSVG, closeModal } from './utils.js?v=8';

export async function openMembers(){
  if(!state.curCal){alert('Сначала выберите или создайте календарь');return;}
  const cc=state.calendars.find(c=>c.id===state.curCal);
  document.getElementById('memCalName').textContent=cc?cc.name:'';
  showMsg('memMsg','');
  document.getElementById('memEmail').value='';
  await loadMembers();
  document.getElementById('memModal').classList.add('show');
}
async function loadMembers(){
  const {data,error}=await sb.rpc('list_calendar_members',{cal_id:state.curCal});
  if(error){showMsg('memMsg','err',error.message);return;}
  state.members=data||[];
  const mine=state.members.find(m=>m.user_id===state.me);
  state.isCalAdmin=!!mine&&mine.role==='admin';
  document.getElementById('memAddRow').classList.toggle('hidden',!state.isCalAdmin);
  const box=document.getElementById('memList');
  if(!state.members.length){
    box.innerHTML='<div class="day-empty">Участников нет</div>';
    return;
  }
  box.innerHTML='';
  state.members.forEach(m=>{
    const row=document.createElement('div');
    row.className='memrow';
    row.innerHTML='<span class="mava">'+initials(m)+'</span>'+
      '<span class="mwho"><b>'+displayName(m)+'</b><span>'+(m.email||'')+'</span></span>'+
      '<span class="rolechip'+(m.role==='admin'?' admin':'')+'">'+(m.role==='admin'?'владелец':'участник')+'</span>'+
      (state.isCalAdmin&&m.user_id!==state.me?'<button class="ibtn dang" title="Удалить">'+trashSVG()+'</button>':'');
    if(state.isCalAdmin&&m.user_id!==state.me){
      row.querySelector('.ibtn').onclick=()=>removeMember(m.user_id);
    }
    box.appendChild(row);
  });
}
async function addMember(){
  const em=document.getElementById('memEmail').value.trim();
  if(!em){showMsg('memMsg','err','Введите email участника');return;}
  const {data,error}=await sb.rpc('add_calendar_member',
    {cal_id:state.curCal,member_email:em});
  if(error){showMsg('memMsg','err',error.message);return;}
  if(data){showMsg('memMsg','err',data);return;}
  document.getElementById('memEmail').value='';
  await loadMembers();
  showMsg('memMsg','ok','Участник добавлен');
}
async function removeMember(uid){
  const {data,error}=await sb.rpc('remove_calendar_member',
    {cal_id:state.curCal,member_id:uid});
  if(error){showMsg('memMsg','err',error.message);return;}
  if(data){showMsg('memMsg','err',data);return;}
  await loadMembers();
}
document.getElementById('btnMemAdd').addEventListener('click',addMember);
document.getElementById('btnMemClose').addEventListener('click',()=>closeModal('memModal'));
