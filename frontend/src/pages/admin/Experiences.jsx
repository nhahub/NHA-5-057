import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleCheck, Clock3, Landmark, MapPin, Plus } from 'lucide-react';
import { getMockExperiences, deleteMockExperience } from '../../services/admin.service';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminModal from '../../components/admin/AdminModal';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { PageHeader } from './Dashboard';

export default function Experiences() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [items, setItems] = useState(getMockExperiences);
  const [city, setCity] = useState('All');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const cities = [...new Set(items.map((item) => item.city).filter(Boolean))];
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];
  const filtered = useMemo(() => items.filter((item) =>
    `${item.title} ${item.id} ${item.city}`.toLowerCase().includes(search.toLowerCase()) &&
    (city === 'All' || item.city === city) &&
    (category === 'All' || item.category === category) &&
    (status === 'All' || item.status === status)
  ), [items, search, city, category, status]);
  const selectClass = 'h-[38px] rounded-[10px] border border-line bg-white px-3 text-xs dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand';
  const columns = [
    { key: 'title', label: 'EXPERIENCE', render: (row) => <div className="flex min-w-52 items-center gap-3"><img src={row.image || '/images/admin/cairo.png'} alt="" className="h-10 w-12 rounded-lg object-cover" /><div><p className="font-bold">{row.title}</p><p className="mt-1 text-[10px] text-muted">{row.id} · {row.category}</p></div></div> },
    { key: 'city', label: 'CITY' }, { key: 'price', label: 'PRICE / PERSON' },
    { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'updated', label: 'UPDATED' },
    { key: 'actions', label: 'ACTIONS', render: (row) => <div className="flex gap-3 text-[11px] font-bold"><button className="text-nile-blue" onClick={() => setViewing(row)}>View</button><button className="text-nile-blue" onClick={() => navigate(`/admin/experiences/${row.id}/edit`)}>Edit</button><button className="text-danger" onClick={() => setDeleting(row)}>Delete</button></div> },
  ];
  return <main className="space-y-6 p-5 md:p-8">
    <PageHeader eyebrow="CATALOG / EXPERIENCES" title="Experiences manager" description="Curate the places and local experiences travelers can discover." action={<Link to="/admin/experiences/new"><AdminButton variant="primary"><Plus className="size-4" />Add experience</AdminButton></Link>} />
    <AdminStats items={[{label:'Total experiences',value:String(items.length),trend:'Local catalog',icon:Landmark},{label:'Active',value:String(items.filter(x=>x.status==='Active').length),trend:'Current records',icon:CircleCheck},{label:'Pending review',value:String(items.filter(x=>x.status==='Pending').length),trend:'Needs review',icon:Clock3},{label:'Cities represented',value:String(cities.length),trend:'In catalog',icon:MapPin}]} />
    <div className="flex flex-col gap-2 lg:flex-row">
      <AdminSearch value={search} onChange={(value)=>{setSearch(value);setPage(1)}} placeholder="Search by experience title or ID" />
      <select className={selectClass} value={city} onChange={e=>{setCity(e.target.value);setPage(1)}}><option value="All">All cities</option>{cities.map(x=><option key={x}>{x}</option>)}</select>
      <select className={selectClass} value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}><option value="All">All categories</option>{categories.map(x=><option key={x}>{x}</option>)}</select>
      <select className={selectClass} value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="All">All statuses</option>{[...new Set(items.map(x=>x.status))].map(x=><option key={x}>{x}</option>)}</select>
      <AdminButton onClick={()=>{setSearch('');setCity('All');setCategory('All');setStatus('All');setPage(1)}}>Reset</AdminButton>
    </div>
    <div className="flex justify-between text-[11px]"><strong>All experiences · {items.length}</strong><span className="text-muted">Sorted by newest updated</span></div>
    <AdminTable columns={columns} rows={filtered} page={page} onPageChange={setPage} label={`Showing ${filtered.length} matching experiences`} />
    <AdminDrawer open={Boolean(viewing)} title={viewing?.title} onClose={()=>setViewing(null)}>{viewing&&<div className="space-y-3"><img src={viewing.image || '/images/admin/cairo.png'} alt={viewing.title} className="h-40 w-full rounded-xl object-cover" /><StatusBadge status={viewing.status} /><p className="text-muted">{viewing.city} · {viewing.category} · {viewing.price}</p><p>{viewing.description}</p></div>}</AdminDrawer>
    {deleting&&<AdminModal onClose={()=>setDeleting(null)}><div className="space-y-4 rounded-3xl bg-white p-6 shadow-xl dark:bg-nile-navy"><h2 className="text-lg font-bold">Delete experience?</h2><p className="text-sm text-muted">{deleting.title} will be removed from this browser's local catalog.</p><div className="flex justify-end gap-2"><AdminButton onClick={()=>setDeleting(null)}>Cancel</AdminButton><AdminButton variant="danger" onClick={()=>{deleteMockExperience(deleting.id);setItems(getMockExperiences());setDeleting(null)}}>Delete</AdminButton></div></div></AdminModal>}
  </main>;
}
