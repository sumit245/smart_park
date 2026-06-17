import { supabase } from './supabase';
import { Car } from '../types';

export async function getUserCars(userId: string): Promise<Car[]> {
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Car[];
}

export async function addCar(car: Omit<Car, 'id' | 'created_at'>): Promise<Car> {
  const { data, error } = await supabase
    .from('cars')
    .insert(car)
    .select()
    .single();
  if (error) throw error;
  return data as Car;
}

export async function updateCar(carId: string, updates: Partial<Car>): Promise<Car> {
  const { data, error } = await supabase
    .from('cars')
    .update(updates)
    .eq('id', carId)
    .select()
    .single();
  if (error) throw error;
  return data as Car;
}

export async function deleteCar(carId: string): Promise<void> {
  const { error } = await supabase.from('cars').delete().eq('id', carId);
  if (error) throw error;
}
