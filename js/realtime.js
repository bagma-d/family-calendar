// Подписка на изменения событий текущего календаря в реальном времени.
// Подписка пересоздаётся при каждом переключении календаря.
import { sb } from './config.js?v=8';
import { state } from './state.js?v=8';
import { render } from './calendar.js?v=8';
import { refreshDayIfOpen } from './events.js?v=9';

let channel=null;

export function subscribeEvents(){
  if(!state.curCal)return;
  if(channel){ sb.removeChannel(channel); channel=null; }
  channel=sb.channel('events-'+state.curCal)
    .on('postgres_changes',
      {event:'*',schema:'public',table:'events',filter:'calendar_id=eq.'+state.curCal},
      onEvent)
    .subscribe();
}
export function unsubscribeEvents(){
  if(channel){ sb.removeChannel(channel); channel=null; }
}

function onEvent(payload){
  // INSERT/UPDATE — новый ряд в payload.new; DELETE — старый в payload.old
  const row=(payload.new&&payload.new.id)?payload.new:payload.old;
  if(!row)return;
  if(payload.eventType==='DELETE'){
    removeFromCache(row.id);
  }else{
    applyToCache(row);
  }
  render();
  refreshDayIfOpen();
}
function applyToCache(row){
  removeFromCache(row.id);
  if(!state.monthCache[row.date])state.monthCache[row.date]=[];
  state.monthCache[row.date].push(row);
}
function removeFromCache(id){
  for(const d in state.monthCache){
    state.monthCache[d]=state.monthCache[d].filter(e=>e.id!==id);
  }
}
