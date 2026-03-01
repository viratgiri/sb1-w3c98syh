"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getLeaveRequests, createLeaveRequest, updateLeaveRequest, type LeaveRequestWithDetails } from '@/services/leaves';
import { supabase } from '@/lib/supabase/client';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function LeavesPage() {
  const { userProfile } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequestWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    leaveType: 'Annual',
    fromDate: '',
    toDate: '',
    reason: '',
  });

  useEffect(() => {
    if (userProfile?.institute_id) {
      fetchEmployeeAndLeaves();
    }
  }, [userProfile]);

  const fetchEmployeeAndLeaves = async () => {
    if (!userProfile?.institute_id) return;

    try {
      const { data: employee } = await supabase
        .from('employees')
        .select('id')
        .eq('user_id', userProfile.id)
        .maybeSingle() as { data: { id: string } | null };

      if (employee) {
        setEmployeeId(employee.id);
      }

      const leavesData = await getLeaveRequests(
        userProfile.institute_id,
        userProfile.role === 'Employee' ? employee?.id : undefined
      );

      setLeaves(leavesData);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = (from: string, to: string) => {
    const start = new Date(from);
    const end = new Date(to);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userProfile?.institute_id || !employeeId) {
      toast.error('Employee information not found');
      return;
    }

    try {
      const days = calculateDays(formData.fromDate, formData.toDate);

      await createLeaveRequest({
        employee_id: employeeId,
        institute_id: userProfile.institute_id,
        leave_type: formData.leaveType,
        from_date: formData.fromDate,
        to_date: formData.toDate,
        days_count: days,
        reason: formData.reason,
        status: 'Pending',
        reviewed_by: null,
        reviewed_at: null,
        review_notes: null,
      });

      toast.success('Leave request submitted successfully');
      setIsDialogOpen(false);
      setFormData({ leaveType: 'Annual', fromDate: '', toDate: '', reason: '' });
      fetchEmployeeAndLeaves();
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit leave request');
    }
  };

  const handleApprove = async (leaveId: string) => {
    if (!userProfile?.id) return;

    try {
      await updateLeaveRequest(leaveId, 'Approved', userProfile.id);
      toast.success('Leave request approved');
      fetchEmployeeAndLeaves();
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve leave');
    }
  };

  const handleReject = async (leaveId: string) => {
    if (!userProfile?.id) return;

    try {
      await updateLeaveRequest(leaveId, 'Rejected', userProfile.id);
      toast.success('Leave request rejected');
      fetchEmployeeAndLeaves();
    } catch (error: any) {
      toast.error(error.message || 'Failed to reject leave');
    }
  };

  const canManageLeaves = ['SuperAdmin', 'InstituteAdmin', 'HR'].includes(userProfile?.role || '');

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leave Management</h1>
          <p className="text-gray-500 mt-1">
            {canManageLeaves ? 'Review and manage leave requests' : 'Apply and track your leave requests'}
          </p>
        </div>
        {userProfile?.role === 'Employee' && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Apply Leave
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Apply for Leave</DialogTitle>
                <DialogDescription>
                  Submit a new leave request for approval
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Leave Type</Label>
                  <Select
                    value={formData.leaveType}
                    onValueChange={(value) => setFormData({ ...formData, leaveType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Annual">Annual Leave</SelectItem>
                      <SelectItem value="Sick">Sick Leave</SelectItem>
                      <SelectItem value="Casual">Casual Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>From Date</Label>
                    <Input
                      type="date"
                      value={formData.fromDate}
                      onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>To Date</Label>
                    <Input
                      type="date"
                      value={formData.toDate}
                      onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Reason</Label>
                  <Textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Enter reason for leave..."
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Submit Request
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              {canManageLeaves && <TableHead>Employee</TableHead>}
              <TableHead>Leave Type</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Days</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Status</TableHead>
              {canManageLeaves && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaves.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManageLeaves ? 7 : 5} className="text-center py-8 text-gray-500">
                  No leave requests found
                </TableCell>
              </TableRow>
            ) : (
              leaves.map((leave) => (
                <TableRow key={leave.id} className="hover:bg-gray-50">
                  {canManageLeaves && (
                    <TableCell>
                      <div className="font-medium">{leave.employees.user_profiles.full_name}</div>
                      <div className="text-sm text-gray-500">{leave.employees.employee_code}</div>
                    </TableCell>
                  )}
                  <TableCell>{leave.leave_type}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {format(new Date(leave.from_date), 'dd MMM yyyy')} - {format(new Date(leave.to_date), 'dd MMM yyyy')}
                    </div>
                  </TableCell>
                  <TableCell>{leave.days_count} days</TableCell>
                  <TableCell className="max-w-xs truncate">{leave.reason}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        leave.status === 'Approved'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : leave.status === 'Rejected'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-orange-50 text-orange-700 border-orange-200'
                      }
                    >
                      {leave.status === 'Pending' && <Clock className="mr-1 h-3 w-3" />}
                      {leave.status === 'Approved' && <CheckCircle className="mr-1 h-3 w-3" />}
                      {leave.status === 'Rejected' && <XCircle className="mr-1 h-3 w-3" />}
                      {leave.status}
                    </Badge>
                  </TableCell>
                  {canManageLeaves && (
                    <TableCell>
                      {leave.status === 'Pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 hover:bg-green-50 border-green-200"
                            onClick={() => handleApprove(leave.id)}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50 border-red-200"
                            onClick={() => handleReject(leave.id)}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
