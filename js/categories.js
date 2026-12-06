import { sb } from './config.js?v=8';
import { state } from './state.js?v=8';
import { showMsg, isDuplicateCatError, closeModal } from './utils.js?v=8';
import { render } from './calendar.js?v=8';

/* ---------- Чипы категорий (общие для десктопа и мобильной версии) ---------- */
function chipHtml(c){
  return '<button class="chip'+(state.filters.has(c.id)?' active':'')+
    '" style="--chipc:'+c.color+';--chipbg:'+c.color+'1a" data-cat="'+c.id+
    '" title="'+c.name.replace(/"/g,'&quot;')+'">'+
    '<span class="dot" style="background:'+c.color+'"></span>'+c.name+'</button>';
}
export function renderChips(){
  const chips=state.CATS.map(chipHtml).join('');
  const plus='<button class="chip-plus" title="Добавить категорию">＋</button>';
  const pop=document.getElementById('popChips');
  if(pop){pop.innerHTML=chips+plus;bindChips(pop,togglePopCatAdd);}
  const m=document.getElementById('mChips');
  if(m){m.innerHTML=chips+plus;bindChips(m,toggleMPopCatAdd);}
}
function bindChips(root,plusAction){
  root.querySelectorAll('.chip').forEach(ch=>{
    ch.onclick=()=>{
      const id=ch.dataset.cat;
      if(state.filters.has(id))state.filters.delete(id);else state.filters.add(id);
      renderChips();updateFunDot();render();
    };
  });
  const p=root.querySelector('.chip-plus');
  if(p)p.onclick=plusAction;
}
export function updateFunDot(){
  const f=state.filters.size>0;
  document.getElementById('funBtn')?.classList.toggle('filtered',f);
  document.getElementById('mFunBtn')?.classList.toggle('filtered',f);
}

/* ---------- Воронка: поповер ---------- */
export function closeFilterPop(){
  document.getElementById('filterPop').classList.remove('show');
}
function toggleFilterPop(){
  closeFilterPop();
  document.getElementById('filterPop').classList.add('show');
  document.getElementById('popCatAdd').classList.remove('show');
  showMsg('popMsg','');
}
document.getElementById('filterPop').addEventListener('click',e=>e.stopPropagation());
document.addEventListener('click',closeFilterPop);

/* ---------- Добавление категории ---------- */
function toggleForm(formId,nameId){
  const r=document.getElementById(formId);
  r.classList.toggle('show');
  if(r.classList.contains('show')){
    document.getElementById(nameId).value='';
    document.getElementById(nameId).focus();
  }
}
function togglePopCatAdd(){toggleForm('popCatAdd','pcName');}
function toggleMPopCatAdd(){toggleForm('mPopCatAdd','mpcName');}

export async function saveCat(which){
  const m=which==='mPop';
  const n=document.getElementById(m?'mpcName':'pcName').value.trim();
  const msg=m?'mPopMsg':'popMsg';
  if(!n){showMsg(msg,'err','Введите название категории');return;}
  const {data,error}=await sb.from('categories')
    .insert({calendar_id:state.curCal,name:n,
      color:document.getElementById(m?'mpcColor':'pcColor').value})
    .select().single();
  if(error){
    showMsg(msg,'err',isDuplicateCatError(error)
      ?'Такая категория уже есть в этом календаре':error.message);
    return;
  }
  state.CATS.push(data);
  renderChips();
  document.getElementById(m?'mPopCatAdd':'popCatAdd').classList.remove('show');
  showMsg(msg,'ok','Категория добавлена');
}

/* ---------- Редактор категорий ---------- */
export function openCatEditor(){
  closeFilterPop();
  document.getElementById('mFilterPop')?.classList.remove('show');
  const list=document.getElementById('catEditList');
  list.innerHTML=state.CATS.map(c=>
    '<div class="cat-edit-row" data-id="'+c.id+'">'+
    '<input type="color" class="ce-color" value="'+c.color+'">'+
    '<input type="text" class="ce-name" value="'+c.name.replace(/"/g,'&quot;')+'">'+
    '<button class="ce-del" title="Удалить категорию">🗑</button></div>').join('');
  list.querySelectorAll('.ce-del').forEach(b=>{
    b.onclick=()=>delCat(b.closest('.cat-edit-row').dataset.id);
  });
  showMsg('catEditMsg','');
  document.getElementById('catEditModal').classList.add('show');
}
async function delCat(id){
  if(!confirm('Удалить категорию?'))return;
  const {error}=await sb.from('categories').delete().eq('id',id);
  if(error){showMsg('catEditMsg','err',error.message);return;}
  state.CATS=state.CATS.filter(c=>String(c.id)!==id);
  state.filters.delete(id);
  renderChips();updateFunDot();render();
  openCatEditor();
}
export async function saveCatEdits(){
  for(const r of document.querySelectorAll('#catEditList .cat-edit-row')){
    const id=r.dataset.id;
    const name=r.querySelector('.ce-name').value.trim();
    const color=r.querySelector('.ce-color').value;
    const c=state.CATS.find(x=>String(x.id)===id);
    if(!c||!name||(c.name===name&&c.color===color))continue;
    const {error}=await sb.from('categories').update({name:name,color:color}).eq('id',id);
    if(error){
      showMsg('catEditMsg','err',isDuplicateCatError(error)
        ?'Такая категория уже есть в этом календаре':error.message);
      return;
    }
    c.name=name;c.color=color;
  }
  const sel=document.getElementById('fCat');
  if(sel){
    const cur=sel.value;
    sel.innerHTML=state.CATS.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('');
    if([...sel.options].some(o=>o.value===cur))sel.value=cur;
  }
  renderChips();updateFunDot();render();
  closeModal('catEditModal');
}

/* ---------- Новая категория из формы события (без изменений) ---------- */
export function openNewCat(){
  document.getElementById('ncName').value='';
  showMsg('ncMsg','');
  document.getElementById('ncModal').classList.add('show');
  document.getElementById('ncName').focus();
}
export async function saveNewCatFromForm(){
  const n=document.getElementById('ncName').value.trim();
  if(!n){showMsg('ncMsg','err','Введите название категории');return;}
  const {data,error}=await sb.from('categories')
    .insert({calendar_id:state.curCal,name:n,color:document.getElementById('ncColor').value})
    .select().single();
  if(error){
    showMsg('ncMsg','err',isDuplicateCatError(error)
      ?'Такая категория уже есть в этом календаре':error.message);
    return;
  }
  state.CATS.push(data);
  const sel=document.getElementById('fCat');
  sel.innerHTML=state.CATS.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('');
  sel.value=data.id;
  renderChips();
  closeModal('ncModal');
}

/* ---------- Привязки (единственные, без дублей) ---------- */
function on(id,fn){const el=document.getElementById(id);if(el)el.addEventListener('click',fn);}

on('funBtn',e=>{e.stopPropagation();toggleFilterPop();});
on('popClear',()=>{state.filters.clear();renderChips();updateFunDot();render();});
on('btnPopAdd',()=>saveCat('pop'));
on('btnPopCancel',togglePopCatAdd);
on('btnMPopAdd',()=>saveCat('mPop'));
on('btnMPopCancel',toggleMPopCatAdd);
on('popEdit',openCatEditor);
on('mPopEdit',openCatEditor);
on('btnCatEditDone',saveCatEdits);