import { sb } from './config.js?v=8';
import { state } from './state.js?v=8';
import { showMsg } from './utils.js?v=8';
import { loadCalendars, loadAll, createCalendarInner } from './data.js?v=8';

export async function doLogin(){
  showMsg('lMsg','','');
  const email=document.getElementById('lEmail').value.trim();
  const pass=document.getElementById('lPass').value;
  if(!email||!pass){showMsg('lMsg','err','Введите email и пароль');return;}
  const {error}=await sb.auth.signInWithPassword({email,password:pass});
  if(error){showMsg('lMsg','err','Ошибка входа: '+error.message);return;}
  await enterApp();
}
export async function doRegister(){
  showMsg('lMsg','','');
  const email=document.getElementById('lEmail').value.trim();
  const pass=document.getElementById('lPass').value;
  if(!email||!pass){showMsg('lMsg','err','Введите email и пароль');return;}
  const {data,error}=await sb.auth.signUp({email,password:pass});
  if(error){showMsg('lMsg','err','Ошибка регистрации: '+error.message);return;}
  if(data.session){await enterApp();}
  else{showMsg('lMsg','ok','Готово. Подтвердите email по письму и войдите.');}
}
export async function doLogout(){
  await sb.auth.signOut();
  location.reload();
}
export async function enterApp(){
  const {data}=await sb.auth.getUser();
  if(!data.user)return;
  state.me=data.user.id;
  state.meEmail=data.user.email;
  const du=document.getElementById('drawerUser');
  if(du)du.querySelector('b').textContent=data.user.email;
  document.getElementById('login').style.display='none';
  const n=new Date();
  state.view={y:n.getFullYear(),m:n.getMonth()};
  await loadCalendars();
  if(!state.curCal){
    const name=prompt('Создайте свой первый календарь. Название:');
    if(name&&name.trim())await createCalendarInner(name.trim());
  }
  await loadAll();
}
