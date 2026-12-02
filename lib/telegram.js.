import {q} from '@/lib/db';
import {buildText} from '@/lib/tgtext';

async function post(text){
 const token=process.env.TELEGRAM_BOT_TOKEN;
 const chat=process.env.TELEGRAM_CHAT_ID;

 if(!token||!chat){
  return {ok:false,error:'Telegram не настроен'};
 }

 const ctl=new AbortController();
 const timer=setTimeout(()=>ctl.abort(),6000);

 try{
  const r=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
    chat_id:chat,
    text,
    disable_web_page_preview:true
   }),
   signal:ctl.signal
  });

  const j=await r.json().catch(()=>({}));

  if(!r.ok||!j.ok){
   return {ok:false,error:j.description||'Ошибка Telegram'};
  }

  return {ok:true};
 }catch(e){
  return {ok:false,error:'Нет соединения с Telegram'};
 }finally{
  clearTimeout(timer);
 }
}

export async function sendOnce(id){
 try{
  if(!process.env.TELEGRAM_BOT_TOKEN||!process.env.TELEGRAM_CHAT_ID){
   const error='Telegram не настроен';
   await q(
    'update orders set tg_error=$2 where id=$1 and not coalesce(tg_notified,false)',
    [id,error]
   );
   return {ok:false,error};
  }

  const row=(await q(
   'update orders set tg_notified=true where id=$1 and not coalesce(tg_notified,false) returning *',
   [id]
  ))[0];

  if(!row)return {ok:true,skipped:true};

  const res=await post(buildText(row));

  if(res.ok){
   await q('update orders set tg_error=null where id=$1',[id]);
  }else{
   await q(
    'update orders set tg_notified=false,tg_error=$2 where id=$1',
    [id,res.error]
   );
  }

  return res;
 }catch(e){
  console.error('Telegram error:',e?.message);
  return {ok:false,error:'Не удалось отправить уведомление'};
 }
}
