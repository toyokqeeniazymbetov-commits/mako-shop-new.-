import {METHODS} from './contact.js';

const R=n=>Number(n).toLocaleString('ru-RU')+' ₽';

export function buildText(o){
 const items=o.items||[];
 const cards=o.cards||[];
 const n=items.reduce((a,i)=>a+i.qty,0);

 const contact=o.contact_method
  ?`${METHODS[o.contact_method]||o.contact_method} (${o.contact_type==='username'?'username':'телефон'}): ${o.contact}`
  :`Телефон: ${o.phone||'—'}`;

 const L=[
  `🛒 Новый заказ №${o.id}`,
  '',
  `Клиент: ${o.name}`,
  `Связь: ${contact}`,
  '',
  'Товары:',
  ...items.map(i=>`• ${i.name} — ${i.qty} шт. × ${R(i.price)} = ${R(i.price*i.qty)}`),
  '',
  `Наборов: ${n}`,
  `Итого: ${R(o.total)}`,
  '',
  'Открытки:'
 ];

 if(!cards.some(c=>c.occasion||c.wish)){
  L.push('без пожеланий');
 }else{
  for(const c of cards){
   const oc=c.occasion==='Свой вариант'
    ?`Свой вариант: ${c.custom||'—'}`
    :(c.occasion||'повод не выбран');

   L.push(
    `№${c.number} (${c.product_name})`,
    `  Повод: ${oc}`,
    `  Пожелание: ${c.wish||'—'}`
   );
  }
 }

 const t=L.join('\n');
 return t.length>4000?t.slice(0,3990)+'\n…':t;
}
