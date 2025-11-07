import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { Fragment, useMemo, useState } from 'react';
import DocumentList from '../document-list';
import Assets from './assests-list';
import Incentives from './incentives';

const EmployeeManagementTabs = ({ id }: { id: string }) => {
  const { hasPermission } = useUserPermissionsStore();

  const tabConfig = useMemo(() => {
    return [
      {
        key: 'assets',
        label: 'Assets',
        component: <Assets id={id} />,
        visible: hasPermission('assetDetails', 'search'),
      },
      {
        key: 'documents',
        label: 'Documents',
        component: <DocumentList id={id} />,
        visible: hasPermission('documents', 'search'),
      },
      {
        key: 'incentives',
        label: 'Incentives',
        component: <Incentives id={id} />,
        visible: hasPermission('incentives', 'search'),
      },

    ].filter((tab) => tab.visible);
  }, [id, hasPermission]);

  const [activeTab, setActiveTab] = useState(tabConfig[0]?.key ?? '');

  if (tabConfig.length === 0) return null;

  return (
    <Fragment>
      <div className="p-6 flex">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex justify-between gap-4 mb-6">
            {tabConfig.map((tab) => (
              <TabsTrigger key={tab.key} value={tab.key} className="px-4 py-2 rounded-md">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {tabConfig.map((tab) => (
            <TabsContent key={tab.key} value={tab.key} className="w-full">
              {tab.component}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </Fragment>
  );
};

export default EmployeeManagementTabs;
