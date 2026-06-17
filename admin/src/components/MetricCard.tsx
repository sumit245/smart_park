import type { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  sub?: string;
  color?: string;
  icon?: ReactNode;
}

export function MetricCard({ title, value, sub, color = '#1A6B4A', icon }: MetricCardProps) {
  return (
    <div style={{
      background: '#fff', borderRadius: 16, padding: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)', flex: 1, minWidth: 160,
    }}>
      <div style={{ marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 36, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginTop: 4 }}>{title}</div>
      {sub && <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}
