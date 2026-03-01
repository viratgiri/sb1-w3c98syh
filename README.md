# HRMS - Multi-Tenant HR Management System

A production-ready, multi-tenant HR Management System built with Next.js, Supabase, and Tailwind CSS.

## 🚀 Quick Start - Demo Access

### Option 1: Self-Registration (Easiest)

1. Open the application
2. Click "Register here" on the login page
3. Fill in your details:
   - Full Name: Your Name
   - Email: your@email.com
   - Password: (minimum 6 characters)
   - Role: Choose your role (InstituteAdmin, HR, or Employee)
4. Click "Create Account"
5. Login with your credentials

### Option 2: Manual Setup via Supabase

If you prefer to set up users manually:

1. **Create Auth Users** in Supabase Dashboard:
   - Go to: Authentication → Users → Add User
   - Create user with email and password
   - ✅ Check "Auto Confirm User"

2. **Run the SQL** from `DEMO_SETUP.sql`:
   - Replace the USER_IDs with actual IDs from step 1
   - Run in Supabase SQL Editor

3. **Login** with the credentials you created

## 📋 Demo Credentials Template

After using Option 1 or 2 above, you can login with:

**Institute Admin** (Full Access):
- Email: `admin@sgi.edu`
- Password: `Admin@123` (if you created it)

**HR Manager** (Employee & Payroll Management):
- Email: `hr@sgi.edu`
- Password: `Hr@123`

**Employee** (Limited Access):
- Email: `employee@sgi.edu`
- Password: `Employee@123`

## ✨ Features

### Multi-Tenant Architecture
- ✅ Complete data isolation by institute
- ✅ Row-Level Security (RLS) for all tables
- ✅ Support for multiple institutes

### Authentication & Authorization
- ✅ Supabase-based authentication
- ✅ Role-based access control (SuperAdmin, InstituteAdmin, HR, Employee)
- ✅ Automatic role-based redirects
- ✅ Self-registration with role selection

### Employee Management
- ✅ Employee directory with search and filters
- ✅ Filter by department and designation
- ✅ Employee profiles with contact information
- ✅ Active/Inactive status tracking

### Leave Management
- ✅ Employee leave application
- ✅ Multi-level approval workflow
- ✅ Leave types: Annual, Sick, Casual
- ✅ Leave balance tracking
- ✅ Status indicators (Pending, Approved, Rejected)

### Payroll Engine
- ✅ Automatic salary calculation: Basic + HRA - LOP
- ✅ Configurable working days per month
- ✅ Monthly payslip generation
- ✅ Payment status tracking (Draft, Processed, Paid)
- ✅ Employee payslip history view

### Institute Settings
- ✅ Customizable leave policies
- ✅ Configurable days per leave type
- ✅ Theme color customization
- ✅ Working days configuration
- ✅ Logo upload support

### Professional UI
- ✅ Clean, enterprise-grade design
- ✅ Responsive layout (mobile, tablet, desktop)
- ✅ Professional blue color scheme
- ✅ Role-based sidebar navigation
- ✅ Dashboard with statistics

## 🏗️ Technical Architecture

### Tech Stack
- **Framework**: Next.js 13 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **UI Library**: Shadcn/UI + Tailwind CSS
- **Language**: TypeScript
- **Icons**: Lucide React

### Project Structure
```
├── app/                    # Next.js app directory
│   ├── dashboard/         # Protected dashboard routes
│   ├── login/            # Login page
│   └── register/         # Registration page
├── components/           # Reusable UI components
│   └── ui/              # Shadcn/UI components
├── contexts/            # React contexts (Auth)
├── services/            # Database service layer
│   ├── employees.ts
│   ├── leaves.ts
│   ├── payroll.ts
│   ├── institutes.ts
│   └── users.ts
├── types/               # TypeScript type definitions
└── lib/                # Utilities and helpers
    └── supabase/       # Supabase client
```

### Database Schema

**Core Tables**:
- `institutes` - Multi-tenant institute data
- `user_profiles` - User information and roles
- `employees` - Employee records
- `departments` - Department organization
- `designations` - Job positions
- `leave_policies` - Configurable leave policies
- `leave_requests` - Leave applications
- `payroll_records` - Salary and payment data
- `institute_settings` - Customization settings

All tables have RLS enabled for data security.

## 🎯 User Roles & Permissions

### SuperAdmin
- Access all institutes
- Manage all data across system
- Create new institutes

### InstituteAdmin
- Full access within their institute
- Manage employees, payroll, leaves
- Configure institute settings
- Manage leave policies

### HR
- Manage employees
- Process payroll
- Approve/reject leave requests
- View all institute data

### Employee
- View own profile
- Apply for leaves
- View own payslips
- View leave history

## 🔧 Configuration

### Institute Settings
Pre-configured for **Sanjay Ghodawat Institute**:
- Institute ID: `a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11`
- Leave Policies: Annual (12), Sick (7), Casual (5)
- Departments: CS, Mechanical, Administration, HR
- Designations: Professor, Assistant Professor, Lecturer, etc.

### Environment Variables
Required in `.env`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 📦 Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start development server
npm run dev
```

## 🚢 Deployment

The application is production-ready and can be deployed to:
- **Netlify** (netlify.toml included)
- **Vercel**
- Any Node.js hosting platform

## 📝 Common Tasks

### Add a New Employee
1. Login as InstituteAdmin or HR
2. Go to Employees → Add Employee
3. Fill in employee details
4. Assign department and designation
5. Set salary (Basic + HRA)

### Process Monthly Payroll
1. Login as InstituteAdmin or HR
2. Go to Payroll
3. Select month and employee
4. System calculates: Basic + HRA - LOP
5. Review and mark as Processed/Paid

### Approve Leave Requests
1. Login as HR or InstituteAdmin
2. Go to Leaves
3. Review pending requests
4. Click Approve or Reject
5. Employee receives updated status

### Customize Leave Policies
1. Login as InstituteAdmin
2. Go to Settings
3. Add/modify leave types
4. Set days allowed per type
5. Save changes

## 🔒 Security Features

- Row-Level Security (RLS) on all tables
- Data isolation by institute_id
- Role-based access control
- Secure authentication with Supabase
- Protected API routes
- Input validation and sanitization

## 🐛 Troubleshooting

**Can't login?**
- Verify user exists in Supabase Auth
- Check user_profile record exists
- Confirm password is correct

**No data showing?**
- Verify institute_id matches
- Check RLS policies
- Review browser console for errors

**Registration not working?**
- Ensure Supabase Auth is enabled
- Check email confirmation settings
- Verify database connection

## 📄 License

This project is built for Sanjay Ghodawat Institute.

## 🙏 Support

For issues or questions:
1. Check the browser console for errors
2. Review Supabase logs
3. Verify database RLS policies
4. Check authentication status

---

**Built with ❤️ for Sanjay Ghodawat Institute**
