import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { format } from 'date-fns';
import { Lineicons } from '@lineiconshq/react-lineicons';
import { StarFatOutlined } from '@lineiconshq/free-icons';

interface TripRow {
  id: string;
  departure_city: string;
  destination_city: string;
  departure_time: string;
  available_seats: number;
  status: string;
  driver?: { full_name: string; avg_rating: number };
  passengers?: { id: string }[];
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  open: { bg: '#DCFCE7', text: '#166534' },
  full: { bg: '#FEF9C3', text: '#854D0E' },
  in_progress: { bg: '#DBEAFE', text: '#1E40AF' },
  completed: { bg: '#F3F4F6', text: '#4B5563' },
  cancelled: { bg: '#FEE2E2', text: '#991B1B' },
};

export function Carpools() {
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('open');

  useEffect(() => {
    async function fetchTrips() {
      let query = supabase
        .from('carpool_trips')
        .select('id, departure_city, destination_city, departure_time, available_seats, status, driver:users!driver_id(full_name, avg_rating), passengers:carpool_passengers(id)')
        .order('departure_time', { ascending: false })
        .limit(100);

      if (filter !== 'all') query = query.eq('status', filter);

      const { data } = await query;
      if (data) setTrips(data as unknown as TripRow[]);
      setLoading(false);
    }
    fetchTrips();
  }, [filter]);

  const filterOptions = ['all', 'open', 'full', 'in_progress', 'completed', 'cancelled'];

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: '#111827' }}>Carpools</h1>
      <p style={{ color: '#6B7280', marginBottom: 24 }}>All carpool trips — employee coordination</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {filterOptions.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '7px 16px', borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: 'pointer',
              border: `1.5px solid ${filter === f ? '#1A6B4A' : '#E5E7EB'}`,
              background: filter === f ? '#E8F5EF' : '#fff',
              color: filter === f ? '#1A6B4A' : '#4B5563',
            }}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              {['Route', 'Departure', 'Driver', 'Passengers', 'Seats Left', 'Status'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>Loading…</td></tr>
            ) : trips.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>No trips found</td></tr>
            ) : trips.map((trip, i) => {
              const colors = STATUS_COLORS[trip.status] ?? STATUS_COLORS.cancelled;
              return (
                <tr key={trip.id} style={{ borderBottom: i < trips.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 700, fontSize: 14, color: '#111827' }}>
                    {trip.departure_city} → {trip.destination_city}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 13 }}>
                    {format(new Date(trip.departure_time), 'dd MMM HH:mm')}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>
                    {(trip.driver as any)?.full_name ?? '–'}
                    <span style={{ color: '#9CA3AF', fontSize: 11, marginLeft: 6, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      <Lineicons icon={StarFatOutlined} size={11} color="#F59E0B" />
                      {(trip.driver as any)?.avg_rating?.toFixed(1)}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 14, fontWeight: 700, color: '#2D7DD2' }}>
                    {trip.passengers?.length ?? 0}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 14, fontWeight: 700, color: '#1A6B4A' }}>
                    {trip.available_seats}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '3px 10px', background: colors.bg, color: colors.text }}>
                      {trip.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
