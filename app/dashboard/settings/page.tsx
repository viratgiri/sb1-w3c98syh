"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getInstituteById, getInstituteSettings, updateInstituteSettings } from '@/services/institutes';
import { getLeavePolicies, createLeavePolicy, deleteLeavePolicy } from '@/services/leave-policies';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import type { LeavePolicy, Institute, InstituteSettings } from '@/types/database';

export default function SettingsPage() {
  const { userProfile } = useAuth();
  const [institute, setInstitute] = useState<Institute | null>(null);
  const [settings, setSettings] = useState<InstituteSettings | null>(null);
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [settingsForm, setSettingsForm] = useState({
    themeColor: '#1e40af',
    secondaryColor: '#f59e0b',
    workingDays: '26',
  });

  const [policyForm, setPolicyForm] = useState({
    leaveType: '',
    daysAllowed: '',
  });

  useEffect(() => {
    if (userProfile?.institute_id) {
      fetchData();
    }
  }, [userProfile]);

  const fetchData = async () => {
    if (!userProfile?.institute_id) return;

    try {
      const [instituteData, settingsData, policiesData] = await Promise.all([
        getInstituteById(userProfile.institute_id),
        getInstituteSettings(userProfile.institute_id),
        getLeavePolicies(userProfile.institute_id),
      ]);

      setInstitute(instituteData);
      setSettings(settingsData);
      setLeavePolicies(policiesData);

      if (settingsData) {
        setSettingsForm({
          themeColor: settingsData.theme_color,
          secondaryColor: settingsData.secondary_color,
          workingDays: settingsData.working_days_per_month.toString(),
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async () => {
    if (!userProfile?.institute_id) return;

    try {
      await updateInstituteSettings(userProfile.institute_id, {
        theme_color: settingsForm.themeColor,
        secondary_color: settingsForm.secondaryColor,
        working_days_per_month: parseInt(settingsForm.workingDays),
      });

      toast.success('Settings updated successfully');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update settings');
    }
  };

  const handleAddPolicy = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userProfile?.institute_id) return;

    try {
      await createLeavePolicy({
        institute_id: userProfile.institute_id,
        leave_type: policyForm.leaveType,
        days_allowed: parseInt(policyForm.daysAllowed),
      });

      toast.success('Leave policy added successfully');
      setIsDialogOpen(false);
      setPolicyForm({ leaveType: '', daysAllowed: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add policy');
    }
  };

  const handleDeletePolicy = async (id: string) => {
    try {
      await deleteLeavePolicy(id);

      toast.success('Policy deleted successfully');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete policy');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Institute Settings</h1>
        <p className="text-gray-500 mt-1">Manage your institute configuration and policies</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Institute Information</CardTitle>
            <CardDescription>Basic details about your institute</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Institute Name</Label>
              <div className="mt-1 text-lg font-semibold">{institute?.name}</div>
            </div>
            <div>
              <Label>Institute Code</Label>
              <div className="mt-1 font-mono text-sm">{institute?.code}</div>
            </div>
            <div>
              <Label>Logo URL</Label>
              <Input
                value={institute?.logo_url || ''}
                placeholder="https://example.com/logo.png"
                className="mt-1"
                readOnly
              />
              <p className="text-xs text-gray-500 mt-1">Logo management coming soon</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Settings</CardTitle>
            <CardDescription>Configure system-wide parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Primary Theme Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={settingsForm.themeColor}
                  onChange={(e) => setSettingsForm({ ...settingsForm, themeColor: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={settingsForm.themeColor}
                  onChange={(e) => setSettingsForm({ ...settingsForm, themeColor: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Secondary Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={settingsForm.secondaryColor}
                  onChange={(e) => setSettingsForm({ ...settingsForm, secondaryColor: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={settingsForm.secondaryColor}
                  onChange={(e) => setSettingsForm({ ...settingsForm, secondaryColor: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Working Days per Month</Label>
              <Input
                type="number"
                value={settingsForm.workingDays}
                onChange={(e) => setSettingsForm({ ...settingsForm, workingDays: e.target.value })}
              />
            </div>
            <Button onClick={handleUpdateSettings} className="w-full">
              Save Settings
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Leave Policies</CardTitle>
            <CardDescription>Define leave entitlements for employees</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Policy
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Leave Policy</DialogTitle>
                <DialogDescription>
                  Create a new leave policy for your institute
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddPolicy} className="space-y-4">
                <div className="space-y-2">
                  <Label>Leave Type</Label>
                  <Input
                    value={policyForm.leaveType}
                    onChange={(e) => setPolicyForm({ ...policyForm, leaveType: e.target.value })}
                    placeholder="e.g., Annual, Sick, Casual"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Days Allowed (per year)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={policyForm.daysAllowed}
                    onChange={(e) => setPolicyForm({ ...policyForm, daysAllowed: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Add Policy
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead>Leave Type</TableHead>
                <TableHead>Days Allowed</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leavePolicies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                    No leave policies configured
                  </TableCell>
                </TableRow>
              ) : (
                leavePolicies.map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell className="font-medium">{policy.leave_type}</TableCell>
                    <TableCell>{policy.days_allowed} days</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDeletePolicy(policy.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
