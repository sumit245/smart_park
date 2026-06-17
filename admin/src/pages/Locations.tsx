import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface CityRow {
  id: string;
  name: string;
  state: string | null;
  is_active: boolean;
  created_at: string;
}

interface AreaRow {
  id: string;
  name: string;
  is_verified: boolean;
  created_at: string;
  city: { name: string } | null;
  creator: { full_name: string } | null;
}

export function Locations() {
  const [tab, setTab] = useState<'cities' | 'areas'>('cities');
  const [cities, setCities] = useState<CityRow[]>([]);
  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [loadingAreas, setLoadingAreas] = useState(true);

  const [showAddCity, setShowAddCity] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  const [newCityState, setNewCityState] = useState('');
  const [addingCity, setAddingCity] = useState(false);
  const [addCityError, setAddCityError] = useState('');

  useEffect(() => {
    fetchCities();
    fetchAreas();
  }, []);

  async function fetchCities() {
    setLoadingCities(true);
    const { data } = await supabase.from('cities').select('*').order('name');
    if (data) setCities(data as CityRow[]);
    setLoadingCities(false);
  }

  async function fetchAreas() {
    setLoadingAreas(true);
    const { data } = await supabase
      .from('areas')
      .select('id, name, is_verified, created_at, city:cities(name), creator:users!created_by(full_name)')
      .order('is_verified', { ascending: true })
      .order('created_at', { ascending: false });
    if (data) setAreas(data as any);
    setLoadingAreas(false);
  }

  async function toggleCity(city: CityRow) {
    await supabase.from('cities').update({ is_active: !city.is_active }).eq('id', city.id);
    setCities((prev) => prev.map((c) => c.id === city.id ? { ...c, is_active: !c.is_active } : c));
  }

  async function addCity() {
    if (!newCityName.trim()) return;
    setAddingCity(true);
    setAddCityError('');
    const { data, error } = await supabase
      .from('cities')
      .insert({ name: newCityName.trim(), state: newCityState.trim() || null })
      .select()
      .single();
    if (error) {
      setAddCityError(error.message);
    } else if (data) {
      setCities((prev) => [...prev, data as CityRow].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCityName('');
      setNewCityState('');
      setShowAddCity(false);
    }
    setAddingCity(false);
  }

  async function verifyArea(areaId: string) {
    await supabase.from('areas').update({ is_verified: true }).eq('id', areaId);
    setAreas((prev) => prev.map((a) => a.id === areaId ? { ...a, is_verified: true } : a));
  }

  async function deleteArea(areaId: string) {
    if (!confirm('Delete this area?')) return;
    await supabase.from('areas').delete().eq('id', areaId);
    setAreas((prev) => prev.filter((a) => a.id !== areaId));
  }

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: '#111827' }}>Locations</h1>
      <p style={{ color: '#6B7280', marginBottom: 24 }}>Manage cities and user-created areas for carpooling</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {(['cities', 'areas'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 20px', borderRadius: 999, fontSize: 14, fontWeight: 600, cursor: 'pointer',
              border: `1.5px solid ${tab === t ? '#1A6B4A' : '#E5E7EB'}`,
              background: tab === t ? '#E8F5EF' : '#fff',
              color: tab === t ? '#1A6B4A' : '#4B5563',
              textTransform: 'capitalize',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'cities' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ color: '#6B7280', fontSize: 14 }}>{cities.length} cities</span>
            <button
              onClick={() => setShowAddCity(true)}
              style={{
                padding: '8px 18px', borderRadius: 8, background: '#1A6B4A', color: '#fff',
                fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
              }}
            >
              + Add City
            </button>
          </div>

          {showAddCity && (
            <div style={{
              background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 12,
              padding: 20, marginBottom: 20,
            }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>City name *</label>
                  <input
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCity()}
                    placeholder="e.g. Noida"
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #D1D5DB', fontSize: 14, width: 200, outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>State</label>
                  <input
                    value={newCityState}
                    onChange={(e) => setNewCityState(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCity()}
                    placeholder="e.g. Uttar Pradesh"
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #D1D5DB', fontSize: 14, width: 220, outline: 'none' }}
                  />
                </div>
                <button
                  onClick={addCity}
                  disabled={addingCity || !newCityName.trim()}
                  style={{
                    padding: '8px 20px', borderRadius: 8, background: '#1A6B4A', color: '#fff',
                    fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
                    opacity: addingCity || !newCityName.trim() ? 0.6 : 1,
                  }}
                >
                  {addingCity ? 'Saving…' : 'Save'}
                </button>
                <button
                  onClick={() => { setShowAddCity(false); setNewCityName(''); setNewCityState(''); setAddCityError(''); }}
                  style={{
                    padding: '8px 16px', borderRadius: 8, background: 'transparent', color: '#6B7280',
                    fontWeight: 600, fontSize: 13, border: '1.5px solid #E5E7EB', cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
              {addCityError && <p style={{ color: '#DC2626', fontSize: 13, marginTop: 8 }}>{addCityError}</p>}
            </div>
          )}

          <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                  {['City', 'State', 'Status', 'Action'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loadingCities ? (
                  <tr><td colSpan={4} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>Loading…</td></tr>
                ) : cities.map((city, i) => (
                  <tr key={city.id} style={{ borderBottom: i < cities.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#111827', fontSize: 14 }}>{city.name}</td>
                    <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 13 }}>{city.state ?? '—'}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '3px 10px',
                        background: city.is_active ? '#DCFCE7' : '#F3F4F6',
                        color: city.is_active ? '#166534' : '#4B5563',
                      }}>
                        {city.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <button
                        onClick={() => toggleCity(city)}
                        style={{
                          fontSize: 12, fontWeight: 600, borderRadius: 8, padding: '6px 12px',
                          cursor: 'pointer', border: '1.5px solid #1A6B4A', color: '#1A6B4A', background: 'transparent',
                        }}
                      >
                        {city.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'areas' && (
        <div>
          <p style={{ color: '#6B7280', marginBottom: 16, fontSize: 14 }}>
            Areas are created by users when booking carpools. Verify them to mark as official.
          </p>
          <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                  {['Area', 'City', 'Created by', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loadingAreas ? (
                  <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>Loading…</td></tr>
                ) : areas.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>No areas yet — users will create them when booking carpools</td></tr>
                ) : areas.map((area, i) => (
                  <tr key={area.id} style={{ borderBottom: i < areas.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827', fontSize: 14 }}>{area.name}</td>
                    <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 13 }}>{area.city?.name ?? '—'}</td>
                    <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 13 }}>{area.creator?.full_name ?? '—'}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '3px 10px',
                        background: area.is_verified ? '#DCFCE7' : '#FEF9C3',
                        color: area.is_verified ? '#166534' : '#854D0E',
                      }}>
                        {area.is_verified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {!area.is_verified && (
                          <button
                            onClick={() => verifyArea(area.id)}
                            style={{
                              fontSize: 12, fontWeight: 600, borderRadius: 8, padding: '5px 10px',
                              cursor: 'pointer', border: '1.5px solid #1A6B4A', color: '#1A6B4A', background: 'transparent',
                            }}
                          >
                            Verify
                          </button>
                        )}
                        <button
                          onClick={() => deleteArea(area.id)}
                          style={{
                            fontSize: 12, fontWeight: 600, borderRadius: 8, padding: '5px 10px',
                            cursor: 'pointer', border: '1.5px solid #DC2626', color: '#DC2626', background: 'transparent',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
