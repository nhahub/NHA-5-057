import { lazy, Suspense } from 'react';
import { AdminLoading } from './AdminDataState';

const AdminMapPickerInner = lazy(() => import('./AdminMapPickerInner'));

export default function AdminMapPicker(props) {
  return (
    <Suspense fallback={<AdminLoading label="Loading interactive map…" />}>
      <AdminMapPickerInner {...props} />
    </Suspense>
  );
}
