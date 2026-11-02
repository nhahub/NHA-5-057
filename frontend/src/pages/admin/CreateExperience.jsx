import { useRef, useState } from 'react';
import { ImagePlus, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Experiences from './Experiences';
import { createMockExperience, updateMockExperience } from '../../services/admin.service';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import StatusBadge from '../../components/admin/StatusBadge';

const emptyForm = { title:'', city:'', price:'', category:'', description:'', image:'' };
export default function CreateExperience() {
  return <ExperienceForm eyebrow="CATALOG / NEW EXPERIENCE" title="Create an experience" submitLabel="Create experience" initialForm={emptyForm} />;
}
export function ExperienceForm({ eyebrow, title, submitLabel, initialForm, experienceId }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({...emptyForm,...initialForm});
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const close = () => navigate('/admin/experiences');
  const update = field => event => setForm(current=>({...current,[field]:event.target.value}));
  const chooseImage = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10*1024*1024) {
      setError('Choose a JPG, PNG, or WebP image under 10 MB.'); return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm(current=>({...current,image:String(reader.result)}));
    reader.readAsDataURL(file); setError('');
  };
  return <><Experiences /><AdminModal onClose={close}><form className="space-y-5 rounded-3xl bg-white p-5 shadow-xl md:p-8 dark:bg-[#0f3a48]" onSubmit={event=>{
    event.preventDefault(); setError('');
    const data={...form,title:form.title.trim(),city:form.city.trim(),category:form.category.trim(),price:`${form.price.trim()} EGP`};
    let result;
    try {
      result=experienceId?updateMockExperience(experienceId,data):createMockExperience(data);
    } catch {
      setError('Could not save to browser storage. Try a smaller image.'); return;
    }
    if (!result) { setError('Experience could not be saved.'); return; }
    close();
  }}>
    <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold tracking-[0.05em] text-gold-ink">{eyebrow}</p><h1 className="mt-1 text-[26px] leading-[34px] font-semibold text-ink dark:text-warm-cream">{title}</h1></div><AdminButton onClick={close}><X className="size-4" />Close</AdminButton></div>
    <p className="text-[13px] text-muted">Add a memorable place to the ECHO collection. All fields are required.</p>
    <div><label className="text-sm font-bold">Experience photo</label><div className="mt-2 flex flex-col gap-3 sm:flex-row"><div className="relative h-32 overflow-hidden rounded-xl sm:w-[180px]"><img src={form.image||'/images/admin/cairo.png'} alt={form.title||'Experience preview'} className="size-full object-cover" /><span className="absolute top-2 left-2 rounded-md bg-white px-2 py-1 text-[10px] font-bold">Cover photo</span></div><input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={chooseImage}/><button type="button" onClick={()=>inputRef.current?.click()} className="flex h-32 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface text-center dark:border-white/20 dark:bg-nile-navy"><ImagePlus className="size-6 text-nile-blue" /><span className="text-xs font-bold text-nile-blue">Browse image</span><span className="text-[10px] text-muted">JPG, PNG or WebP · 10 MB max</span></button></div></div>
    <Field label="Experience title"><input required value={form.title} onChange={update('title')} className="h-[52px] w-full rounded-xl bg-cream px-4 text-base text-body dark:bg-nile-navy dark:text-papyrus-sand" /></Field>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="City"><input required value={form.city} onChange={update('city')} className="h-[52px] w-full rounded-xl bg-cream px-4 text-base text-body dark:bg-nile-navy dark:text-papyrus-sand" /></Field><Field label="Price per person (EGP)"><input required min="0" type="number" value={form.price.replace?.(' EGP','')||''} onChange={update('price')} className="h-[52px] w-full rounded-xl bg-cream px-4 text-base text-body dark:bg-nile-navy dark:text-papyrus-sand" /></Field></div>
    <Field label="Category"><input required value={form.category} onChange={update('category')} className="h-[52px] w-full rounded-xl bg-cream px-4 text-base text-body dark:bg-nile-navy dark:text-papyrus-sand" /></Field>
    <Field label="Description"><textarea required value={form.description} onChange={update('description')} className="min-h-[94px] w-full resize-none rounded-xl bg-cream p-3.5 text-sm text-body dark:bg-nile-navy dark:text-papyrus-sand" /></Field>
    {error&&<p role="alert" className="text-sm text-danger">{error}</p>}
    {!experienceId&&<div className="flex items-center gap-3 rounded-[10px] bg-warning-bg p-3.5"><StatusBadge status="Pending" /><span className="text-[11px] text-warning">New experiences enter review before becoming Active.</span></div>}
    <div className="flex justify-between pt-1"><AdminButton onClick={close}>Cancel</AdminButton><AdminButton type="submit" variant="primary"><Plus className="size-4" />{submitLabel}</AdminButton></div>
  </form></AdminModal></>;
}
function Field({label,children}) { return <label className="block text-sm font-bold text-ink dark:text-warm-cream">{label}<div className="mt-2">{children}</div></label>; }
