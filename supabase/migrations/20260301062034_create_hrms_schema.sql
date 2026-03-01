/*
  # Multi-Tenant HRMS Database Schema

  ## Overview
  Complete database schema for a multi-tenant HR Management System with Row-Level Security (RLS) 
  for data isolation by institute_id.

  ## 1. New Tables

  ### institutes
  - `id` (uuid, primary key) - Unique identifier for each institute
  - `name` (text) - Institute name
  - `code` (text, unique) - Short code for institute
  - `logo_url` (text, nullable) - URL to institute logo
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  - `is_active` (boolean) - Active status

  ### user_profiles
  - `id` (uuid, primary key, references auth.users) - User ID from auth
  - `institute_id` (uuid, references institutes) - Institute association
  - `email` (text) - User email
  - `full_name` (text) - Full name
  - `role` (text) - User role: SuperAdmin, InstituteAdmin, HR, Employee
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### departments
  - `id` (uuid, primary key) - Department ID
  - `institute_id` (uuid, references institutes) - Institute association
  - `name` (text) - Department name
  - `code` (text) - Department code
  - `created_at` (timestamptz) - Creation timestamp

  ### designations
  - `id` (uuid, primary key) - Designation ID
  - `institute_id` (uuid, references institutes) - Institute association
  - `name` (text) - Designation title
  - `level` (integer) - Hierarchy level
  - `created_at` (timestamptz) - Creation timestamp

  ### employees
  - `id` (uuid, primary key) - Employee ID
  - `user_id` (uuid, references user_profiles) - Link to user profile
  - `institute_id` (uuid, references institutes) - Institute association
  - `employee_code` (text, unique) - Unique employee code
  - `department_id` (uuid, references departments) - Department
  - `designation_id` (uuid, references designations) - Designation
  - `date_of_joining` (date) - Joining date
  - `phone` (text, nullable) - Phone number
  - `address` (text, nullable) - Address
  - `basic_salary` (decimal) - Basic salary amount
  - `hra` (decimal) - House Rent Allowance
  - `is_active` (boolean) - Active employment status
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### leave_policies
  - `id` (uuid, primary key) - Policy ID
  - `institute_id` (uuid, references institutes) - Institute association
  - `leave_type` (text) - Type of leave (Annual, Sick, Casual, etc.)
  - `days_allowed` (integer) - Number of days allowed per year
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### leave_requests
  - `id` (uuid, primary key) - Request ID
  - `employee_id` (uuid, references employees) - Employee who requested
  - `institute_id` (uuid, references institutes) - Institute association
  - `leave_type` (text) - Type of leave
  - `from_date` (date) - Start date
  - `to_date` (date) - End date
  - `days_count` (integer) - Number of days
  - `reason` (text) - Reason for leave
  - `status` (text) - Status: Pending, Approved, Rejected
  - `reviewed_by` (uuid, references user_profiles, nullable) - Who reviewed
  - `reviewed_at` (timestamptz, nullable) - When reviewed
  - `review_notes` (text, nullable) - Review comments
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### payroll_records
  - `id` (uuid, primary key) - Payroll record ID
  - `employee_id` (uuid, references employees) - Employee
  - `institute_id` (uuid, references institutes) - Institute association
  - `month` (integer) - Month (1-12)
  - `year` (integer) - Year
  - `basic_salary` (decimal) - Basic salary for the month
  - `hra` (decimal) - HRA for the month
  - `lop_days` (integer) - Loss of Pay days
  - `lop_amount` (decimal) - LOP deduction amount
  - `gross_salary` (decimal) - Gross salary (Basic + HRA)
  - `net_salary` (decimal) - Net salary (Gross - LOP)
  - `status` (text) - Status: Draft, Processed, Paid
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### institute_settings
  - `id` (uuid, primary key) - Settings ID
  - `institute_id` (uuid, unique, references institutes) - Institute association
  - `theme_color` (text) - Primary theme color
  - `secondary_color` (text) - Secondary color
  - `working_days_per_month` (integer) - Default working days
  - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security

  All tables have Row-Level Security (RLS) enabled with policies that:
  - SuperAdmin can access all data across all institutes
  - InstituteAdmin can access all data within their institute
  - HR can access employee and payroll data within their institute
  - Employee can access only their own data

  ## 3. Important Notes

  - All tables use institute_id for multi-tenant data isolation
  - RLS policies enforce strict data boundaries
  - Cascading deletes are set up for referential integrity
  - Timestamps track creation and updates
  - Indexes on institute_id and foreign keys for performance
*/

-- Create institutes table
CREATE TABLE IF NOT EXISTS institutes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  logo_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  institute_id uuid REFERENCES institutes(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('SuperAdmin', 'InstituteAdmin', 'HR', 'Employee')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create departments table
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institute_id uuid NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(institute_id, code)
);

-- Create designations table
CREATE TABLE IF NOT EXISTS designations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institute_id uuid NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  name text NOT NULL,
  level integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  UNIQUE(institute_id, name)
);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  institute_id uuid NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  employee_code text UNIQUE NOT NULL,
  department_id uuid REFERENCES departments(id) ON DELETE SET NULL,
  designation_id uuid REFERENCES designations(id) ON DELETE SET NULL,
  date_of_joining date NOT NULL,
  phone text,
  address text,
  basic_salary decimal(10,2) DEFAULT 0,
  hra decimal(10,2) DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create leave_policies table
