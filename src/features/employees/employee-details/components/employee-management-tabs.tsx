import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Fragment, useState } from 'react';
import Incentives from './incentives';
import DocumentList from '../document-list';
import Assets from './assests-list';

const EmployeeManagementTabs = ({ id }: { id: string }) => {
  const [activeTab, setActiveTab] = useState('assets');

  return (
    <Fragment>
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex gap-4 mb-6">
            <TabsTrigger value="assets" className="px-4 py-2 rounded-md">
              Assets
            </TabsTrigger>
            <TabsTrigger value="documents" className="px-4 py-2 rounded-md">
              Documents
            </TabsTrigger>
            <TabsTrigger value="incentives" className="px-4 py-2 rounded-md">
              Incentives
            </TabsTrigger>
          </TabsList>

          <TabsContent value="assets">
            <Assets id={id} />
          </TabsContent>

          <TabsContent className="w-full" value="documents">
            <DocumentList id={id} />
          </TabsContent>

          <TabsContent value="incentives">
            <Incentives id={id} />
          </TabsContent>
        </Tabs>
      </div>
    </Fragment>
  );
};

export default EmployeeManagementTabs;
