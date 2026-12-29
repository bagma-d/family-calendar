import { state } from './state.js?v=8';
import { renderCalList } from './data.js?v=8';

export function openMenu(){
  const cc=state.calendars.find(c=>c.id===state.curCal);
  document.getElementById('btnAdmin').classList.toggle('hidden',!(cc&&cc.owner_id===state.me));
  document.getElementById('drawer').classList.add('open');
  document.getElementById('menuOverlay').classList.add('show');
  renderCalList();
}
export function closeMenu(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('menuOverlay').classList.remove('show');
}
