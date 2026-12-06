import { sb } from './config.js?v=8';
import { showMsg, closeModal } from './utils.js?v=8';

export function openGift(){
  showMsg('giftMsg','');
  document.getElementById('gCode').value='';
  document.getElementById('giftModal').classList.add('show');
}
export async function applyGift(){
  const code=document.getElementById('gCode').value.trim();
  if(!code){showMsg('giftMsg','err','Введите код');return;}
  const {data,error}=await sb.rpc('redeem_gift',{input_code:code});
  if(error){showMsg('giftMsg','err',error.message);return;}
  if(data){showMsg('giftMsg','err',data);}
  else{showMsg('giftMsg','ok','Подписка активирована!');}
}
export function openAdmin(){
  showMsg('adminMsg','');
  document.getElementById('adminModal').classList.add('show');
}
async function adminGrant(){
  const em=document.getElementById('aEmail').value.trim();
  if(!em){showMsg('adminMsg','err','Введите email');return;}
  const plan=document.getElementById('aPlan').value;
  const {data,error}=await sb.rpc('admin_grant_subscription',
    {target_email:em,target_plan:plan});
  if(error){showMsg('adminMsg','err',error.message);return;}
  if(data){showMsg('adminMsg','err',data);}
  else{showMsg('adminMsg','ok','Подписка подарена: '+em);}
}
async function adminRevoke(){
  const em=document.getElementById('aEmail2').value.trim();
  if(!em){showMsg('adminMsg','err','Введите email');return;}
  const {data,error}=await sb.rpc('admin_revoke_subscription',{target_email:em});
  if(error){showMsg('adminMsg','err',error.message);return;}
  if(data){showMsg('adminMsg','err',data);}
  else{showMsg('adminMsg','ok','Подписка отозвана: '+em);}
}
export function openHelp(){document.getElementById('help').classList.add('show');}
export function closeHelp(){document.getElementById('help').classList.remove('show');}

document.getElementById('btnGiftApply').addEventListener('click',applyGift);
document.getElementById('btnGiftClose').addEventListener('click',()=>closeModal('giftModal'));
document.getElementById('btnAdminGrant').addEventListener('click',adminGrant);
document.getElementById('btnAdminRevoke').addEventListener('click',adminRevoke);
document.getElementById('btnAdminClose').addEventListener('click',()=>closeModal('adminModal'));
document.getElementById('btnHelpBack').addEventListener('click',closeHelp);
