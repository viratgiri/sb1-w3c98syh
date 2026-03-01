"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/supabase/client';
import { Users, Calendar, Wallet, CheckCircle } from 'lucide-react';

export default function DashboardPage() {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingLeaves: 0,
    processedPayroll: 0,
  });

  useEffect(() => {
    if (userProfile?.institute_id) {
      fetchStats();
    }
  }, [userProfile]);

  const fetchStats = async () => {
    if (!userProfile?.institute_id) return;

    const [employeesRes, leavesRes, payrollRes] = await Promise.all([
      supabase
        .from('employees')
        .select('id', { count: 'exact', head: true })
        .eq('institute_id', userProfile.institute_id)
        .eq('is_active', true),
      supabase
        .from('leave_requests')
        .select('id', { count: 'exact', head: true })
        .eq('institute_id', userProfile.institute_id)
        .eq('status', 'Pending'),
      supabase
        .from('payroll_records')
        .select('id', { count: 'exact', head: true })
        .eq('institute_id', userProfile.institute_id)
        .eq('status', 'Processed'),
    ]);

    setStats({
      totalEmployees: employeesRes.count || 0,
      pendingLeaves: leavesRes.count || 0,
      processedPayroll: payrollRes.count || 0,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {userProfile?.full_name}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {(userProfile?.role === 'SuperAdmin' || userProfile?.role === 'InstituteAdmin' || userProfile?.role === 'HR') && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Employees
              </CardTitle>
              <Users className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.totalEmployees}</div>
              <p className="text-xs text-gray-500 mt-1">Active employees</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Pending Leaves
            </CardTitle>
            <Calendar className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.pendingLeaves}</div>
            <p className="text-xs text-gray-500 mt-1">Awaiting approval</p>
          </CardContent>
        </Card>

        {(userProfile?.role === 'SuperAdmin' || userProfile?.role === 'InstituteAdmin' || userProfile?.role === 'HR') && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Processed Payroll
              </CardTitle>
              <Wallet className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.processedPayroll}</div>
              <p className="text-xs text-gray-500 mt-1">This month</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {userProfile?.role === 'Employee' && (
              <>
                <QuickActionCard
                  title="Apply for Leave"
                  description="Submit a new leave request"
                  href="/dashboard/leaves"
                />
                <QuickActionCard
                  title="View Payslips"
                  description="Access your salary details"
                  href="/dashboard/my-payslips"
                />
              </>
            )}
            {(userProfile?.role === 'HR' || userProfile?.role === 'InstituteAdmin') && (
              <>
                <QuickActionCard
                  title="Manage Employees"
                  description="Add or update employee records"
                  href="/dashboard/employees"
                />
                <QuickActionCard
                  title="Process Payroll"
                  description="Calculate monthly salaries"
                  href="/dashboard/payroll"
                />
                <QuickActionCard
                  title="Review Leaves"
                  description="Approve or reject leave requests"
                  href="/dashboard/leaves"
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickActionCard({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <a
      href={href}
      className="block p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all"
    >
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </a>
  );
}
