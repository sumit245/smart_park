import type { SpaceRow } from '../hooks/useRealtimeOccupancy';
import { Lineicons } from '@lineiconshq/react-lineicons';
import { Wheelchair1Outlined } from '@lineiconshq/free-icons';

const STATUS_COLOR: Record<string, string> = {
  available: '#22C55E',
  reserved: '#F59E0B',
  occupied: '#EF4444',
  inactive: '#9CA3AF',
};

interface LiveSpaceGridProps {
  spaces: SpaceRow[];
  zoneCode?: string;
}

export function LiveSpaceGrid({ spaces, zoneCode }: LiveSpaceGridProps) {
  const filtered = zoneCode ? spaces.filter((s) => (s.zone as any)?.zone_code === zoneCode) : spaces;

  return (
    <div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['available', 'reserved', 'occupied'] as const).map((s) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: STATUS_COLOR[s] }} />
            <span style={{ fontSize: 12, color: '#6B7280', textTransform: 'capitalize' }}>{s}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {filtered.map((space) => (
          <div
            key={space.id}
            title={`${space.space_number} — ${space.status}`}
            style={{
              width: 52, height: 52, borderRadius: 8,
              border: `2px solid ${STATUS_COLOR[space.status] ?? '#9CA3AF'}`,
              background: '#fff',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: '#374151',
              cursor: 'default', position: 'relative',
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: 4, background: STATUS_COLOR[space.status], marginBottom: 2 }} />
            {space.space_number}
            {space.is_disabled_access && (
              <span style={{ position: 'absolute', top: 2, right: 3, display: 'flex' }}>
                <Lineicons icon={Wheelchair1Outlined} size={9} color="#6B7280" />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
