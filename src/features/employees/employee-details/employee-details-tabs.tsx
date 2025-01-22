import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import EmployeeLeaveDetails from './components/employee-leave-details';

const EmployeeDetailsTabs = () => {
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
