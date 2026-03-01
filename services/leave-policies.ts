import { supabase } from '@/lib/supabase/client';
import type { LeavePolicy } from '@/types/database';

export async function getLeavePolicies(instituteId: string): Promise<LeavePolicy[]> {
  const { data, error } = await supabase
    .from('leave_policies')
    .select('*')
    .eq('institute_id', instituteId)
    .order('leave_type');

  if (error) throw error;
  return data || [];
}

export async function createLeavePolicy(policy: Omit<LeavePolicy, 'id' | 'created_at' | 'updated_at'>): Promise<LeavePolicy> {
  const { data, error } = await supabase
    .from('leave_policies')
    .insert(policy)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteLeavePolicy(id: string): Promise<void> {
  const { error } = await supabase
    .from('leave_policies')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
