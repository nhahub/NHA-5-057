import { useMemo, useState } from 'react';
import { mockReports } from '../../services/admin.service';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminDrawer from '../../components/admin/AdminDrawer';
import StatusBadge from '../../components/admin/StatusBadge';

export default function ReportsSection({ compact = false }) {
  const [search,setSearch]=useState('');
  const [status,setStatus]=useState('All');
  const [reports,setReports]=useState(mockReports);
  const [selected,setSelected]=useState(null);
  const visible=useMemo(()=>reports.filter(report=>(status==='All'||report.status.toLowerCase()===status.toLowerCase())&&Object.values(report).flat().join(' ').toLowerCase().includes(search.toLowerCase())),[reports,search,status]);
  const act=(row,action)=>{if(action==='Review'){setSelected(row);return}const nextStatus=action==='Dismiss'?'Dismissed':action==='Resolve'?'Resolved':action==='Suspend'?'User suspended':'Content removed';setReports(current=>current.map(item=>item.subject===row.subject?{...item,status:nextStatus}:item))};
  const columns=[
    {key:'subject',label:'REPORT / SUBJECT',render:row=><div><p className="font-bold">{row.subject}</p><p className="mt-1 text-[10px] text-muted">{row.detail}</p></div>},
    {key:'reportedBy',label:'REPORTED BY'},{key:'severity',label:'SEVERITY',render:row=><StatusBadge status={row.severity}/>},
    {key:'status',label:'STATUS',render:row=><StatusBadge status={row.status}/>},{key:'submitted',label:'SUBMITTED'},
    {key:'actions',label:'MODERATION ACTIONS',render:row=><div className="flex flex-wrap gap-3">{row.actions.map((action,index)=><button key={action} onClick={()=>act(row,action)} className={`text-[11px] font-bold ${index===0?'text-nile-blue':index===1?'text-danger':'text-muted'}`}>{action}</button>)}</div>},
  ];
  const openCount=reports.filter(x=>['Pending','In review'].includes(x.status)).length;
  return <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><div className="flex items-center gap-2"><h2 className="text-lg font-bold">User flags & complaint reports</h2><StatusBadge status={`${openCount} open`}/></div><p className="text-xs text-muted">{reports.filter(x=>x.severity==='High'&&['Pending','In review'].includes(x.status)).length} high-severity flags · Review reported content before taking action</p></div><select aria-label="Filter report status" value={status} onChange={e=>setStatus(e.target.value)} className="h-[38px] rounded-[10px] border border-line bg-white px-3 text-xs dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand">{['All','Pending','In review','Resolved','Dismissed','User suspended','Content removed'].map(x=><option key={x} value={x}>{x==='All'?'All report statuses':x}</option>)}</select></div>
    {!compact&&<AdminSearch value={search} onChange={setSearch} placeholder="Search report, subject or reporter"/>}
    <AdminTable columns={columns} rows={visible} label={`Showing ${visible.length} matching reports`}/>
    <AdminDrawer open={Boolean(selected)} title={selected?.subject} onClose={()=>setSelected(null)}>{selected&&<div className="space-y-4"><StatusBadge status={selected.status}/><p className="text-sm font-bold">{selected.detail}</p><p className="text-sm">Reported by {selected.reportedBy} on {selected.submitted}. Severity: {selected.severity}.</p><div className="flex flex-wrap gap-2">{selected.actions.filter(x=>x!=='Review').map(action=><AdminButton key={action} variant={['Suspend','Remove'].includes(action)?'danger':'primary'} onClick={()=>{act(selected,action);setSelected(null)}}>{action}</AdminButton>)}</div></div>}</AdminDrawer>
  </section>;
}
