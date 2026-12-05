import { sb } from './config.js';
import { state } from './state.js';
import { closeModal } from './utils.js';
import { loadMonth } from './data.js';
import { render } from './calendar.js';
import { closeFilterPop } from './categories.js';
import { closeMenu, openMenu } from './menu.js';
import { createCalendar } from './data.js';
import { openMembers } from './members.js';
import { openGift, openAdmin, openHelp, closeHelp } from './panels.js';
import { doLogin, doRegister, doLogout } from './auth.js';
import './mobile.js';

// Шапка
document.getElementById('prevM').onclick=async()=>{
  state.view.m--;if(state.view.m<0){state.view.m=11;state.view.y--;}
  await loadMonth();render();
};
document.getElementById('nextM').onclick=async()=>{
  state.view.m++;if(state.view.m>11){state.view.m=0;state.view.y++;}
  await loadMonth();render();
};
document.getElementById('todayBtn').onclick=async()=>{
  const n=new Date();
  state.view={y:n.getFullYear(),m:n.getMonth()};
  await loadMonth();render();
};

// Меню и его пункты
document.getElementById('burger').onclick=openMenu;
document.getElementById('menuOverlay').onclick=closeMenu;
document.getElementById('btnCloseMenu').onclick=closeMenu;
document.getElementById('btnNewCal').onclick=()=>{closeMenu();createCalendar();};
document.getElementById('btnMembers').onclick=()=>{closeMenu();openMembers();};
document.getElementById('btnGift').onclick=()=>{closeMenu();openGift();};
document.getElementById('btnAdmin').onclick=()=>{closeMenu();openAdmin();};
document.getElementById('btnHelp').onclick=()=>{closeMenu();openHelp();};
document.getElementById('btnLogout').onclick=doLogout;

// Вход
document.getElementById('loginBtn').onclick=doLogin;
document.getElementById('regBtn').onclick=doRegister;
document.getElementById('lPass').addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});

// Закрытие модалок: клик по фону и Escape
document.querySelectorAll('.modal').forEach(m=>{
  m.addEventListener('mousedown',e=>{if(e.target===m)m.classList.remove('show');});
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));
    closeFilterPop();
    closeHelp();
  }
});

// Старт
sb.auth.getSession().then(({data})=>{
  if(data.session)import('./auth.js').then(m=>m.enterApp());
});
sb.auth.onAuthStateChange(event=>{
  if(event==='SIGNED_OUT'){
    document.getElementById('login').style.display='flex';
  }
});