CREATE TABLE IF NOT EXISTS leave_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institute_id uuid NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  leave_type text NOT NULL,
  days_allowed integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(institute_id, leave_type)
);

-- Create leave_requests table
CREATE TABLE IF NOT EXISTS leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  institute_id uuid NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  leave_type text NOT NULL,
  from_date date NOT NULL,
  to_date date NOT NULL,
  days_count integer NOT NULL,
  reason text NOT NULL,
  status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  reviewed_by uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payroll_records table
CREATE TABLE IF NOT EXISTS payroll_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  institute_id uuid NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  year integer NOT NULL,
  basic_salary decimal(10,2) NOT NULL,
  hra decimal(10,2) NOT NULL,
  lop_days integer DEFAULT 0,
  lop_amount decimal(10,2) DEFAULT 0,
  gross_salary decimal(10,2) NOT NULL,
  net_salary decimal(10,2) NOT NULL,
  status text DEFAULT 'Draft' CHECK (status IN ('Draft', 'Processed', 'Paid')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, month, year)
);

-- Create institute_settings table
CREATE TABLE IF NOT EXISTS institute_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institute_id uuid UNIQUE NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  theme_color text DEFAULT '#1e40af',
  secondary_color text DEFAULT '#f59e0b',
  working_days_per_month integer DEFAULT 26,
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_institute ON user_profiles(institute_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_departments_institute ON departments(institute_id);
CREATE INDEX IF NOT EXISTS idx_designations_institute ON designations(institute_id);
CREATE INDEX IF NOT EXISTS idx_employees_institute ON employees(institute_id);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_designation ON employees(designation_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_institute ON leave_requests(institute_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_payroll_institute ON payroll_records(institute_id);
CREATE INDEX IF NOT EXISTS idx_payroll_employee ON payroll_records(employee_id);

-- Enable Row Level Security on all tables
ALTER TABLE institutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE designations ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE institute_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for institutes table
CREATE POLICY "SuperAdmin can view all institutes"
  ON institutes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'SuperAdmin'
    )
  );

CREATE POLICY "Users can view their own institute"
  ON institutes FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

CREATE POLICY "SuperAdmin can insert institutes"
  ON institutes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'SuperAdmin'
    )
  );

CREATE POLICY "InstituteAdmin can update own institute"
  ON institutes FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin')
    )
  )
  WITH CHECK (
    id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin')
    )
  );

-- RLS Policies for user_profiles table
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "SuperAdmin can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.role = 'SuperAdmin'
    )
  );

CREATE POLICY "InstituteAdmin and HR can view institute profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('InstituteAdmin', 'HR')
    )
  );

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- RLS Policies for departments table
CREATE POLICY "Users can view departments in their institute"
  ON departments FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'SuperAdmin'
    )
  );

CREATE POLICY "InstituteAdmin and HR can manage departments"
  ON departments FOR ALL
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

-- RLS Policies for designations table
CREATE POLICY "Users can view designations in their institute"
  ON designations FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'SuperAdmin'
    )
  );

CREATE POLICY "InstituteAdmin and HR can manage designations"
  ON designations FOR ALL
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

-- RLS Policies for employees table
CREATE POLICY "Users can view own employee record"
  ON employees FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "InstituteAdmin and HR can view institute employees"
  ON employees FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

CREATE POLICY "InstituteAdmin and HR can manage employees"
  ON employees FOR ALL
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

-- RLS Policies for leave_policies table
CREATE POLICY "Users can view leave policies in their institute"
  ON leave_policies FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'SuperAdmin'
    )
  );

CREATE POLICY "InstituteAdmin can manage leave policies"
  ON leave_policies FOR ALL
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin')
    )
  );

-- RLS Policies for leave_requests table
CREATE POLICY "Employees can view own leave requests"
  ON leave_requests FOR SELECT
  TO authenticated
  USING (
    employee_id IN (
      SELECT id FROM employees
      WHERE employees.user_id = auth.uid()
    )
  );

CREATE POLICY "HR and InstituteAdmin can view institute leave requests"
  ON leave_requests FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

CREATE POLICY "Employees can create leave requests"
  ON leave_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    employee_id IN (
      SELECT id FROM employees
      WHERE employees.user_id = auth.uid()
    )
    AND
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

CREATE POLICY "HR and InstituteAdmin can update leave requests"
  ON leave_requests FOR UPDATE
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

-- RLS Policies for payroll_records table
CREATE POLICY "Employees can view own payroll"
  ON payroll_records FOR SELECT
  TO authenticated
  USING (
    employee_id IN (
      SELECT id FROM employees
      WHERE employees.user_id = auth.uid()
    )
  );

CREATE POLICY "HR and InstituteAdmin can view institute payroll"
  ON payroll_records FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

CREATE POLICY "HR and InstituteAdmin can manage payroll"
  ON payroll_records FOR ALL
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin', 'HR')
    )
  );

-- RLS Policies for institute_settings table
CREATE POLICY "Users can view own institute settings"
  ON institute_settings FOR SELECT
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'SuperAdmin'
    )
  );

CREATE POLICY "InstituteAdmin can update institute settings"
  ON institute_settings FOR ALL
  TO authenticated
  USING (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin')
    )
  )
  WITH CHECK (
    institute_id IN (
      SELECT institute_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('SuperAdmin', 'InstituteAdmin')
    )
  );