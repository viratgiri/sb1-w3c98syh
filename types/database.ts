export type UserRole = 'SuperAdmin' | 'InstituteAdmin' | 'HR' | 'Employee';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';
export type PayrollStatus = 'Draft' | 'Processed' | 'Paid';

export interface Institute {
  id: string;
  name: string;
  code: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  institute_id: string | null;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  institute_id: string;
  name: string;
  code: string;
  created_at: string;
}

export interface Designation {
  id: string;
  institute_id: string;
  name: string;
  level: number;
  created_at: string;
}

export interface Employee {
  id: string;
  user_id: string;
  institute_id: string;
  employee_code: string;
  department_id: string | null;
  designation_id: string | null;
  date_of_joining: string;
  phone: string | null;
  address: string | null;
  basic_salary: number;
  hra: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LeavePolicy {
  id: string;
  institute_id: string;
  leave_type: string;
  days_allowed: number;
  created_at: string;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  institute_id: string;
  leave_type: string;
  from_date: string;
  to_date: string;
  days_count: number;
  reason: string;
  status: LeaveStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PayrollRecord {
  id: string;
  employee_id: string;
  institute_id: string;
  month: number;
  year: number;
  basic_salary: number;
  hra: number;
  lop_days: number;
  lop_amount: number;
  gross_salary: number;
  net_salary: number;
  status: PayrollStatus;
  created_at: string;
  updated_at: string;
}

export interface InstituteSettings {
  id: string;
  institute_id: string;
  theme_color: string;
  secondary_color: string;
  working_days_per_month: number;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      institutes: {
        Row: Institute;
        Insert: Omit<Institute, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Institute, 'id' | 'created_at' | 'updated_at'>>;
      };
      user_profiles: {
        Row: UserProfile;
        Insert: Omit<UserProfile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>;
      };
      departments: {
        Row: Department;
        Insert: Omit<Department, 'id' | 'created_at'>;
        Update: Partial<Omit<Department, 'id' | 'created_at'>>;
      };
      designations: {
        Row: Designation;
        Insert: Omit<Designation, 'id' | 'created_at'>;
        Update: Partial<Omit<Designation, 'id' | 'created_at'>>;
      };
      employees: {
        Row: Employee;
        Insert: Omit<Employee, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Employee, 'id' | 'created_at' | 'updated_at'>>;
      };
      leave_policies: {
        Row: LeavePolicy;
        Insert: Omit<LeavePolicy, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<LeavePolicy, 'id' | 'created_at' | 'updated_at'>>;
      };
      leave_requests: {
        Row: LeaveRequest;
        Insert: Omit<LeaveRequest, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<LeaveRequest, 'id' | 'created_at' | 'updated_at'>>;
      };
      payroll_records: {
        Row: PayrollRecord;
        Insert: Omit<PayrollRecord, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PayrollRecord, 'id' | 'created_at' | 'updated_at'>>;
      };
      institute_settings: {
        Row: InstituteSettings;
        Insert: Omit<InstituteSettings, 'id' | 'updated_at'>;
        Update: Partial<Omit<InstituteSettings, 'id' | 'updated_at'>>;
      };
    };
  };
}
