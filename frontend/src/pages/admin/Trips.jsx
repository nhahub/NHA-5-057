import { useMemo, useState } from 'react';
import { CalendarDays, CircleCheck, Clock3, Download, Tickets } from 'lucide-react';
import { mockBookings } from '../../services/admin.service';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminTable, { AdminTabs } from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminFooter, PageHeader } from './Dashboard';

export default function Trips() {
  const [search,setSearch]=useState('');
  const [status,setStatus]=useState('All');
  const [month,setMonth]=useState('All');
  const [city,setCity]=useState('All');
  const [page,setPage]=useState(1);
  const [viewing,setViewing]=useState(null);
  const cities=[...new Set(mockBookings.map(x=>x.experience))];
  const months=[...new Set(mockBookings.map(x=>x.date.split(' ').slice(-2).join(' ')))];
  const filtered=useMemo(()=>mockBookings.filter(item=>
    (status==='All'||item.status===status)&&
    (month==='All'||item.date.endsWith(month))&&
    (city==='All'||item.experience===city)&&
    Object.values(item).join(' ').toLowerCase().includes(search.toLowerCase())
  ),[search,status,month,city]);
  const exportCsv=()=>{
    const rows=[['Reference','Tourist','Experience','Date','Schedule','Guests','Total','Status'],...filtered.map(x=>[x.reference,x.tourist,x.experience,x.date,x.schedule,x.guests,x.total,x.status])];
    const csv=rows.map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='echo-bookings.csv';link.click();URL.revokeObjectURL(url);
  };
  const selectClass='h-[38px] rounded-[10px] border border-line bg-white px-3 text-xs dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand';
  const columns=[
    {key:'tourist',label:'BOOKING / TOURIST',render:row=><div><p className="font-bold">{row.tourist}</p><p className="mt-1 text-[10px] text-muted">{row.reference}</p></div>},
    {key:'experience',label:'EXPERIENCE'},
    {key:'date',label:'SCHEDULED DATE',render:row=><div><p>{row.date}</p><p className="mt-1 text-[10px] text-muted">{row.schedule}</p></div>},
    {key:'guests',label:'GUESTS'},{key:'total',label:'TOTAL'},
    {key:'status',label:'BOOKING STATUS',render:row=><StatusBadge status={row.status}/>},
    {key:'action',label:'ACTION',render:row=><button className="font-bold text-nile-blue" onClick={()=>setViewing(row)}>View booking →</button>},
  ];
  return <main className="space-y-6 p-5 md:p-8">
    <PageHeader eyebrow="RESERVATIONS / SCHEDULED TRIPS" title="Trips oversight" description="Track tourist departures and reservation status, not just saved itineraries." action={<AdminButton onClick={exportCsv}><Download className="size-4"/>Export filtered bookings</AdminButton>}/>
    <AdminStats items={[{label:'Total bookings',value:String(mockBookings.length),trend:'Sample records',icon:Tickets},{label:'Upcoming this week',value:'18',trend:'Dashboard estimate',icon:CalendarDays},{label:'Confirmed this week',value:String(mockBookings.filter(x=>x.status==='Confirmed').length),trend:'Sample records',icon:CircleCheck},{label:'Pending this week',value:String(mockBookings.filter(x=>x.status==='Pending').length),trend:'Sample records',icon:Clock3}]}/>
    <AdminTabs active={status} onChange={value=>{setStatus(value);setPage(1)}} tabs={[{label:'All bookings',value:'All',count:String(mockBookings.length)},{label:'Upcoming',value:'Pending',count:String(mockBookings.filter(x=>x.status==='Pending').length)},{label:'Completed',value:'Confirmed',count:String(mockBookings.filter(x=>x.status==='Confirmed').length)},{label:'Cancelled',value:'Cancelled',count:String(mockBookings.filter(x=>x.status==='Cancelled').length)}]}/>
    <div className="flex flex-col gap-2 lg:flex-row"><AdminSearch value={search} onChange={value=>{setSearch(value);setPage(1)}} placeholder="Search booking reference, tourist or experience"/><select className={selectClass} value={month} onChange={e=>{setMonth(e.target.value);setPage(1)}}><option value="All">All dates</option>{months.map(x=><option key={x}>{x}</option>)}</select><select className={selectClass} value={city} onChange={e=>{setCity(e.target.value);setPage(1)}}><option value="All">All experiences</option>{cities.map(x=><option key={x}>{x}</option>)}</select><select className={selectClass} value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>{['All','Confirmed','Pending','Cancelled'].map(x=><option key={x} value={x}>{x==='All'?'All statuses':x}</option>)}</select><AdminButton onClick={()=>{setSearch('');setStatus('All');setMonth('All');setCity('All');setPage(1)}}>Reset</AdminButton></div>
    <AdminTable columns={columns} rows={filtered} page={page} onPageChange={setPage} label={`Showing ${filtered.length} matching bookings`}/>
    <p className="rounded-xl bg-accent-soft p-4 text-xs text-nile-blue dark:bg-sidebar-active dark:text-papyrus-sand">Booking status reflects a reservation. Saved trip plans remain separate and do not reserve a place.</p><AdminFooter/>
    <AdminDrawer open={Boolean(viewing)} title={viewing?.reference} onClose={()=>setViewing(null)}>{viewing&&<div className="space-y-3"><StatusBadge status={viewing.status}/><p className="font-bold">{viewing.tourist}</p><p>{viewing.experience}</p><p className="text-muted">{viewing.date} · {viewing.schedule}</p><p>{viewing.guests} guests · {viewing.total}</p></div>}</AdminDrawer>
  </main>;
}
