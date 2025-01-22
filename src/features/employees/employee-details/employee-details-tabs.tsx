import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import React, { useState } from 'react';
import EmployeeLeaveDetails from './components/employee-leave-details';

const EmployeeDetailsTabs = () => {
  const leaves = [
    {
      id: '1',
      startDate: '29 jan',
      endDate: '1 feb',
      type: 'Emergency Leave', 
      status: 'unpaid',
      deductionDays: '1',
      amount: 'INR 400.00',
    },
    {
      id: '2',
      startDate: '29 jan',
      endDate: '1 feb',
      type: 'Emergency Leave',
      status: 'unpaid',
      deductionDays: '1',
      amount: 'INR 400.00',
    },
    {
      id: '3',
      startDate: '29 jan',
      endDate: '1 feb',
      type: 'Emergency Leave',
      status: 'unpaid',
      deductionDays: '1',
      amount: 'INR 400.00',
    },
  ];

  const [activeTab, setActiveTab] = useState(0);

  return (
    <Tabs defaultValue="documents">
      <TabsList className="grid grid-cols-3 w-[500px]">
        <TabsTrigger value="documents">Documents</TabsTrigger>
        <TabsTrigger value="password">Leaves</TabsTrigger>
        <TabsTrigger value="salary details">Salary Details</TabsTrigger>
      </TabsList>
      <TabsContent value="documents">Document</TabsContent>
      <TabsContent value="password">
        <EmployeeLeaveDetails />
      </TabsContent>
      <TabsContent value="salary details">salary details</TabsContent>
    </Tabs>
  );
};

export default EmployeeDetailsTabs;
