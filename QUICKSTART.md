# Quick Start Guide - HRMS

## Your Application is Ready!

The HRMS has been successfully built and deployed. Here's how to access it:

## Database Setup ✅

The database has been initialized with:
- **Institute**: Sanjay Ghodawat Institute (SGI)
- **Leave Policies**: Annual (12 days), Sick (7 days), Casual (5 days)
- **Departments**: CS, Mechanical, Administration, HR
- **Designations**: Professor, Assistant Professor, Lecturer, HR Manager, Admin Officer

## Create Your First User

### Step 1: Create Auth User in Supabase

1. Open your Supabase dashboard: https://dzwwmxioatumzfwrqdjj.supabase.co
2. Go to **Authentication** → **Users**
3. Click **"Add User"**
4. Enter:
   - Email: `admin@sgi.edu`
   - Password: Choose a secure password
   - ✅ Check "Auto Confirm User"
5. Click **"Create User"**
6. **Copy the User ID** from the created user (looks like: `abc123...`)

### Step 2: Create User Profile

1. In Supabase, go to **SQL Editor**
2. Run this query (replace `YOUR_USER_ID` with the ID you copied):

```sql
INSERT INTO user_profiles (id, email, full_name, role, institute_id)
VALUES (
  'YOUR_USER_ID',
  'admin@sgi.edu',
  'System Administrator',
  'InstituteAdmin',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
);
```

### Step 3: Access the Application

The application is now ready to use! Simply refresh the preview and:

1. You'll be redirected to the login page
2. Enter:
   - Email: `admin@sgi.edu`
   - Password: (the password you set)
3. Click **Sign In**

You'll be taken to the dashboard where you can:
- Add employees
- Manage leaves
- Process payroll
- Configure institute settings

## User Roles

Create different users for testing:

### InstituteAdmin (Full Access)
- Can manage everything in the institute
- Access to all features

### HR (Management Access)
- Manage employees
- Process payroll
- Approve/reject leaves

### Employee (Limited Access)
- View own payslips
- Apply for leaves
- View leave history

## Next Steps

1. **Add Employees**: Go to Employees → Add Employee
2. **Configure Settings**: Go to Settings to customize leave policies and colors
3. **Process Payroll**: Go to Payroll to calculate monthly salaries
4. **Manage Leaves**: Review and approve leave requests

## Institute ID Reference

When creating users, use this Institute ID for Sanjay Ghodawat Institute:
```
a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11
```

## Test Credentials Template

After following the steps above, you can login with:
- **Email**: admin@sgi.edu
- **Password**: (your chosen password)
- **Role**: InstituteAdmin

## Features Available

✅ Multi-tenant architecture with RLS
✅ Role-based access control
✅ Employee directory with search/filters
✅ Leave management with approval workflow
✅ Payroll calculation (Basic + HRA - LOP)
✅ Customizable leave policies
✅ Professional enterprise UI
✅ Responsive design

## Troubleshooting

**Can't see data?**
- Ensure you created the user profile (Step 2)
- Check that the institute_id matches

**Login not working?**
- Verify the user was created in Supabase Auth
- Confirm password is correct
- Check browser console for errors

**Need help?**
- Check Supabase logs
- Review browser console
- Verify database tables have data

## Production Deployment

The application is production-ready and can be deployed to:
- Netlify (netlify.toml included)
- Vercel
- Any Node.js hosting platform

Enjoy your new HRMS! 🎉
