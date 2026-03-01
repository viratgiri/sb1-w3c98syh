"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getPayrollRecords, calculatePayroll, createPayrollRecord, updatePayrollStatus, type PayrollWithDetails } from '@/services/payroll';
import { getEmployees, type EmployeeWithDetails } from '@/services/employees';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, DollarSign } from 'lucide-react';

export default function PayrollPage() {
  const { userProfile } = useAuth();
  const [payrolls, setPayrolls] = useState<PayrollWithDetails[]>([]);
  const [employees, setEmployees] = useState<EmployeeWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [formData, setFormData] = useState({
    employeeId: '',
    month: currentMonth.toString(),
    year: currentYear.toString(),
    lopDays: '0',
  });

  const [calculatedPayroll, setCalculatedPayroll] = useState<any>(null);

  useEffect(() => {
    if (userProfile?.institute_id) {
      fetchData();
    }
  }, [userProfile]);

  const fetchData = async () => {
    if (!userProfile?.institute_id) return;

    try {
      const [payrollData, employeesData] = await Promise.all([
        getPayrollRecords(userProfile.institute_id),
        getEmployees(userProfile.institute_id),
      ]);

      setPayrolls(payrollData);
      setEmployees(employeesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    if (!formData.employeeId) {
      toast.error('Please select an employee');
      return;
    }

    try {
      const payroll = await calculatePayroll(
        formData.employeeId,
        parseInt(formData.month),
        parseInt(formData.year),
        parseInt(formData.lopDays)
      );

      setCalculatedPayroll(payroll);
      toast.success('Payroll calculated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to calculate payroll');
    }
  };

  const handleSubmit = async () => {
    if (!calculatedPayroll) {
      toast.error('Please calculate payroll first');
      return;
    }

    try {
      await createPayrollRecord(calculatedPayroll);
      toast.success('Payroll record created successfully');
      setIsDialogOpen(false);
      setFormData({
        employeeId: '',
        month: currentMonth.toString(),
        year: currentYear.toString(),
        lopDays: '0',
      });
      setCalculatedPayroll(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create payroll record');
    }
  };

  const handleStatusUpdate = async (id: string, status: 'Processed' | 'Paid') => {
    try {
      await updatePayrollStatus(id, status);
      toast.success(`Payroll marked as ${status.toLowerCase()}`);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payroll Management</h1>
          <p className="text-gray-500 mt-1">Calculate and process employee salaries</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Process Payroll
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Process Monthly Payroll</DialogTitle>
              <DialogDescription>
                Calculate salary based on Basic + HRA - LOP
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Employee</Label>
                  <Select
                    value={formData.employeeId}
                    onValueChange={(value) => setFormData({ ...formData, employeeId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.user_profiles.full_name} ({emp.employee_code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>LOP Days</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.lopDays}
                    onChange={(e) => setFormData({ ...formData, lopDays: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Month</Label>
                  <Select
                    value={formData.month}
                    onValueChange={(value) => setFormData({ ...formData, month: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {monthNames.map((month, idx) => (
                        <SelectItem key={idx} value={(idx + 1).toString()}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Year</Label>
                  <Select
                    value={formData.year}
                    onValueChange={(value) => setFormData({ ...formData, year: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[currentYear - 1, currentYear, currentYear + 1].map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleCalculate} className="w-full" variant="outline">
                Calculate Payroll
              </Button>

              {calculatedPayroll && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                  <h3 className="font-semibold text-blue-900">Calculation Summary</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Basic Salary:</div>
                    <div className="font-medium">₹{calculatedPayroll.basic_salary.toFixed(2)}</div>
                    <div>HRA:</div>
                    <div className="font-medium">₹{calculatedPayroll.hra.toFixed(2)}</div>
                    <div>Gross Salary:</div>
                    <div className="font-medium">₹{calculatedPayroll.gross_salary.toFixed(2)}</div>
                    <div>LOP Days:</div>
                    <div className="font-medium">{calculatedPayroll.lop_days} days</div>
                    <div>LOP Amount:</div>
                    <div className="font-medium text-red-600">- ₹{calculatedPayroll.lop_amount.toFixed(2)}</div>
                    <div className="font-semibold pt-2 border-t">Net Salary:</div>
                    <div className="font-bold text-lg text-green-600 pt-2 border-t">
                      ₹{calculatedPayroll.net_salary.toFixed(2)}
                    </div>
                  </div>
                </div>
              )}

              <Button onClick={handleSubmit} className="w-full" disabled={!calculatedPayroll}>
                Create Payroll Record
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Employee</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Gross Salary</TableHead>
              <TableHead>LOP</TableHead>
              <TableHead>Net Salary</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payrolls.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  No payroll records found
                </TableCell>
              </TableRow>
            ) : (
              payrolls.map((payroll) => (
                <TableRow key={payroll.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="font-medium">{payroll.employees.user_profiles.full_name}</div>
                    <div className="text-sm text-gray-500">{payroll.employees.employee_code}</div>
                  </TableCell>
                  <TableCell>
                    {monthNames[payroll.month - 1]} {payroll.year}
                  </TableCell>
                  <TableCell className="font-medium">₹{payroll.gross_salary.toFixed(2)}</TableCell>
                  <TableCell>
                    {payroll.lop_days > 0 && (
                      <div className="text-sm">
                        <div>{payroll.lop_days} days</div>
                        <div className="text-red-600">- ₹{payroll.lop_amount.toFixed(2)}</div>
                      </div>
                    )}
                    {payroll.lop_days === 0 && '-'}
                  </TableCell>
                  <TableCell className="font-bold text-green-600">
                    ₹{payroll.net_salary.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        payroll.status === 'Paid'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : payroll.status === 'Processed'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }
                    >
                      {payroll.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {payroll.status === 'Draft' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(payroll.id, 'Processed')}
                      >
                        Mark Processed
                      </Button>
                    )}
                    {payroll.status === 'Processed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-600 hover:bg-green-50"
                        onClick={() => handleStatusUpdate(payroll.id, 'Paid')}
                      >
                        Mark Paid
                      </Button>
                    )}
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
