import { sb, MONTHS } from './config.js?v=8';
import { state } from './state.js?v=8';
import { key, sortByTime, showMsg } from './utils.js?v=8';
import { renderChips, updateFunDot } from './categories.js?v=8';

export function visibleEvents(k){
  const arr=state.monthCache[k]||[];
  return sortByTime(arr.filter(e=>{
    if(e.visibility==='private'&&e.author_id!==state.me)return false;
    if(state.filters.size&&!state.filters.has(e.category_id))return false;
    return true;
  }));
}
export function catColor(id){
  const c=state.CATS.find(c=>c.id===id);
  return c?c.color:'#8a94ad';
}

export async function loadCalendars(){
  const {data,error}=await sb.from('calendars').select('id,name,owner_id');
  if(error){showMsg('lMsg','err',error.message);return;}
  state.calendars=data||[];
  if(state.curCal&&!state.calendars.some(c=>c.id===state.curCal))
    state.curCal=state.calendars.length?state.calendars[0].id:null;
  if(!state.curCal)state.curCal=state.calendars.length?state.calendars[0].id:null;
  renderCalList();
}
export function renderCalList(){
  document.getElementById('calList').innerHTML=state.calendars.map(c=>
    '<button class="ditem'+(c.id===state.curCal?' calactive':'')+'" data-cal="'+c.id+'">'+c.name+'</button>').join('');
  document.querySelectorAll('#calList .ditem').forEach(b=>{
    b.onclick=()=>switchCal(b.dataset.cal);
  });
}
export function switchCal(id){
  state.curCal=id;
  loadAll();
}
export async function loadAll(){
  if(!state.curCal)return;
  await loadCategories();
  await loadMonth();
  renderChips();
  updateFunDot();
  const { render } = await import('./calendar.js');
  render();
  const rt = await import('./realtime.js');
  rt.subscribeEvents();
}
export async function loadCategories(){
  const {data,error}=await sb.from('categories')
    .select('id,name,color').eq('calendar_id',state.curCal).order('name');
  if(error){console.error(error.message);return;}
  state.CATS=data||[];
  state.filters=new Set();
  renderChips();updateFunDot();
}
export async function loadMonth(){
  state.monthCache={};
  const first=new Date(state.view.y,state.view.m,1);
  const wd=(first.getDay()+6)%7;
  const start=new Date(first); start.setDate(first.getDate()-wd);
  const end=new Date(start); end.setDate(start.getDate()+41);
  const d1=start.toISOString().slice(0,10);
  const d2=end.toISOString().slice(0,10);
  const {data,error}=await sb.from('events')
    .select('id,date,time,title,description,visibility,author_id,category_id')
    .eq('calendar_id',state.curCal).gte('date',d1).lte('date',d2);
  if(error){console.error(error.message);return;}
  (data||[]).forEach(e=>{
    if(!state.monthCache[e.date])state.monthCache[e.date]=[];
    state.monthCache[e.date].push(e);
  });
}
export async function createCalendar(){
  const name=prompt('Название нового календаря:');
  if(!name||!name.trim())return;
  await createCalendarInner(name.trim());
}
export async function createCalendarInner(name){
  const {data,error}=await sb.from('calendars')
    .insert({name:name,owner_id:state.me}).select().single();
  if(error){alert(error.message);return;}
  const mErr=await sb.from('calendar_members')
    .insert({calendar_id:data.id,user_id:state.me,role:'admin'});
  if(mErr.error)alert('Не удалось записать владельца участником: '+mErr.error.message);
  state.curCal=data.id;
  await loadCalendars();
}
// Загрузка событий за диапазон дат с обновлением кэша (без полной очистки)
export async function loadRange(k1,k2){
  const {data,error}=await sb.from('events')
    .select('id,date,time,title,description,visibility,author_id,category_id')
    .eq('calendar_id',state.curCal).gte('date',k1).lte('date',k2);
  if(error){console.error(error.message);return;}
  // Даты диапазона в кэше заменяются целиком — без дублей
  const byDate={};
  (data||[]).forEach(e=>{
    if(!byDate[e.date])byDate[e.date]=[];
    byDate[e.date].push(e);
  });
  const d1=new Date(+k1.slice(0,4),+k1.slice(5,7)-1,+k1.slice(8,10));
  const d2=new Date(+k2.slice(0,4),+k2.slice(5,7)-1,+k2.slice(8,10));
  for(let d=new Date(d1);d<=d2;d.setDate(d.getDate()+1)){
    const k=key(d.getFullYear(),d.getMonth(),d.getDate());
    state.monthCache[k]=byDate[k]||[];
  }
}