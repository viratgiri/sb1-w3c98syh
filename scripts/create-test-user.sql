-- Create a test user in Supabase
-- You need to run this AFTER creating a user in Supabase Auth Dashboard

-- Step 1: Go to Supabase Dashboard > Authentication > Users
-- Step 2: Click "Add User" and create with:
--   - Email: admin@sgi.edu
--   - Password: (your choice)
--   - Auto Confirm: Yes

-- Step 3: Copy the User ID from the created user

-- Step 4: Run this query, replacing YOUR_USER_ID with the actual ID:

INSERT INTO user_profiles (id, email, full_name, role, institute_id)
VALUES (
  'YOUR_USER_ID',
  'admin@sgi.edu',
  'System Administrator',
  'InstituteAdmin',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
);

-- To create additional test users:

-- HR User Example:
-- INSERT INTO user_profiles (id, email, full_name, role, institute_id)
-- VALUES (
--   'HR_USER_ID',
--   'hr@sgi.edu',
--   'HR Manager',
--   'HR',
--   'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
-- );

-- Employee User Example (also needs employee record):
-- INSERT INTO user_profiles (id, email, full_name, role, institute_id)
-- VALUES (
--   'EMPLOYEE_USER_ID',
--   'employee@sgi.edu',
--   'John Doe',
--   'Employee',
--   'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
-- );

-- INSERT INTO employees (user_id, institute_id, employee_code, date_of_joining, basic_salary, hra)
-- VALUES (
--   'EMPLOYEE_USER_ID',
--   'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
--   'EMP001',
--   '2024-01-01',
--   50000,
--   15000
-- );
