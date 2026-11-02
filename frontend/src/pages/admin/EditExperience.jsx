import { useParams } from 'react-router-dom';
import { getMockExperiences } from '../../services/admin.service';
import { ExperienceForm } from './CreateExperience';

export default function EditExperience() {
  const { id } = useParams();
  const experience = getMockExperiences().find(item=>item.id===id);
  if (!experience) return <div className="p-8"><p>Experience not found.</p><a className="text-nile-blue" href="/admin/experiences">Back to experiences</a></div>;
  return <ExperienceForm experienceId={id} eyebrow="CATALOG / EDIT EXPERIENCE" title="Edit experience" submitLabel="Save changes" initialForm={{title:experience.title,city:experience.city,price:String(experience.price).replace(' EGP',''),category:experience.category,description:experience.description,image:experience.image}} />;
}
