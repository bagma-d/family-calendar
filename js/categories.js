import { sb } from './config.js';
import { state } from './state.js';
import { showMsg, isDuplicateCatError, closeModal } from './utils.js';
import { render } from './calendar.js';

export function renderChips(){
  let html=state.CATS.map(c=>'<button class="chip'+(state.filters.has(c.id)?' active':'')+'" style="--chipc:'+c.color+';--chipbg:'+c.color+'1a" data-cat="'+c.id+'" title="'+c.name+'">'+
    '<span class="dot" style="background:'+c.color+'"></span>'+c.name+'</button>').join('');
  html+='<button class="chip-plus" id="popPlus" title="Добавить категорию">＋</button>';
  document.getElementById('popChips').innerHTML=html;
  document.querySelectorAll('#popChips .chip').forEach(ch=>{
    ch.onclick=()=>{
      const id=ch.dataset.cat;
      if(state.filters.has(id))state.filters.delete(id);else state.filters.add(id);
      renderChips();updateFunDot();render();
    };
  });
  document.getElementById('popPlus').onclick=togglePopCatAdd;
}
export function updateFunDot(){
  document.getElementById('funBtn').classList.toggle('filtered',state.filters.size>0);
}
export function closeFilterPop(){
  document.getElementById('filterPop').classList.remove('show');
}
function toggleFilterPop(){
  closeFilterPop();
  document.getElementById('filterPop').classList.add('show');
  document.getElementById('popCatAdd').classList.remove('show');
  showMsg('popMsg','');
}
document.getElementById('funBtn').addEventListener('click',e=>{e.stopPropagation();toggleFilterPop();});
document.getElementById('filterPop').addEventListener('click',e=>e.stopPropagation());
document.addEventListener('click',closeFilterPop);
document.getElementById('popClear').addEventListener('click',()=>{
  state.filters.clear();renderChips();updateFunDot();render();
});
document.getElementById('btnPopAdd').addEventListener('click',savePopCat);
document.getElementById('btnPopCancel').addEventListener('click',togglePopCatAdd);

function togglePopCatAdd(){
  const r=document.getElementById('popCatAdd');
  r.classList.toggle('show');
  if(r.classList.contains('show')){
    document.getElementById('pcName').value='';
    document.getElementById('pcName').focus();
  }
}
export async function savePopCat(){
  const n=document.getElementById('pcName').value.trim();
  if(!n){showMsg('popMsg','err','Введите название категории');return;}
  const {data,error}=await sb.from('categories')
    .insert({calendar_id:state.curCal,name:n,color:document.getElementById('pcColor').value})
    .select().single();
  if(error){
    showMsg('popMsg','err',isDuplicateCatError(error)
      ?'Такая категория уже есть в этом календаре':error.message);
    return;
  }
  state.CATS.push(data);
  renderChips();
  document.getElementById('popCatAdd').classList.remove('show');
  showMsg('popMsg','ok','Категория добавлена');
}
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
document.getElementById('btnNewCatFromForm').addEventListener('click',openNewCat);
document.getElementById('btnNcAdd').addEventListener('click',saveNewCatFromForm);
document.getElementById('btnNcCancel').addEventListener('click',()=>closeModal('ncModal'));
