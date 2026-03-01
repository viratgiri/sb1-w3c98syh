import { supabase } from '@/lib/supabase/client';
import type { PayrollRecord, Employee, UserProfile } from '@/types/database';

export interface PayrollWithDetails extends PayrollRecord {
  employees: Employee & {
    user_profiles: UserProfile;
  };
}

export async function getPayrollRecords(instituteId: string, month?: number, year?: number) {
  let query = supabase
    .from('payroll_records')
    .select(`
      *,
      employees!inner(
        *,
        user_profiles(*)
      )
    `)
    .eq('institute_id', instituteId);

  if (month) query = query.eq('month', month);
  if (year) query = query.eq('year', year);

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data as PayrollWithDetails[];
}

export async function calculatePayroll(
  employeeId: string,
  month: number,
  year: number,
  lopDays: number = 0
): Promise<Omit<PayrollRecord, 'id' | 'created_at' | 'updated_at'>> {
  const { data: employee } = await supabase
    .from('employees')
    .select('*')
    .eq('id', employeeId)
    .maybeSingle();

  if (!employee) throw new Error('Employee not found');

  const { data: settings } = await supabase
    .from('institute_settings')
    .select('working_days_per_month')
    .eq('institute_id', employee.institute_id)
    .maybeSingle();

  const workingDays = settings?.working_days_per_month || 26;
  const basicSalary = Number(employee.basic_salary);
  const hra = Number(employee.hra);
  const grossSalary = basicSalary + hra;

  const perDaySalary = grossSalary / workingDays;
  const lopAmount = perDaySalary * lopDays;
  const netSalary = grossSalary - lopAmount;

  return {
    employee_id: employeeId,
    institute_id: employee.institute_id,
    month,
    year,
    basic_salary: basicSalary,
    hra,
    lop_days: lopDays,
    lop_amount: Math.round(lopAmount * 100) / 100,
    gross_salary: grossSalary,
    net_salary: Math.round(netSalary * 100) / 100,
    status: 'Draft',
  };
}

export async function createPayrollRecord(payroll: Omit<PayrollRecord, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('payroll_records')
    .insert(payroll)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updatePayrollStatus(id: string, status: 'Draft' | 'Processed' | 'Paid') {
  const { data, error } = await supabase
    .from('payroll_records')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
