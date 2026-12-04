export function key(y,m,d){return y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');}
export function isoWeek(dt){
  const t=new Date(Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate()));
  const dn=(t.getUTCDay()+6)%7;
  t.setUTCDate(t.getUTCDate()-dn+3);
  const f=new Date(Date.UTC(t.getUTCFullYear(),0,4));
  return 1+Math.round(((t-f)/86400000-3+((f.getUTCDay()+6)%7))/7);
}
export function todayKey(){const n=new Date();return key(n.getFullYear(),n.getMonth(),n.getDate());}
export function fmtTime(t){return t?t.slice(0,5):'';}
export function initials(m){
  if(m.name&&m.name.trim())return m.name.trim()[0].toUpperCase();
  return m.email?m.email[0].toUpperCase():'?';
}
export function displayName(m){return (m.name&&m.name.trim())?m.name:m.email;}
export function sortByTime(arr){
  return arr.slice().sort((a,b)=>{
    if(!a.time&&!b.time)return 0;
    if(!a.time)return -1;
    if(!b.time)return 1;
    return a.time<b.time?-1:a.time>b.time?1:0;
  });
}
export function isDuplicateCatError(error){
  return error && (error.code==='23505' ||
    (error.message&&error.message.indexOf('duplicate key')>-1));
}
export function showMsg(id,cls,text){
  const m=document.getElementById(id);
  m.className='msg '+cls;m.textContent=text;
}
export function closeModal(id){document.getElementById(id).classList.remove('show');}

export function lockSVG(){
  return '<svg class="lock" width="10" height="12" viewBox="0 0 10 12">'+
    '<rect x="1" y="5" width="8" height="6" rx="1.5" fill="#8a94ad"/>'+
    '<path d="M3 5V3.5A2 2 0 0 1 7 3.5V5" stroke="#8a94ad" stroke-width="1.3" fill="none"/></svg>';
}
export function pencilSVG(){
  return '<svg width="14" height="14" viewBox="0 0 16 16"><path d="M11.5 1.5l3 3L5.5 13.5l-4 1 1-4 9-9z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
}
export function trashSVG(){
  return '<svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 4h12M6 4V2h4v2M4 4l1 11h6l1-11M6.5 7v5M9.5 7v5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
