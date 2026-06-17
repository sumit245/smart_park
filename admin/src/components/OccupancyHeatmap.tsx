import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts';
import type { ZoneOccupancy } from '../hooks/useRealtimeOccupancy';

interface OccupancyHeatmapProps {
  zones: ZoneOccupancy[];
}

export function OccupancyHeatmap({ zones }: OccupancyHeatmapProps) {
  const data = zones.map((z) => ({
    name: z.zone_code,
    Available: z.available,
    Reserved: z.reserved,
    Occupied: z.occupied,
    fullName: z.zone_name,
  }));

  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
          <XAxis dataKey="name" tick={{ fontSize: 13, fontWeight: 700 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value: number, name: string) => [`${value} spaces`, name]}
            labelFormatter={(label, payload) => (payload?.[0] as any)?.payload?.fullName ?? label}
          />
          <Legend />
          <Bar dataKey="Available" stackId="a" fill="#22C55E" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Reserved" stackId="a" fill="#F59E0B" />
          <Bar dataKey="Occupied" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
