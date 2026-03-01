"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Wallet,
  Settings,
  LogOut,
  Building2,
  FileText,
} from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: any;
  roles: string[];
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['SuperAdmin', 'InstituteAdmin', 'HR', 'Employee'],
  },
  {
    title: 'Employees',
    href: '/dashboard/employees',
    icon: Users,
    roles: ['SuperAdmin', 'InstituteAdmin', 'HR'],
  },
  {
    title: 'Leave Management',
    href: '/dashboard/leaves',
    icon: Calendar,
    roles: ['SuperAdmin', 'InstituteAdmin', 'HR', 'Employee'],
  },
  {
    title: 'Payroll',
    href: '/dashboard/payroll',
    icon: Wallet,
    roles: ['SuperAdmin', 'InstituteAdmin', 'HR'],
  },
  {
    title: 'My Payslips',
    href: '/dashboard/my-payslips',
    icon: FileText,
    roles: ['Employee'],
  },
  {
    title: 'Institutes',
    href: '/dashboard/institutes',
    icon: Building2,
    roles: ['SuperAdmin'],
  },
  {
    title: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
    roles: ['SuperAdmin', 'InstituteAdmin'],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { userProfile, signOut } = useAuth();

  const filteredNavItems = navItems.filter((item) =>
    userProfile?.role ? item.roles.includes(userProfile.role) : false
  );

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <div className="flex h-full w-64 flex-col bg-blue-900 text-white">
      <div className="flex h-16 items-center gap-2 border-b border-blue-800 px-6">
        <Building2 className="h-8 w-8" />
        <span className="text-xl font-bold">HRMS</span>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-800 text-white'
                    : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-blue-800 p-4">
        <div className="mb-3 px-3">
          <p className="text-sm font-medium">{userProfile?.full_name}</p>
          <p className="text-xs text-blue-200">{userProfile?.role}</p>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-blue-100 hover:bg-blue-800/50 hover:text-white"
          onClick={handleSignOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
