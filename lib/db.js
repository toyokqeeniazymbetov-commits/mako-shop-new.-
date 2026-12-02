import pg from 'pg';
import {SEED} from './seed';
const g=globalThis;
export const pool=g._mako||(g._mako=new pg.Pool({connectionString:process.env.DATABASE_URL,max:3,ssl:{rejectUnauthorized:false}}));
let ready;
export function init(){return ready||(ready=(async()=>{
 await pool.query(`create table if not exists products(id serial primary key,name text not null,price int not null,stock int not null default 0,weight text default '',description text default '',composition text default '',image text,active boolean default true,sort serial);
 alter table products add column if not exists images jsonb default '[]';
 create table if not exists settings(key text primary key,value text);
 create sequence if not exists order_seq start 1001;
 create table if not exists orders(id int primary key default nextval('order_seq'),name text,phone text,total int,status text default 'new',stock_returned boolean default false,items jsonb,history jsonb default '[]',created_at timestamptz default now());`);
 await pool.query("update products set images=jsonb_build_array(image) where image is not null and images='[]'::jsonb");
 await pool.query("alter table orders add column if not exists cards jsonb default '[]'");
 await pool.query('alter table orders add column if not exists contact_method text, add column if not exists contact_type text, add column if not exists contact text');
 await pool.query('alter table orders add column if not exists tg_notified boolean default false, add column if not exists tg_error text');
 const c=await pool.query('select count(*)::int n from products');
 if(!c.rows[0].n)for(const p of SEED)await pool.query('insert into products(name,price,stock,weight,description,composition) values($1,$2,$3,$4,$5,$6)',[p.name,p.price,p.stock,p.weight,p.description,p.composition]);
})().catch(e=>{ready=null;throw e}))}
export async function q(sql,p){await init();return (await pool.query(sql,p)).rows}
export async function tx(fn){await init();const c=await pool.connect();try{await c.query('begin');const r=await fn(c);await c.query('commit');return r}catch(e){await c.query('rollback');throw e}finally{c.release()}}
