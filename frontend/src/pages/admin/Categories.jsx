import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Plus, Tag } from 'lucide-react';
import { mockCategories } from '../../services/admin.service';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminModal from '../../components/admin/AdminModal';
import AdminTable from '../../components/admin/AdminTable';
import { AdminFooter, PageHeader } from './Dashboard';
import ReportsSection from './ReportsSection';

const KEY='echo-admin-categories';
function readCategories(){try{return JSON.parse(localStorage.getItem(KEY))||mockCategories}catch{return mockCategories}}
export default function Categories() {
  const [items,setItems]=useState(readCategories);
  const [name,setName]=useState('');
  const [slug,setSlug]=useState('');
  const [editing,setEditing]=useState(null);
  const [ordering,setOrdering]=useState(false);
  const [error,setError]=useState('');
  const rows=useMemo(()=>items,[items]);
  const save=next=>{setItems(next);localStorage.setItem(KEY,JSON.stringify(next))};
  const columns=[
    {key:'name',label:'CATEGORY',render:row=><span className="flex items-center gap-2 font-bold"><Tag className="size-4 text-nile-blue"/>{row.name}</span>},
    {key:'slug',label:'SLUG'},{key:'experiences',label:'EXPERIENCES'},
    {key:'actions',label:'ACTIONS',render:row=><span className="flex gap-5 text-[11px] font-bold"><button className="text-nile-blue" onClick={()=>{setEditing(row.slug);setName(row.name);setSlug(row.slug);setError('')}}>Edit</button><button className="text-danger" onClick={()=>save(items.filter(item=>item.slug!==row.slug))}>Delete</button></span>},
  ];
  const submit=event=>{event.preventDefault();const cleanName=name.trim(),cleanSlug=slug.trim().toLowerCase().replace(/\s+/g,'-');if(!cleanName||!cleanSlug)return;const duplicate=items.some(x=>(x.name.toLowerCase()===cleanName.toLowerCase()||x.slug===cleanSlug)&&x.slug!==editing);if(duplicate){setError('A category with this name or slug already exists.');return}const next=editing?items.map(x=>x.slug===editing?{...x,name:cleanName,slug:cleanSlug}:x):[...items,{name:cleanName,slug:cleanSlug,experiences:0}];save(next);setName('');setSlug('');setEditing(null);setError('')};
  const move=(index,direction)=>{const target=index+direction;if(target<0||target>=items.length)return;const next=[...items];[next[index],next[target]]=[next[target],next[index]];save(next)};
  return <main className="space-y-6 p-5 md:p-8"><PageHeader eyebrow="GOVERNANCE / TAXONOMY & TRUST" title="Categories & system reports" description="Keep discovery organized and the community safe. Both workspaces are available below."/>
    <section className="space-y-4"><div className="flex items-end justify-between"><div><h2 className="text-lg font-bold">Tourism categories</h2><p className="text-xs text-muted">{items.length} categories · {items.reduce((total,item)=>total+Number(item.experiences||0),0)} experiences assigned</p></div><AdminButton onClick={()=>setOrdering(true)}><GripVertical className="size-4"/>Manage category order</AdminButton></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]"><AdminTable columns={columns} rows={rows} label={`Showing all ${rows.length} categories`}/>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-[22px] dark:border-white/10 dark:bg-[#0f3a48]"><h3 className="text-lg font-bold">{editing?'Edit category':'Add a category'}</h3><label className="block text-xs font-bold">Category name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 h-[52px] w-full rounded-xl bg-cream px-4 font-sans text-base font-normal dark:bg-nile-navy dark:text-papyrus-sand" placeholder="e.g. Wellness"/></label><label className="block text-xs font-bold">URL slug<input required value={slug} onChange={e=>setSlug(e.target.value)} className="mt-2 h-[52px] w-full rounded-xl bg-cream px-4 font-sans text-base font-normal dark:bg-nile-navy dark:text-papyrus-sand" placeholder="e.g. wellness"/></label>{error&&<p role="alert" className="text-xs text-danger">{error}</p>}<div className="flex gap-2"><AdminButton type="submit" variant="primary"><Plus className="size-4"/>{editing?'Save changes':'Create category'}</AdminButton>{editing&&<AdminButton onClick={()=>{setEditing(null);setName('');setSlug('')}}>Cancel edit</AdminButton>}</div><p className="text-[10px] text-muted">Names and slugs must be unique. Changes stay in this browser.</p></form></div>
    </section><ReportsSection compact/><AdminFooter/>
    {ordering&&<AdminModal onClose={()=>setOrdering(false)}><section className="rounded-3xl bg-white p-6 shadow-xl dark:bg-nile-navy"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-bold">Category display order</h2><p className="text-xs text-muted">Move categories up or down.</p></div><AdminButton onClick={()=>setOrdering(false)}>Done</AdminButton></div><div className="space-y-2">{items.map((item,index)=><div key={item.slug} className="flex items-center justify-between rounded-xl border border-line p-3 dark:border-white/10"><span className="text-sm font-bold">{index+1}. {item.name}</span><span className="flex gap-2"><AdminButton aria-label={`Move ${item.name} up`} disabled={index===0} onClick={()=>move(index,-1)}><ArrowUp className="size-4"/></AdminButton><AdminButton aria-label={`Move ${item.name} down`} disabled={index===items.length-1} onClick={()=>move(index,1)}><ArrowDown className="size-4"/></AdminButton></span></div>)}</div></section></AdminModal>}
  </main>;
}
