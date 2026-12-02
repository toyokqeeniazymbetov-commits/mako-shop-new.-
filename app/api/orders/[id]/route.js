import {tx} from '@/lib/db';
import {isAdmin,deny} from '@/lib/auth';
const ST=['new','accepted','processing','done','cancelled'];
async function giveBack(c,o){if(o.stock_returned)return;for(const i of o.items)await c.query('update products set stock=stock+$2 where id=$1',[i.id,i.qty]);await c.query('update orders set stock_returned=true where id=$1',[o.id])}
export async function PATCH(req,{params}){if(!isAdmin())return deny();const {status}=await req.json();
 if(!ST.includes(status))return Response.json({error:'Неверный статус'},{status:400});
 const r=await tx(async c=>{const o=(await c.query('select * from orders where id=$1 for update',[params.id])).rows[0];
  if(!o)return null;if(o.status===status)return o;if(o.status==='cancelled')throw {user:'Отменённый заказ изменить нельзя'};
  if(status==='cancelled')await giveBack(c,o);
  const h=[...o.history,{status,at:new Date().toISOString()}];
  return (await c.query('update orders set status=$2,history=$3 where id=$1 returning *',[o.id,status,JSON.stringify(h)])).rows[0]}).catch(e=>e.user?{err:e.user}:Promise.reject(e));
 if(!r)return Response.json({error:'Не найден'},{status:404});if(r.err)return Response.json({error:r.err},{status:409});return Response.json(r)}
export async function DELETE(req,{params}){if(!isAdmin())return deny();
 await tx(async c=>{const o=(await c.query('select * from orders where id=$1 for update',[params.id])).rows[0];if(!o)return;if(o.status!=='done')await giveBack(c,o);await c.query('delete from orders where id=$1',[o.id])});
 return Response.json({ok:true})}
