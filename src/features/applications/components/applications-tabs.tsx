import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Fragment, useMemo, useState } from 'react';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import Rounds from './interview-rounds';

const ApplicationsTabs = ({ id }: { id: string }) => {
  const { hasPermission } = useUserPermissionsStore();

  const tabConfig = useMemo(() => {
    return [
      {
        key: 'interviewRound',
        label: ' Interview Rounds',
        component: <Rounds id={id} />,
        // visible: hasPermission('applicationsDetails', 'search'),
      },
      
    ]
    // .filter((tab) => tab.visible);
  }, [id, ]);

  const [activeTab, setActiveTab] = useState(tabConfig[0]?.key ?? '');

  if (tabConfig.length === 0) return null;

  return (
    <Fragment>
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex gap-4 mb-6">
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

export default ApplicationsTabs;
