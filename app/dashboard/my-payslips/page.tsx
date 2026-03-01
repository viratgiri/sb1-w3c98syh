"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign } from 'lucide-react';
import type { PayrollRecord } from '@/types/database';

export default function MyPayslipsPage() {
  const { userProfile } = useAuth();
  const [payslips, setPayslips] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile?.id) {
      fetchPayslips();
    }
  }, [userProfile]);

  const fetchPayslips = async () => {
    if (!userProfile?.id) return;

    try {
      const { data: employee } = await supabase
        .from('employees')
        .select('id')
        .eq('user_id', userProfile.id)
        .maybeSingle() as { data: { id: string } | null };

      if (employee) {
        const { data } = await supabase
          .from('payroll_records')
          .select('*')
          .eq('employee_id', employee.id)
          .order('year', { ascending: false })
          .order('month', { ascending: false });

        setPayslips(data || []);
      }
    } catch (error) {
      console.error('Error fetching payslips:', error);
    } finally {
      setLoading(false);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const latestPayslip = payslips[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Payslips</h1>
        <p className="text-gray-500 mt-1">View your salary details and payment history</p>
      </div>

      {latestPayslip && (
        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              Latest Payslip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-600">Period</p>
                <p className="text-lg font-semibold mt-1">
                  {monthNames[latestPayslip.month - 1]} {latestPayslip.year}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Basic Salary</p>
                <p className="text-lg font-semibold mt-1">₹{latestPayslip.basic_salary.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">HRA</p>
                <p className="text-lg font-semibold mt-1">₹{latestPayslip.hra.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Gross Salary</p>
                <p className="text-lg font-semibold mt-1">₹{latestPayslip.gross_salary.toFixed(2)}</p>
              </div>
              {latestPayslip.lop_days > 0 && (
                <>
                  <div>
                    <p className="text-sm text-gray-600">LOP Days</p>
                    <p className="text-lg font-semibold mt-1 text-red-600">{latestPayslip.lop_days} days</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">LOP Amount</p>
                    <p className="text-lg font-semibold mt-1 text-red-600">- ₹{latestPayslip.lop_amount.toFixed(2)}</p>
                  </div>
                </>
              )}
              <div className="col-span-2 md:col-span-1">
                <p className="text-sm text-gray-600">Net Salary</p>
                <p className="text-2xl font-bold mt-1 text-green-600">₹{latestPayslip.net_salary.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <Badge
                  className="mt-2"
                  variant={latestPayslip.status === 'Paid' ? 'default' : 'secondary'}
                >
                  {latestPayslip.status}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Payment History</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Period</TableHead>
              <TableHead>Basic</TableHead>
              <TableHead>HRA</TableHead>
              <TableHead>Gross</TableHead>
              <TableHead>LOP</TableHead>
              <TableHead>Net Salary</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payslips.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  No payslips found
                </TableCell>
              </TableRow>
            ) : (
              payslips.map((payslip) => (
                <TableRow key={payslip.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">
                    {monthNames[payslip.month - 1]} {payslip.year}
                  </TableCell>
                  <TableCell>₹{payslip.basic_salary.toFixed(2)}</TableCell>
                  <TableCell>₹{payslip.hra.toFixed(2)}</TableCell>
                  <TableCell>₹{payslip.gross_salary.toFixed(2)}</TableCell>
                  <TableCell>
                    {payslip.lop_days > 0 ? (
                      <span className="text-red-600">₹{payslip.lop_amount.toFixed(2)}</span>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell className="font-bold text-green-600">
                    ₹{payslip.net_salary.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={payslip.status === 'Paid' ? 'default' : 'secondary'}
                      className={payslip.status === 'Paid' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {payslip.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
