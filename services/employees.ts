import { supabase } from '@/lib/supabase/client';
import type { Employee, Department, Designation, UserProfile } from '@/types/database';

export interface EmployeeWithDetails extends Employee {
  user_profiles: UserProfile;
  departments: Department | null;
  designations: Designation | null;
}

export async function getEmployees(instituteId: string) {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      *,
      user_profiles(*),
      departments(*),
      designations(*)
    `)
    .eq('institute_id', instituteId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as EmployeeWithDetails[];
}

export async function getEmployeeById(id: string) {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      *,
      user_profiles(*),
      departments(*),
      designations(*)
    `)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data as EmployeeWithDetails | null;
}

export async function createEmployee(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('employees')
    .insert(employee as any)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateEmployee(id: string, updates: Partial<Employee>) {
  const { data, error } = await supabase
    .from('employees')
    .update(updates as any)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
