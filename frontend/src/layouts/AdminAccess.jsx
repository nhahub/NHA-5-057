import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authApi } from '../services/api';

export default function AdminAccess({ children }) {
  const location = useLocation();
  const [state, setState] = useState(() => ({ loading: Boolean(localStorage.getItem('token')), allowed: false }));

  useEffect(() => {
    let active = true;
    if (!localStorage.getItem('token')) return () => { active = false; };

    authApi.getMe()
      .then((response) => {
        const user = response.data?.user;
        if (user) localStorage.setItem('user', JSON.stringify(user));
        if (active) setState({ loading: false, allowed: user?.role === 'admin' });
      })
      .catch(() => {
        if (active) setState({ loading: false, allowed: false });
      });

    return () => { active = false; };
  }, []);

  if (state.loading) {
    return <main className="grid min-h-screen place-items-center bg-surface text-sm text-muted dark:bg-nile-navy">Verifying administrator access…</main>;
  }
  if (!state.allowed) {
    return <Navigate to="/login" replace state={{ from: location.pathname, message: localStorage.getItem('token') ? 'Administrator access is required.' : '' }} />;
  }
  return children;
}
