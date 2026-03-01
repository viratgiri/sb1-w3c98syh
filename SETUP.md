# HRMS Setup Guide

## Database Initialized

The database has been successfully set up with:
- Sanjay Ghodawat Institute pre-configured
- Default leave policies (Annual: 12 days, Sick: 7 days, Casual: 5 days)
- Departments: Computer Science, Mechanical Engineering, Administration, HR
- Designations: Professor, Assistant Professor, Lecturer, HR Manager, Admin Officer

## Getting Started

### 1. Create Your First User

Since this is a fresh installation, you'll need to create your first user account. You can do this in two ways:

#### Option A: Using Supabase Dashboard
1. Go to your Supabase dashboard
2. Navigate to Authentication > Users
3. Click "Add User" and create an account
4. Then manually insert a record in the `user_profiles` table:

```sql
INSERT INTO user_profiles (id, email, full_name, role, institute_id)
VALUES (
  'YOUR_USER_ID_FROM_AUTH',
  'admin@sgi.edu',
  'Admin User',
  'InstituteAdmin',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
);
```

#### Option B: Create a Simple Registration Script
You can temporarily enable public registration, or create a registration page accessible only during setup.

### 2. Login Credentials

After creating your user:
- Navigate to `/login`
- Enter your email and password
- You'll be redirected to the dashboard based on your role

### 3. User Roles

- **SuperAdmin**: Can manage all institutes and their data
- **InstituteAdmin**: Can manage everything within their institute
- **HR**: Can manage employees, leaves, and payroll within their institute
- **Employee**: Can view their own data, apply for leaves, and view payslips

### 4. Institute ID

The pre-configured institute ID is: `a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11`

Use this when creating user profiles for Sanjay Ghodawat Institute.

## Features Overview

### Employee Management
- Add new employees
- Assign departments and designations
- Track employee information
- Search and filter employees

### Leave Management
- Employees can apply for leaves
- HR/Managers approve or reject
- Track leave balances
- Multiple leave types (Annual, Sick, Casual)

### Payroll Processing
- Calculate salaries: Basic + HRA - LOP
- Generate monthly payslips
- Track payment status
- Employee can view their payslips

### Institute Settings
- Customize leave policies
- Set working days per month
- Configure theme colors
- Upload institute logo

## Quick Test User

To quickly test the system, create a user with these details:
- Email: admin@sgi.edu
- Password: (set your own)
- Role: InstituteAdmin
- Institute ID: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11

Then you can:
1. Add employees from the Employees page
2. Configure leave policies in Settings
3. Process payroll
4. Manage leave requests

## Support

For issues or questions, check the database logs in Supabase or review the browser console for any errors.
