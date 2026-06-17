import { supabase } from './supabase';
import type { City, Area } from '../types';

export async function getCities(): Promise<City[]> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return data as City[];
}

export async function getAreasByCity(cityId: string, search?: string): Promise<Area[]> {
  let query = supabase
    .from('areas')
    .select('*')
    .eq('city_id', cityId)
    .order('name');
  if (search) query = query.ilike('name', `%${search}%`);
  const { data, error } = await (query as any).limit(20);
  if (error) throw error;
  return data as Area[];
}

export async function upsertArea(cityId: string, name: string, userId: string): Promise<Area> {
  const trimmed = name.trim();
  const { data: existing } = await supabase
    .from('areas')
    .select('*')
    .eq('city_id', cityId)
    .ilike('name', trimmed)
    .maybeSingle();
  if (existing) return existing as Area;

  const { data, error } = await supabase
    .from('areas')
    .insert({ city_id: cityId, name: trimmed, created_by: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Area;
}
