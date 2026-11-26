import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { AdminButton } from '../../components/admin/AdminModal';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/admin/useAdminResource';
import { ExperienceForm } from './CreateExperience';

export default function EditExperience() {
  const { id } = useParams();
  const requestExperience = useCallback(() => adminService.experiences.getById(id), [id]);
  const { data: response, loading, error, reload } = useAdminResource(requestExperience);
  const experience = response?.data?.experience;

  if (loading && !response) return <main className="space-y-4 p-4 sm:p-8"><AdminLoading label="Loading experience…" /></main>;
  if (error) return <main className="space-y-4 p-4 sm:p-8"><AdminError message={error} onRetry={reload} /><Link to="/admin/experiences"><AdminButton>Back to experiences</AdminButton></Link></main>;
  if (!experience) return <main className="space-y-4 p-4 sm:p-8"><p>Experience not found.</p><Link to="/admin/experiences"><AdminButton>Back to experiences</AdminButton></Link></main>;

  return <ExperienceForm key={experience._id} mode="edit" experienceId={experience._id} initialData={experience} onReload={reload} />;
}
