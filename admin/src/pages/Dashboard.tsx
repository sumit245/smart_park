import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRealtimeOccupancy } from '../hooks/useRealtimeOccupancy';
import { MetricCard } from '../components/MetricCard';
import { OccupancyHeatmap } from '../components/OccupancyHeatmap';
import { LiveSpaceGrid } from '../components/LiveSpaceGrid';
import { Lineicons } from '@lineiconshq/react-lineicons';
import { UserMultiple4Outlined, Car2Outlined, MapMarker1Outlined, BarChart4Outlined } from '@lineiconshq/free-icons';

interface DashboardStats {
  totalUsers: number;
  activeTrips: number;
  todayReservations: number;
}

export function Dashboard() {
  const { spaces, byZone, totalSpaces, totalAvailable, totalOccupied, loading } = useRealtimeOccupancy();
  const [stats, setStats] = useState<DashboardStats>({ totalUsers: 0, activeTrips: 0, todayReservations: 0 });

  useEffect(() => {
    async function fetchStats() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [users, trips, reservations] = await Promise.all([
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('carpool_trips').select('id', { count: 'exact', head: true }).in('status', ['open', 'full', 'in_progress']),
        supabase.from('parking_reservations').select('id', { count: 'exact', head: true }).eq('status', 'active').gte('reserved_from', today.toISOString()),
      ]);

      setStats({
        totalUsers: users.count ?? 0,
        activeTrips: trips.count ?? 0,
        todayReservations: reservations.count ?? 0,
      });
    }

    fetchStats();
    const interval = setInterval(fetchStats, 30_000);
    return () => clearInterval(interval);
  }, []);

  const occupancyPct = totalSpaces > 0 ? Math.round((totalOccupied / totalSpaces) * 100) : 0;

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: '#111827' }}>Dashboard</h1>
      <p style={{ color: '#6B7280', marginBottom: 32 }}>Live overview — updates in real time</p>

      <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
        <MetricCard icon={<Lineicons icon={UserMultiple4Outlined} size={28} color="#1A6B4A" />} title="Total Employees" value={stats.totalUsers} sub="registered accounts" />
        <MetricCard icon={<Lineicons icon={Car2Outlined} size={28} color="#2D7DD2" />} title="Active Carpools" value={stats.activeTrips} sub="open or in-progress" color="#2D7DD2" />
        <MetricCard icon={<Lineicons icon={MapMarker1Outlined} size={28} color="#F4A261" />} title="Today's Reservations" value={stats.todayReservations} sub="active bookings" color="#F4A261" />
        <MetricCard icon={<Lineicons icon={BarChart4Outlined} size={28} color={occupancyPct > 80 ? '#EF4444' : '#1A6B4A'} />} title="Parking Occupancy" value={`${occupancyPct}%`} sub={`${totalOccupied} of ${totalSpaces} spaces taken`} color={occupancyPct > 80 ? '#EF4444' : '#1A6B4A'} />
      </div>

      <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#111827' }}>Zone Occupancy</h2>
        {loading ? <p style={{ color: '#9CA3AF' }}>Loading…</p> : <OccupancyHeatmap zones={byZone} />}
      </div>

      <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#111827' }}>All Spaces — Live View</h2>
        {loading ? <p style={{ color: '#9CA3AF' }}>Loading…</p> : <LiveSpaceGrid spaces={spaces} />}
      </div>
    </div>
  );
}
