export const METHODS={call:'Телефонный звонок',whatsapp:'WhatsApp',telegram:'Telegram',max:'MAX'};
export const hasChoice=m=>m==='telegram'||m==='max';
// Возвращает {type,contact} или null, если данные неверны. Используется и в браузере, и на сервере.
export function checkContact(method,type,contact){
 if(!METHODS[method])return null;
 const c=String(contact||'').trim();
 if(!hasChoice(method))type='phone';
 if(type==='phone'){const d=c.replace(/\D/g,'');return /^\+?[\d\s()\-]+$/.test(c)&&d.length>=10&&d.length<=15?{type:'phone',contact:c}:null}
 if(type==='username'){const u=c.replace(/^@/,'');return /^[A-Za-z0-9_]{3,32}$/.test(u)?{type:'username',contact:'@'+u}:null}
 return null}
