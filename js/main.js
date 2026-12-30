import { sb } from './config.js?v=8';
import { state } from './state.js?v=8';
import { closeModal } from './utils.js?v=8';
import { loadMonth } from './data.js?v=8';
import { render } from './calendar.js?v=8';
import { closeFilterPop, saveNewCatFromForm } from './categories.js?v=9';
import { closeMenu, openMenu } from './menu.js?v=10';
import { createCalendar } from './data.js?v=8';
import { openMembers } from './members.js?v=8';
import { openGift, openAdmin, openHelp, closeHelp } from './panels.js?v=8';
import { doLogin, doRegister, doLogout } from './auth.js?v=8';
import './mobile.js?v=11';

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

// Новая категория из формы события
document.getElementById('btnNcAdd').onclick=saveNewCatFromForm;
document.getElementById('btnNcCancel').onclick=()=>closeModal('ncModal');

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
const OWNER_EMAIL='bagmadmitry@yandex.ru'; // ← впиши почту владельца сервиса

const loader=document.getElementById('loader');
const showLogin=()=>{document.getElementById('login').style.display='flex';};
const hideLoader=()=>loader.remove();
const updateAdminBtn=ok=>{
  document.getElementById('btnAdmin')?.classList.toggle('hidden',!ok);
  document.getElementById('mBtnAdmin')?.classList.toggle('hidden',!ok);
};

sb.auth.getSession().then(({data})=>{
  updateAdminBtn(!!data.session&&data.session.user.email===OWNER_EMAIL);
  if(data.session){
    import('./auth.js?v=8')
      .then(m=>Promise.resolve(m.enterApp()))
      .catch(showLogin)
      .finally(hideLoader);
  }else{
    showLogin();
    hideLoader();
  }
})
.catch(()=>{showLogin();hideLoader();});

sb.auth.onAuthStateChange((event,session)=>{
  updateAdminBtn(!!session&&session.user.email===OWNER_EMAIL);
  if(event==='SIGNED_OUT')showLogin();
});