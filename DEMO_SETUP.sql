-- ============================================
-- DEMO USER SETUP FOR HRMS
-- ============================================
-- This script creates demo users for testing the system
-- Run this in Supabase SQL Editor after creating auth users

-- IMPORTANT: You must create auth users in Supabase Auth Dashboard first!
-- Then replace the USER_IDs below with actual IDs from auth.users

-- ============================================
-- STEP 1: Create Auth Users in Supabase Dashboard
-- ============================================
-- Go to: Authentication → Users → Add User
-- Create these users (remember to check "Auto Confirm"):
--
-- 1. Admin User:
--    Email: admin@sgi.edu
--    Password: Admin@123
--
-- 2. HR User:
--    Email: hr@sgi.edu
--    Password: Hr@123
--
-- 3. Employee User:
--    Email: employee@sgi.edu
--    Password: Employee@123

-- ============================================
-- STEP 2: Copy User IDs from Auth Dashboard
-- ============================================
-- After creating each user, copy their ID and paste below

-- ============================================
-- STEP 3: Run this SQL (Replace the IDs)
-- ============================================

-- Admin User Profile
INSERT INTO user_profiles (id, email, full_name, role, institute_id)
VALUES (
  'REPLACE_WITH_ADMIN_USER_ID',  -- Replace this with actual admin user ID
  'admin@sgi.edu',
  'Admin User',
  'InstituteAdmin',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
)
ON CONFLICT (id) DO NOTHING;

-- HR User Profile
INSERT INTO user_profiles (id, email, full_name, role, institute_id)
VALUES (
  'REPLACE_WITH_HR_USER_ID',  -- Replace this with actual HR user ID
  'hr@sgi.edu',
  'HR Manager',
  'HR',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
)
ON CONFLICT (id) DO NOTHING;

-- Employee User Profile
INSERT INTO user_profiles (id, email, full_name, role, institute_id)
VALUES (
  'REPLACE_WITH_EMPLOYEE_USER_ID',  -- Replace this with actual employee user ID
  'employee@sgi.edu',
  'John Doe',
  'Employee',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
)
ON CONFLICT (id) DO NOTHING;

-- Create Employee Record for the Employee User
INSERT INTO employees (
  user_id,
  institute_id,
  employee_code,
  department_id,
  designation_id,
  date_of_joining,
  phone,
  address,
  basic_salary,
  hra,
  is_active
)
SELECT
  'REPLACE_WITH_EMPLOYEE_USER_ID',  -- Replace this
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'EMP001',
  d.id,
  des.id,
  '2024-01-01',
  '+91 9876543210',
  'Kolhapur, Maharashtra',
  50000,
  15000,
  true
FROM departments d
CROSS JOIN designations des
WHERE d.code = 'CS' AND des.name = 'Assistant Professor'
LIMIT 1
ON CONFLICT (user_id) DO NOTHING;

-- Create sample payroll record for employee
INSERT INTO payroll_records (
  employee_id,
  institute_id,
  month,
  year,
  basic_salary,
  hra,
  lop_days,
  lop_amount,
  gross_salary,
  net_salary,
  status
)
SELECT
  e.id,
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  12,
  2024,
  50000,
  15000,
  0,
  0,
  65000,
  65000,
  'Paid'
FROM employees e
WHERE e.employee_code = 'EMP001'
ON CONFLICT (employee_id, month, year) DO NOTHING;

-- Verify the setup
SELECT
  'Setup Complete!' as message,
  COUNT(*) as user_count
FROM user_profiles
WHERE institute_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
