import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Lineicons } from '@lineiconshq/react-lineicons';
import { StarFatOutlined } from '@lineiconshq/free-icons';

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  avg_rating: number;
  created_at: string;
}

export function Users() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function fetchUsers() {
    const { data } = await supabase
      .from('users')
      .select('id, full_name, email, role, avg_rating, created_at')
      .order('created_at', { ascending: false });
    if (data) setUsers(data as UserRow[]);
    setLoading(false);
  }

  useEffect(() => { fetchUsers(); }, []);

  async function toggleRole(user: UserRow) {
    const newRole = user.role === 'admin' ? 'employee' : 'admin';
    setUpdatingId(user.id);
    await supabase.from('users').update({ role: newRole }).eq('id', user.id);
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, role: newRole } : u));
    setUpdatingId(null);
  }

  const filtered = users.filter((u) =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: '#111827' }}>Users</h1>
      <p style={{ color: '#6B7280', marginBottom: 24 }}>{users.length} registered employees</p>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        style={{
          width: '100%', maxWidth: 400, padding: '10px 16px',
          borderRadius: 10, border: '1.5px solid #E5E7EB', fontSize: 14,
          outline: 'none', marginBottom: 24, boxSizing: 'border-box',
        }}
      />

      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              {['Name', 'Email', 'Role', 'Avg Rating', 'Joined', 'Action'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>Loading…</td></tr>
            ) : filtered.map((user, i) => (
              <tr key={user.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827', fontSize: 14 }}>{user.full_name}</td>
                <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 13 }}>{user.email}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{
                    fontSize: 12, fontWeight: 700, borderRadius: 999,
                    padding: '3px 10px',
                    background: user.role === 'admin' ? '#E8F5EF' : '#F3F4F6',
                    color: user.role === 'admin' ? '#1A6B4A' : '#4B5563',
                  }}>{user.role}</span>
                </td>
                <td style={{ padding: '14px 16px', color: '#111827', fontSize: 14 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Lineicons icon={StarFatOutlined} size={14} color="#F59E0B" />
                    {user.avg_rating?.toFixed(1)}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', color: '#9CA3AF', fontSize: 12 }}>
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <button
                    onClick={() => toggleRole(user)}
                    disabled={updatingId === user.id}
                    style={{
                      fontSize: 12, fontWeight: 600, borderRadius: 8,
                      padding: '6px 12px', cursor: 'pointer',
                      border: '1.5px solid #1A6B4A', color: '#1A6B4A', background: 'transparent',
                      opacity: updatingId === user.id ? 0.5 : 1,
                    }}
                  >
                    {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
