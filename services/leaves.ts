import { supabase } from '@/lib/supabase/client';
import type { LeaveRequest, Employee, UserProfile } from '@/types/database';

export interface LeaveRequestWithDetails extends LeaveRequest {
  employees: Employee & {
    user_profiles: UserProfile;
  };
  reviewer?: UserProfile;
}

export async function getLeaveRequests(instituteId: string, employeeId?: string) {
  let query = supabase
    .from('leave_requests')
    .select(`
      *,
      employees!inner(
        *,
        user_profiles(*)
      ),
      reviewer:user_profiles!leave_requests_reviewed_by_fkey(*)
    `)
    .eq('institute_id', instituteId);

  if (employeeId) {
    query = query.eq('employee_id', employeeId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data as LeaveRequestWithDetails[];
}

export async function createLeaveRequest(leave: Omit<LeaveRequest, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('leave_requests')
    .insert(leave)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateLeaveRequest(
  id: string,
  status: 'Approved' | 'Rejected',
  reviewedBy: string,
  reviewNotes?: string
) {
  const { data, error } = await supabase
    .from('leave_requests')
    .update({
      status,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString(),
      review_notes: reviewNotes,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getLeaveBalance(employeeId: string, leaveType: string, year: number) {
  const { data: employee } = await supabase
    .from('employees')
    .select('institute_id')
    .eq('id', employeeId)
    .maybeSingle();

  if (!employee) return { allowed: 0, taken: 0, balance: 0 };

  const { data: policy } = await supabase
    .from('leave_policies')
    .select('days_allowed')
    .eq('institute_id', employee.institute_id)
    .eq('leave_type', leaveType)
    .maybeSingle();

  const { data: requests } = await supabase
    .from('leave_requests')
    .select('days_count')
    .eq('employee_id', employeeId)
    .eq('leave_type', leaveType)
    .eq('status', 'Approved')
    .gte('from_date', `${year}-01-01`)
    .lte('to_date', `${year}-12-31`);

  const allowed = policy?.days_allowed || 0;
  const taken = requests?.reduce((sum, req) => sum + req.days_count, 0) || 0;

  return {
    allowed,
    taken,
    balance: allowed - taken,
  };
}
