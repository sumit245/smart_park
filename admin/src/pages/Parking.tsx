import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRealtimeOccupancy } from '../hooks/useRealtimeOccupancy';
import { OccupancyHeatmap } from '../components/OccupancyHeatmap';
import { LiveSpaceGrid } from '../components/LiveSpaceGrid';

interface CreateZoneForm {
  zone_code: string;
  zone_name: string;
  description: string;
  num_spaces: string;
  accessible_count: string;
}

const EMPTY_FORM: CreateZoneForm = {
  zone_code: '',
  zone_name: '',
  description: '',
  num_spaces: '',
  accessible_count: '0',
};

export function Parking() {
  const { spaces, byZone, loading } = useRealtimeOccupancy();
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const [showCreateZone, setShowCreateZone] = useState(false);
  const [form, setForm] = useState<CreateZoneForm>(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  function updateForm(field: keyof CreateZoneForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreateZone() {
    const numSpaces = parseInt(form.num_spaces, 10);
    const accessibleCount = parseInt(form.accessible_count, 10);

    if (!form.zone_code.trim()) { setCreateError('Zone code is required'); return; }
    if (!form.zone_name.trim()) { setCreateError('Zone name is required'); return; }
    if (!numSpaces || numSpaces < 1) { setCreateError('Number of spaces must be at least 1'); return; }
    if (isNaN(accessibleCount) || accessibleCount < 0 || accessibleCount > numSpaces) {
      setCreateError(`Accessible count must be between 0 and ${numSpaces}`);
      return;
    }

    setCreating(true);
    setCreateError('');

    try {
      // Insert the zone
      const { data: zone, error: zoneError } = await supabase
        .from('parking_zones')
        .insert({
          zone_code: form.zone_code.trim().toUpperCase(),
          zone_name: form.zone_name.trim(),
          description: form.description.trim() || null,
          total_spaces: numSpaces,
        })
        .select()
        .single();

      if (zoneError) throw new Error(zoneError.message);

      // Bulk-insert parking spaces
      const spacesPayload = Array.from({ length: numSpaces }, (_, i) => {
        const num = i + 1;
        const isAccessible = num > numSpaces - accessibleCount;
        return {
          zone_id: zone.id,
          space_number: `${form.zone_code.trim().toUpperCase()}-${String(num).padStart(3, '0')}`,
          is_disabled_access: isAccessible,
          status: 'available',
        };
      });

      const { error: spacesError } = await supabase.from('parking_spaces').insert(spacesPayload);
      if (spacesError) throw new Error(spacesError.message);

      setForm(EMPTY_FORM);
      setShowCreateZone(false);
    } catch (e: any) {
      setCreateError(e.message ?? 'Failed to create zone');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827' }}>Parking Zones</h1>
        <button
          onClick={() => { setShowCreateZone(true); setCreateError(''); }}
          style={{
            padding: '9px 20px', borderRadius: 8, background: '#1A6B4A', color: '#fff',
            fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
          }}
        >
          + Create Zone
        </button>
      </div>
      <p style={{ color: '#6B7280', marginBottom: 32 }}>Real-time space availability</p>

      {/* Create Zone Modal */}
      {showCreateZone && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#fff', borderRadius: 20, padding: 32, width: '100%', maxWidth: 480,
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 4 }}>Create Parking Zone</h2>
            <p style={{ color: '#6B7280', fontSize: 13, marginBottom: 24 }}>
              Spaces are auto-generated (e.g. A-001, A-002…)
            </p>

            {createError && (
              <div style={{ background: '#FEE2E2', color: '#991B1B', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13 }}>
                {createError}
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: '0 0 120px' }}>
                <label style={labelStyle}>Zone code *</label>
                <input
                  value={form.zone_code}
                  onChange={(e) => updateForm('zone_code', e.target.value)}
                  placeholder="e.g. A"
                  maxLength={6}
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Zone name *</label>
                <input
                  value={form.zone_name}
                  onChange={(e) => updateForm('zone_name', e.target.value)}
                  placeholder="e.g. Ground Floor"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Description</label>
              <input
                value={form.description}
                onChange={(e) => updateForm('description', e.target.value)}
                placeholder="Optional notes about this zone"
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Total spaces *</label>
                <input
                  value={form.num_spaces}
                  onChange={(e) => updateForm('num_spaces', e.target.value)}
                  placeholder="50"
                  type="number"
                  min="1"
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Accessible spaces</label>
                <input
                  value={form.accessible_count}
                  onChange={(e) => updateForm('accessible_count', e.target.value)}
                  placeholder="0"
                  type="number"
                  min="0"
                  style={inputStyle}
                />
                <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>Will be the last N spaces</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={handleCreateZone}
                disabled={creating}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 10, background: '#1A6B4A', color: '#fff',
                  fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer',
                  opacity: creating ? 0.7 : 1,
                }}
              >
                {creating ? 'Creating…' : 'Create Zone'}
              </button>
              <button
                onClick={() => { setShowCreateZone(false); setForm(EMPTY_FORM); setCreateError(''); }}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 10, background: '#F3F4F6', color: '#374151',
                  fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {byZone.map((zone) => (
          <div
            key={zone.zone_id}
            onClick={() => setSelectedZone(selectedZone === zone.zone_code ? null : zone.zone_code)}
            style={{
              background: selectedZone === zone.zone_code ? '#E8F5EF' : '#fff',
              borderRadius: 12, padding: '16px 20px',
              border: `2px solid ${selectedZone === zone.zone_code ? '#1A6B4A' : '#E5E7EB'}`,
              cursor: 'pointer', minWidth: 180,
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8, background: '#1A6B4A',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 800, fontSize: 18,
              }}>{zone.zone_code}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{zone.zone_name}</div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>{zone.total} spaces</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, background: '#DCFCE7', color: '#166534', borderRadius: 999, padding: '2px 8px', fontWeight: 600 }}>
                {zone.available} free
              </span>
              <span style={{ fontSize: 12, background: '#FEF9C3', color: '#854D0E', borderRadius: 999, padding: '2px 8px', fontWeight: 600 }}>
                {zone.reserved} reserved
              </span>
              <span style={{ fontSize: 12, background: '#FEE2E2', color: '#991B1B', borderRadius: 999, padding: '2px 8px', fontWeight: 600 }}>
                {zone.occupied} occupied
              </span>
            </div>
          </div>
        ))}
        {!loading && byZone.length === 0 && (
          <div style={{ color: '#9CA3AF', fontSize: 14, padding: 16 }}>
            No zones yet. Click "+ Create Zone" to add one.
          </div>
        )}
      </div>

      <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
          {selectedZone ? `Zone ${selectedZone} — Space Map` : 'All Zones Occupancy Chart'}
        </h2>
        {loading ? <p style={{ color: '#9CA3AF' }}>Loading…</p> : (
          selectedZone
            ? <LiveSpaceGrid spaces={spaces} zoneCode={selectedZone} />
            : <OccupancyHeatmap zones={byZone} />
        )}
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #D1D5DB',
  fontSize: 14, outline: 'none', boxSizing: 'border-box', color: '#111827',
};
