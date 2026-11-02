import { useMemo, useState } from 'react';
import {
  CalendarDays, Images, Landmark, Tickets, ArrowUpRight, Compass, CalendarCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockBookings } from '../../services/admin.service';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminTable from '../../components/admin/AdminTable';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';

const columns = [
  { key: 'reference', label: 'REFERENCE' }, { key: 'tourist', label: 'TOURIST' },
  { key: 'experience', label: 'EXPERIENCE' }, { key: 'date', label: 'DATE' }, { key: 'total', label: 'TOTAL' },
  { key: 'status', label: 'STATUS', render: row => <StatusBadge status={row.status} /> },
  { key: 'action', label: 'ACTION', render: () => <Link to="/admin/trips" className="font-bold text-nile-blue">View booking</Link> },
];
export default function Dashboard() {
  const [range,setRange]=useState('30');
  const recentBookings=useMemo(()=>{
    if(range==='all')return mockBookings.slice(0,5);
    const days=Number(range),start=new Date();start.setHours(0,0,0,0);
    const end=new Date(start);end.setDate(end.getDate()+days);
    return mockBookings.filter(booking=>{const date=new Date(booking.date);return !Number.isNaN(date.getTime())&&date>=start&&date<=end});
  },[range]);
  return <main className="space-y-6 p-5 md:p-8">
    <PageHeader eyebrow="OPERATIONS / OVERVIEW" title="A clear view of every journey." description="Welcome back, Nour. Here's what needs your attention today." action={<label className="flex h-[38px] items-center gap-2 rounded-[10px] border border-line bg-white px-3 text-xs dark:border-white/10 dark:bg-nile-navy"><CalendarDays className="size-4"/><select aria-label="Booking date range" value={range} onChange={event=>setRange(event.target.value)} className="bg-transparent"><option value="7">Next 7 days</option><option value="30">Next 30 days</option><option value="90">Next 90 days</option><option value="all">All sample bookings</option></select></label>}/>
    <AdminStats items={[{label:'Total Users',value:'1,248',trend:'+8.4%',icon:Landmark},{label:'Active Experiences',value:'38',trend:'+5.6%',icon:Landmark},{label:'Total Bookings',value:'864',trend:'+12.8%',icon:Tickets},{label:'Pending Memories',value:'24',trend:'+9.1%',icon:Images}]}/>
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="flex items-center gap-4 rounded-xl border border-amber-200 bg-alert-bg p-4 dark:border-egyptian-gold/40 dark:bg-[#3a2f18]"><Images className="size-5 text-gold"/><div><p className="text-xs font-bold">24 memories await review</p><p className="mt-1 text-[11px] text-muted">Help travelers share their Egypt stories.</p></div><Link to="/admin/memories" className="ml-auto text-[11px] font-bold text-nile-blue">Open moderation →</Link></div>
      <div className="flex items-center gap-4 rounded-xl border border-amber-200 bg-alert-bg p-4 dark:border-egyptian-gold/40 dark:bg-[#3a2f18]"><CalendarDays className="size-5 text-gold"/><div><p className="text-xs font-bold">3 reports need attention</p><p className="mt-1 text-[11px] text-muted">1 high-severity flag is still open.</p></div><Link to="/admin/reports" className="ml-auto text-[11px] font-bold text-nile-blue">Review reports →</Link></div>
    </section>
    <section className="space-y-4"><div className="flex items-end justify-between"><div><h2 className="text-lg font-bold">Recent tourist bookings</h2><p className="text-xs text-muted">Sample reservations matching the selected date range.</p></div><Link to="/admin/trips"><AdminButton><ArrowUpRight className="size-4"/>View all bookings</AdminButton></Link></div><AdminTable columns={columns} rows={recentBookings} label={`Showing ${recentBookings.length} sample bookings in the selected range`}/></section>
    <section className="grid gap-4 lg:grid-cols-2"><article className="flex gap-4 rounded-2xl border border-line bg-white p-5 dark:border-white/10 dark:bg-[#0f3a48]"><Compass className="size-6 text-nile-blue"/><div><p className="text-xs text-muted">A growing collection</p><p className="mt-2 text-lg font-bold">38 active / 42 total</p><p className="mt-1 text-[11px] text-muted">2 pending review · 2 inactive experiences</p></div></article><article className="flex gap-4 rounded-2xl border border-line bg-white p-5 dark:border-white/10 dark:bg-[#0f3a48]"><CalendarCheck className="size-6 text-nile-blue"/><div><p className="text-xs text-muted">Upcoming departures</p><p className="mt-2 text-lg font-bold">18 this week</p><p className="mt-1 text-[11px] text-muted">14 confirmed · 3 pending · 1 cancelled</p></div></article></section><AdminFooter/>
  </main>;
}
export function PageHeader({eyebrow,title,description,action}) { return <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-xs font-semibold tracking-[0.05em] text-gold-ink uppercase">{eyebrow}</p><h1 className="mt-1 text-[26px] leading-[34px] font-semibold tracking-[-0.01em] text-ink dark:text-warm-cream">{title}</h1><p className="mt-1 text-[13px] text-muted">{description}</p></div>{action}</div>; }
export function AdminFooter(){return <footer className="flex justify-between text-[10px] text-muted"><span>Illustrative data · 02 Nov 2026, 10:30 EET</span><span>ECHO Egypt · Operations console</span></footer>;}
