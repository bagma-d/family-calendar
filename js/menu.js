import { state } from './state.js';
import { renderCalList } from './data.js';

export function openMenu(){
  document.getElementById('drawer').classList.add('open');
  document.getElementById('menuOverlay').classList.add('show');
  renderCalList();
}
export function closeMenu(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('menuOverlay').classList.remove('show');
}
