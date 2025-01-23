import React, { useState } from 'react';
import Asset from './components/asset';


const PoliciesTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Asset');

  const tabs = ['Asset', 'Leave', 'Hr', 'Increment', 'Relieving'];

  return (
    <div>
      <div className="flex mb-4">
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`h-10 w-24 flex items-center justify-center text-xs rounded-md cursor-pointer ${
              tab === activeTab
                ? 'bg-white text-blue-600'
                : 'bg-gray-200 text-gray-700'
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
      </div>

      <div className="rounded-md">
        {activeTab === 'Asset' && <Asset />}
        {activeTab === 'Leave' && <p>Content for Leave</p>}
        {activeTab === 'Hr' && <p>Content for HR</p>}
        {activeTab === 'Increment' && <p>Content for Increment</p>}
        {activeTab === 'Relieving' && <p>Content for Relieving</p>}
      </div>
    </div>
  );
};

export default PoliciesTabs;
