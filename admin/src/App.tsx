import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from './lib/supabase';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Parking } from './pages/Parking';
import { Users } from './pages/Users';
import { Carpools } from './pages/Carpools';
import { Locations } from './pages/Locations';
import { Lineicons } from '@lineiconshq/react-lineicons';
import { BarChart4Outlined, MapMarker1Outlined, Car2Outlined, UserMultiple4Outlined, ExitOutlined, Buildings1Outlined } from '@lineiconshq/free-icons';

type Page = 'dashboard' | 'parking' | 'carpools' | 'users' | 'locations';

const NAV_ITEMS: { id: Page; label: string; icon: ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Lineicons icon={BarChart4Outlined} size={18} color="currentColor" /> },
  { id: 'parking', label: 'Parking', icon: <Lineicons icon={MapMarker1Outlined} size={18} color="currentColor" /> },
  { id: 'carpools', label: 'Carpools', icon: <Lineicons icon={Car2Outlined} size={18} color="currentColor" /> },
  { id: 'users', label: 'Users', icon: <Lineicons icon={UserMultiple4Outlined} size={18} color="currentColor" /> },
  { id: 'locations', label: 'Locations', icon: <Lineicons icon={Buildings1Outlined} size={18} color="currentColor" /> },
];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: user } = await supabase.from('users').select('role').eq('id', data.session.user.id).single();
        if (user?.role === 'admin') { setIsLoggedIn(true); setIsAdmin(true); }
      }
      setCheckingAuth(false);
    });
  }, []);

  if (checkingAuth) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9FAFB', fontSize: 16, color: '#9CA3AF' }}>
        Loading…
      </div>
    );
  }

  if (!isLoggedIn || !isAdmin) {
    return <Login onLogin={() => { setIsLoggedIn(true); setIsAdmin(true); }} />;
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setIsAdmin(false);
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F9FAFB', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      {/* Sidebar */}
      <div style={{
        width: 240, background: '#fff', borderRight: '1px solid #E5E7EB',
        display: 'flex', flexDirection: 'column', padding: '24px 16px',
        position: 'fixed', top: 0, bottom: 0, left: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40, padding: '0 8px' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1A6B4A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 16 }}>SP</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: '#111827' }}>Smart Park</div>
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>Admin Portal</div>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 10, border: 'none', cursor: 'pointer',
                marginBottom: 4, textAlign: 'left',
                background: activePage === item.id ? '#E8F5EF' : 'transparent',
                color: activePage === item.id ? '#1A6B4A' : '#4B5563',
                fontWeight: activePage === item.id ? 700 : 500,
                fontSize: 14,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <button
          onClick={handleSignOut}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #E5E7EB',
            background: 'transparent', color: '#6B7280', fontSize: 14, fontWeight: 600,
            cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12,
          }}
        >
          <Lineicons icon={ExitOutlined} size={18} color="#6B7280" /> Sign out
        </button>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 240, flex: 1, padding: 40, maxWidth: 'calc(100vw - 240px)' }}>
        {activePage === 'dashboard' && <Dashboard />}
        {activePage === 'parking' && <Parking />}
        {activePage === 'carpools' && <Carpools />}
        {activePage === 'users' && <Users />}
        {activePage === 'locations' && <Locations />}
      </div>
    </div>
  );
}
