import { useEffect, useState } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { getAllSpaces, getZoneWithSpaces } from '../api/parking';
import { subscribeToZoneSpaces, subscribeToAllSpaces, unsubscribe } from '../api/realtime';
import { ParkingSpace, ParkingZone } from '../types';

export function useRealtimeZoneSpaces(zoneId: string) {
  const [zone, setZone] = useState<ParkingZone | null>(null);
  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let channel: RealtimeChannel;

    async function init() {
      try {
        const z = await getZoneWithSpaces(zoneId);
        setZone(z);
        setSpaces(z.spaces ?? []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }

      channel = subscribeToZoneSpaces(zoneId, (updatedSpace) => {
        setSpaces((prev) =>
          prev.map((s) => (s.id === updatedSpace.id ? { ...s, ...updatedSpace } : s))
        );
      });
    }

    init();
    return () => {
      if (channel) unsubscribe(channel);
    };
  }, [zoneId]);

  return { zone, spaces, loading, error };
}

export function useRealtimeAllSpaces() {
  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let channel: RealtimeChannel;

    async function init() {
      try {
        const all = await getAllSpaces();
        setSpaces(all);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }

      channel = subscribeToAllSpaces((updatedSpace) => {
        setSpaces((prev) =>
          prev.map((s) => (s.id === updatedSpace.id ? { ...s, ...updatedSpace } : s))
        );
      });
    }

    init();
    return () => {
      if (channel) unsubscribe(channel);
    };
  }, []);

  const statsByZone = spaces.reduce<Record<string, { available: number; reserved: number; occupied: number; total: number }>>((acc, space) => {
    const zoneId = space.zone_id;
    if (!acc[zoneId]) acc[zoneId] = { available: 0, reserved: 0, occupied: 0, total: 0 };
    acc[zoneId].total++;
    if (space.status === 'available') acc[zoneId].available++;
    else if (space.status === 'reserved') acc[zoneId].reserved++;
    else if (space.status === 'occupied') acc[zoneId].occupied++;
    return acc;
  }, {});

  return { spaces, statsByZone, loading, error };
}
