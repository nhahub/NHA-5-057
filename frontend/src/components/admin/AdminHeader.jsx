import { useMemo, useState } from 'react';
import { Search, Sun, Moon, Bell, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { mockBookings, mockMemories, mockReports, mockUsers, getMockExperiences } from '../../services/admin.service';

export default function AdminHeader() {
  const { dark, setDark } = useAdminTheme();
  const [query,setQuery]=useState('');
  const [open,setOpen]=useState('');
  const results=useMemo(()=>{
    const q=query.trim().toLowerCase(); if(!q)return [];
    return [
      ...getMockExperiences().filter(x=>`${x.title} ${x.city}`.toLowerCase().includes(q)).map(x=>({label:x.title,detail:'Experience',to:'/admin/experiences'})),
      ...mockUsers.filter(x=>`${x.name} ${x.email}`.toLowerCase().includes(q)).map(x=>({label:x.name,detail:'User',to:'/admin/users'})),
      ...mockBookings.filter(x=>`${x.reference} ${x.tourist}`.toLowerCase().includes(q)).map(x=>({label:x.reference,detail:'Booking',to:'/admin/trips'})),
      ...mockMemories.filter(x=>Object.values(x).join(' ').toLowerCase().includes(q)).map(()=>({label:'Memory moderation',detail:'Memory',to:'/admin/memories'})),
      ...mockReports.filter(x=>Object.values(x).join(' ').toLowerCase().includes(q)).map(x=>({label:x.subject,detail:'Report',to:'/admin/reports'})),
    ].slice(0,6);
  },[query]);
  return <header className="relative z-30 flex h-20 items-center justify-between border-b border-line bg-white px-5 pl-16 dark:border-white/10 dark:bg-[#0f3a48] lg:px-8">
    <div className="relative hidden h-10 w-[390px] items-center gap-2.5 rounded-[10px] bg-surface px-3 sm:flex dark:bg-nile-navy"><Search className="size-4 shrink-0 text-muted" /><input value={query} onChange={e=>setQuery(e.target.value)} onFocus={()=>setOpen('search')} onKeyDown={e=>e.key==='Escape'&&setOpen('')} className="w-full bg-transparent text-xs placeholder:text-muted dark:text-papyrus-sand" placeholder="Search users, bookings, experiences..." aria-label="Global search" />{open==='search'&&query&&<div className="absolute top-12 left-0 z-50 w-full overflow-hidden rounded-xl border border-line bg-white shadow-xl dark:border-white/10 dark:bg-nile-navy">{results.length?results.map((item,i)=><Link key={i} to={item.to} onClick={()=>{setOpen('');setQuery('')}} className="block border-b border-line px-4 py-3 text-xs last:border-0 hover:bg-surface dark:border-white/10 dark:hover:bg-white/10"><span className="font-bold">{item.label}</span><span className="ml-2 text-muted">{item.detail}</span></Link>):<p className="px-4 py-3 text-xs text-muted">No matching admin records</p>}</div>}</div>
    <div className="ml-auto flex items-center gap-3 sm:gap-5">
      <div className="flex items-center gap-1 rounded-lg bg-surface p-1.5 dark:bg-nile-navy"><button type="button" onClick={()=>setDark(false)} className={`rounded-md p-1 ${!dark?'text-nile-blue':'text-muted'}`} aria-label="Light mode"><Sun className="size-4" /></button><button type="button" onClick={()=>setDark(true)} className={`rounded-md p-1 ${dark?'text-egyptian-gold':'text-muted'}`} aria-label="Dark mode"><Moon className="size-4" /></button></div>
      <div className="relative"><button type="button" onClick={()=>setOpen(open==='notifications'?'':'notifications')} className="relative p-2" aria-label="Notifications" aria-expanded={open==='notifications'}><Bell className="size-4" /><span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-egyptian-gold" /></button>{open==='notifications'&&<div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-line bg-white p-2 shadow-xl dark:border-white/10 dark:bg-nile-navy"><p className="px-3 py-2 text-xs font-bold">Needs attention</p><Link onClick={()=>setOpen('')} className="block rounded-lg p-3 text-xs hover:bg-surface dark:hover:bg-white/10" to="/admin/memories">{mockMemories.length} memories pending review</Link><Link onClick={()=>setOpen('')} className="block rounded-lg p-3 text-xs hover:bg-surface dark:hover:bg-white/10" to="/admin/reports">{mockReports.length} user reports to review</Link></div>}</div>
      <span className="hidden h-7 w-px bg-line sm:block dark:bg-white/10" />
      <button type="button" onClick={()=>setOpen(open==='profile'?'':'profile')} className="flex items-center gap-2 text-left" aria-expanded={open==='profile'}><span className="flex size-[34px] items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-nile-blue">NH</span><span className="hidden sm:block"><span className="block text-xs font-bold dark:text-warm-cream">Nour Hassan</span><span className="block text-[10px] text-muted">Administrator</span></span><ChevronDown className="size-3.5 text-muted" /></button>
      {open==='profile'&&<div className="absolute top-16 right-4 z-50 w-48 rounded-xl border border-line bg-white p-2 shadow-xl dark:border-white/10 dark:bg-nile-navy"><Link onClick={()=>setOpen('')} className="block rounded-lg px-3 py-2 text-xs hover:bg-surface dark:hover:bg-white/10" to="/admin">Admin dashboard</Link><Link onClick={()=>setOpen('')} className="block rounded-lg px-3 py-2 text-xs hover:bg-surface dark:hover:bg-white/10" to="/admin/users">Manage users</Link></div>}
    </div>
  </header>;
}
