"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getEmployees, type EmployeeWithDetails } from '@/services/employees';
import { supabase } from '@/lib/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Phone, Mail } from 'lucide-react';
import type { Department, Designation } from '@/types/database';

export default function EmployeesPage() {
  const { userProfile } = useAuth();
  const [employees, setEmployees] = useState<EmployeeWithDetails[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeWithDetails[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedDesignation, setSelectedDesignation] = useState<string>('all');

  useEffect(() => {
    if (userProfile?.institute_id) {
      fetchData();
    }
  }, [userProfile]);

  useEffect(() => {
    filterEmployees();
  }, [employees, searchQuery, selectedDepartment, selectedDesignation]);

  const fetchData = async () => {
    if (!userProfile?.institute_id) return;

    try {
      const [employeesData, departmentsData, designationsData] = await Promise.all([
        getEmployees(userProfile.institute_id),
        supabase
          .from('departments')
          .select('*')
          .eq('institute_id', userProfile.institute_id)
          .order('name'),
        supabase
          .from('designations')
          .select('*')
          .eq('institute_id', userProfile.institute_id)
          .order('name'),
      ]);

      setEmployees(employeesData);
      setDepartments(departmentsData.data || []);
      setDesignations(designationsData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEmployees = () => {
    let filtered = [...employees];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (emp) =>
          emp.user_profiles.full_name.toLowerCase().includes(query) ||
          emp.employee_code.toLowerCase().includes(query) ||
          emp.user_profiles.email.toLowerCase().includes(query)
      );
    }

    if (selectedDepartment !== 'all') {
      filtered = filtered.filter((emp) => emp.department_id === selectedDepartment);
    }

    if (selectedDesignation !== 'all') {
      filtered = filtered.filter((emp) => emp.designation_id === selectedDesignation);
    }

    setFilteredEmployees(filtered);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employee Directory</h1>
          <p className="text-gray-500 mt-1">Manage and view all employees</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Add Employee
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by name, email, or employee code..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept.id} value={dept.id}>
                {dept.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedDesignation} onValueChange={setSelectedDesignation}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Designation" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Designations</SelectItem>
            {designations.map((desig) => (
              <SelectItem key={desig.id} value={desig.id}>
                {desig.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Employee</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Designation</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  No employees found
                </TableCell>
              </TableRow>
            ) : (
              filteredEmployees.map((employee) => (
                <TableRow key={employee.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div>
                      <div className="font-medium text-gray-900">
                        {employee.user_profiles.full_name}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Mail className="h-3 w-3" />
                        {employee.user_profiles.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{employee.employee_code}</TableCell>
                  <TableCell>{employee.departments?.name || '-'}</TableCell>
                  <TableCell>{employee.designations?.name || '-'}</TableCell>
                  <TableCell>
                    {employee.phone ? (
                      <div className="text-sm flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {employee.phone}
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={employee.is_active ? 'default' : 'secondary'}
                      className={employee.is_active ? 'bg-green-100 text-green-800' : ''}
                    >
                      {employee.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="text-sm text-gray-500">
        Showing {filteredEmployees.length} of {employees.length} employees
      </div>
    </div>
  );
}
