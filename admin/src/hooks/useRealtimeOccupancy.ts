import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface ZoneOccupancy {
  zone_id: string;
  zone_name: string;
  zone_code: string;
  total: number;
  available: number;
  reserved: number;
  occupied: number;
  occupancy_pct: number;
}

export interface SpaceRow {
  id: string;
  zone_id: string;
  space_number: string;
  status: string;
  is_disabled_access: boolean;
  zone?: { zone_name: string; zone_code: string };
}

export function useRealtimeOccupancy() {
  const [spaces, setSpaces] = useState<SpaceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      const { data } = await supabase
        .from('parking_spaces')
        .select('*, zone:parking_zones(zone_name, zone_code)')
        .order('space_number');
      if (data) setSpaces(data as SpaceRow[]);
      setLoading(false);
    }

    fetchAll();

    const channel = supabase
      .channel('admin-spaces')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'parking_spaces' }, (payload) => {
        setSpaces((prev) =>
          prev.map((s) => (s.id === payload.new.id ? { ...s, ...payload.new } : s))
        );
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const byZone = spaces.reduce<Record<string, ZoneOccupancy>>((acc, space) => {
    const zid = space.zone_id;
    if (!acc[zid]) {
      acc[zid] = {
        zone_id: zid,
        zone_name: (space.zone as any)?.zone_name ?? zid,
        zone_code: (space.zone as any)?.zone_code ?? '?',
        total: 0, available: 0, reserved: 0, occupied: 0, occupancy_pct: 0,
      };
    }
    acc[zid].total++;
    if (space.status === 'available') acc[zid].available++;
    else if (space.status === 'reserved') acc[zid].reserved++;
    else if (space.status === 'occupied') acc[zid].occupied++;
    return acc;
  }, {});

  Object.values(byZone).forEach((z) => {
    z.occupancy_pct = z.total > 0 ? Math.round(((z.reserved + z.occupied) / z.total) * 100) : 0;
  });

  const totalSpaces = spaces.length;
  const totalAvailable = spaces.filter((s) => s.status === 'available').length;
  const totalOccupied = spaces.filter((s) => s.status !== 'available' && s.status !== 'inactive').length;

  return { spaces, byZone: Object.values(byZone), totalSpaces, totalAvailable, totalOccupied, loading };
}
