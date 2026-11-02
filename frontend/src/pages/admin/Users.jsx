import { useMemo, useState } from 'react';
import { UserCheck, UserX, Users as UsersIcon } from 'lucide-react';
import { mockUsers } from '../../services/admin.service';
import AdminTable, { AdminTabs } from '../../components/admin/AdminTable';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { PageHeader } from './Dashboard';

export default function Users() {
  const [users, setUsers] = useState(mockUsers);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState(null);
  const visible = useMemo(
    () =>
      users.filter(
        (user) =>
          (filter === 'All' || user.status === filter) &&
          `${user.name} ${user.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [users, filter, search]
  );
  const toggleUser = (email, enabled) =>
    setUsers((items) =>
      items.map((item) =>
        item.email === email
          ? { ...item, enabled, status: enabled ? 'Active' : 'Suspended' }
          : item
      )
    );
  const columns = [
    {
      key: 'name',
      label: 'USER',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft font-bold text-nile-blue">
            {row.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)}
          </span>
          <div>
            <p className="font-bold">{row.name}</p>
            <p className="mt-1 text-[10px] text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'joined', label: 'JOINED ↓' },
    { key: 'bookings', label: 'BOOKINGS' },
    {
      key: 'status',
      label: 'STATUS',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'access',
      label: 'ACCOUNT ACCESS',
      render: (row) => (
        <button
          type="button"
          role="switch"
          aria-checked={row.enabled}
          aria-label={`Toggle ${row.name}`}
          onClick={() => toggleUser(row.email, !row.enabled)}
          className={`relative h-6 w-11 rounded-full ${
            row.enabled ? 'bg-nile-blue' : 'bg-line'
          }`}
        >
          <span
            className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition-transform ${
              row.enabled ? 'left-6' : 'left-1'
            }`}
          />
        </button>
      ),
    },
    {
      key: 'action',
      label: 'ACTION',
      render: (row) => (
        <button
          className="font-bold text-nile-blue"
          onClick={() => setViewing(row)}
        >
          View profile →
        </button>
      ),
    },
  ];

  return (
    <main className="space-y-6 p-5 md:p-8">
      <PageHeader
        eyebrow="COMMUNITY / USERS"
        title="User management"
        description="Support travelers, review account access and keep the ECHO community healthy."
      />
      <AdminStats
        items={[
          { label: 'Total users', value: '1,248', trend: '+8.4%', icon: UsersIcon },
          { label: 'Active accounts', value: '1,231', trend: '+8.6%', icon: UserCheck },
          { label: 'Suspended accounts', value: '17', trend: '-2.1%', icon: UserX },
        ]}
      />
      <AdminTabs
        active={filter}
        onChange={setFilter}
        tabs={[
          { label: 'All users', value: 'All', count: '1,248' },
          { label: 'Active', value: 'Active', count: '1,231' },
          { label: 'Suspended', value: 'Suspended', count: '17' },
        ]}
      />
      <AdminSearch
        value={search}
        onChange={setSearch}
        placeholder="Search user name or email"
      />
      <AdminTable
        columns={columns}
        rows={visible}
        pages={3}
        label={`Showing 1–${visible.length} of 1,248 results`}
      />
      <AdminDrawer
        open={Boolean(viewing)}
        title={viewing?.name}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-3">
            <StatusBadge status={viewing.status} />
            <p>{viewing.email}</p>
            <p className="text-muted">Joined {viewing.joined}</p>
            <p>{viewing.bookings} bookings on file</p>
          </div>
        )}
      </AdminDrawer>
    </main>
  );
}
