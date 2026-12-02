'use client';
import {useEffect,useState} from 'react';
import {OCC} from '@/lib/occasions';
const R=n=>Number(n).toLocaleString('ru-RU')+' ₽';
const stTxt=s=>s<=0?'Нет в наличии':s<=3?`Осталось ${s} шт.`:`В наличии: ${s} шт.`;
function Img({p,i=0}){const u=p.images?.[i];return u?<img className="ph" src={u} alt={p.name}/>:<div className="ph ph0"><span>MAKO</span><small>{p.name}</small></div>}
function Gal({p}){const[i,setI]=useState(0);const im=p.images||[];return <div><Img p={p} i={i}/>{im.length>1&&<div style={{display:'flex',gap:6,padding:8}}>{im.map((u,k)=><img key={u} src={u} alt="" onClick={()=>setI(k)} style={{width:64,height:64,objectFit:'cover',borderRadius:10,cursor:'pointer',outline:k===i?'2px solid #c8902a':'none'}}/>)}</div>}</div>}
export default function Home(){
 const[d,setD]=useState({products:[],logo:null}),[cart,setCart]=useState({}),[open,setOpen]=useState(null),[bag,setBag]=useState(false),[f,setF]=useState({name:'',phone:''}),[msg,setMsg]=useState(''),[done,setDone]=useState(null),[busy,setBusy]=useState(false),[step,setStep]=useState(0),[cards,setCards]=useState({});
 const load=()=>fetch('/api/catalog').then(r=>r.json()).then(x=>{setD(x);return x}).catch(()=>{});
 useEffect(()=>{load();try{setCart(JSON.parse(localStorage.getItem('mako_cart')||'{}'))}catch{}},[]);
 useEffect(()=>{localStorage.setItem('mako_cart',JSON.stringify(cart))},[cart]);
 const P=d.products,items=Object.entries(cart).map(([id,q])=>({p:P.find(x=>x.id==id),q})).filter(i=>i.p&&i.q>0),count=items.reduce((a,i)=>a+i.q,0),total=items.reduce((a,i)=>a+i.q*i.p.price,0),units=items.flatMap(({p,q})=>Array.from({length:q},(_,k)=>({p,k:k+1})));
 const add=p=>{if(p.stock<=0)return;setCart(c=>({...c,[p.id]:Math.min((c[p.id]||0)+1,p.stock)}));setBag(true);setStep(0)};
 const chg=(p,dq)=>setCart(c=>{const n=Math.min(Math.max((c[p.id]||0)+dq,0),p.stock),o={...c};if(n)o[p.id]=n;else delete o[p.id];return o});
 const order=async()=>{setBusy(true);setMsg('');
  try{const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,items:items.map(i=>({id:i.p.id,qty:i.q})),cards:units.map(u=>({pid:u.p.id,k:u.k,...(cards[u.p.id+'-'+u.k]||{})}))})});const j=await r.json();
   if(r.ok){setDone(j);setCart({});setCards({});setBag(false);setStep(0);load()}
   else{setMsg(j.error||'Ошибка');const x=await load();if(x)setCart(c=>{const o={};for(const[id,q]of Object.entries(c)){const p=x.products.find(a=>a.id==id);if(p&&p.stock>0)o[id]=Math.min(q,p.stock)}return o});setStep(0)}}
  catch{setMsg('Нет соединения. Заказ не оформлен, корзина сохранена.')}setBusy(false)};
 const Card=({p})=><div className="card"><Img p={p}/><div className="b"><h3>{p.name}</h3><div className="d">{p.description}</div><div className="pr">{R(p.price)}</div><div className={'st'+(p.stock<=3?' l':'')}>{stTxt(p.stock)}</div><div className="row2"><button className="btn o" onClick={()=>setOpen(p)}>Подробнее</button><button className="btn" disabled={p.stock<=0} onClick={()=>add(p)}>В корзину</button></div></div></div>;
 return <>
 <header className="hd"><a href="#" className="lg">{d.logo?<img src={d.logo} alt="MAKO"/>:'MAKO'}</a><nav><a className="n" href="#catalog">Каталог</a><a className="n" href="#about">О бренде</a><a className="n" href="#contacts">Контакты</a><button className="bag" onClick={()=>setBag(true)}>Корзина<b>{count}</b></button></nav></header>
 <section className="hero"><h1>MAKO</h1><div className="tag">Сладкие моменты, собранные с любовью</div><p>Изысканные медово-ореховые наборы для особых случаев</p><br/><a href="#catalog" className="btn">Смотреть каталог</a></section>
 <section className="sec"><h2>Популярные наборы</h2><div className="grid">{P.slice(0,3).map(p=><Card key={p.id} p={p}/>)}</div></section>
 <section className="sec"><div className="adv">{[['🍯','Мёд акации','Нежный натуральный мёд в каждом десерте'],['🌰','Отборные орехи','Кешью, миндаль, фундук, грецкий и кедровый орех'],['🍓','Ягоды и фрукты','Сублимированная клубника и инжир'],['🎁','Готовый подарок','Красивая подарочная упаковка']].map(a=><div key={a[1]}><span>{a[0]}</span><h3>{a[1]}</h3><p>{a[2]}</p></div>)}</div></section>
 <section className="sec" id="catalog"><h2>Каталог</h2><div className="grid">{P.map(p=><Card key={p.id} p={p}/>)}</div>{!P.length&&<p style={{textAlign:'center'}}>Загрузка…</p>}</section>
 <section className="sec about" id="about"><h2>О бренде</h2><p>MAKO — бренд готовых подарочных наборов. Мы соединяем мёд акации с орехами, семечками и ягодами, чтобы каждый набор был вкусным, красивым и душевным подарком.</p></section>
 <footer id="contacts"><div className="lg" style={{fontSize:22}}>MAKO</div><p>Контакты: добавьте телефон и почту (адрес можно изменить в коде app/page.js)</p>© MAKO</footer>
 {open&&<div className="ov" onClick={()=>setOpen(null)}><div className="md" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setOpen(null)}>×</button><Gal p={open}/><div className="t"><h2 style={{textAlign:'left',margin:0}}>{open.name}</h2><div className="pr">{R(open.price)}</div><div className={'st'+(open.stock<=3?' l':'')}>{stTxt(open.stock)}</div><p style={{margin:0}}>{open.description}</p><b>Состав:</b><ul>{open.composition.split('\n').filter(Boolean).map((c,i)=><li key={i}>{c}</li>)}</ul>{open.weight&&<div className="st">{open.weight}</div>}<button className="btn" disabled={open.stock<=0} onClick={()=>{add(open);setOpen(null)}}>В корзину</button></div></div></div>}
 {bag&&<><div className="ov" style={{zIndex:45}} onClick={()=>setBag(false)}/><aside className="dr"><div style={{display:'flex',justifyContent:'space-between'}}><h2 style={{textAlign:'left',margin:0}}>Корзина</h2><button className="x" style={{position:'static'}} onClick={()=>setBag(false)}>×</button></div>
  {msg&&<div className="warn">{msg}</div>}
  {!items.length?<p>Корзина пуста</p>:<>
   {items.map(({p,q})=><div className="ci" key={p.id}><Img p={p}/><div className="m"><b>{p.name}</b><br/>{R(p.price)} × {q} = {R(p.price*q)}</div><div className="q"><button onClick={()=>chg(p,-1)}>−</button>{q}<button onClick={()=>chg(p,1)} disabled={q>=p.stock}>+</button><button onClick={()=>chg(p,-99)}>✕</button></div></div>)}
   <h3 style={{margin:'16px 0',fontSize:28}}>Итого: {R(total)}</h3>
   {step===0?<button className="btn" style={{width:'100%'}} onClick={()=>setStep(1)}>Оформить заказ</button>:<>
    <label>Имя<input value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label><label>Телефон<input type="tel" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="+7"/></label>
    {units.length>0&&<div><h3 className="ck-h">Открытки к вашим наборам</h3><p className="st" style={{margin:'0 0 6px'}}>К каждому набору — своя открытка. Заполнять необязательно.</p>{units.map((u,n)=>{const key=u.p.id+'-'+u.k,c=cards[key]||{},set=v=>setCards({...cards,[key]:{...c,...v}});return <div className="ck" key={key}><b>Открытка №{n+1}</b><span className="st"> · {u.p.name}</span><label>Для какого повода открытка?<select value={c.occasion||''} onChange={e=>set({occasion:e.target.value})}><option value="">Выберите повод</option>{OCC.map(o=><option key={o}>{o}</option>)}</select></label>{c.occasion==='Свой вариант'&&<label>Ваш повод<input maxLength={100} value={c.custom||''} onChange={e=>set({custom:e.target.value})}/></label>}<label>Напишите пожелание для открытки<textarea rows={3} maxLength={500} value={c.wish||''} onChange={e=>set({wish:e.target.value})}/></label></div>})}</div>}
    <div className="warn">Проверьте заказ: {items.map(i=>`${i.p.name} — ${i.q} шт. × ${R(i.p.price)}`).join('; ')}. Итого {R(total)}.</div>
    <button className="btn" style={{width:'100%'}} disabled={busy||!f.name.trim()||f.phone.replace(/\D/g,'').length<10} onClick={order}>{busy?'Отправка…':'Подтвердить заказ'}</button></>}</>}</aside></>}
 {done&&<div className="ov" style={{zIndex:60}}><div className="md" style={{display:'block',padding:30,textAlign:'center'}}><h2>Заказ оформлен!</h2><p>Спасибо за ваш заказ в MAKO! Мы вам перезвоним в ближайшее время для подтверждения заказа.</p><p className="st">Номер заказа: №{done.id}</p><button className="btn" onClick={()=>{setDone(null);window.scrollTo(0,0)}}>Вернуться на главную</button></div></div>}
 </>}
