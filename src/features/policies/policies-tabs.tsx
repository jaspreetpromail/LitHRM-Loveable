import React, { useState } from 'react';
import Asset from './components/asset';
import Leave from './components/leave';
import Hr from './components/hr';
import Increment from './components/increment';
import Relieving from './components/relieving';

const PoliciesTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Asset');

  const tabs = ['Asset', 'Leave', 'Hr', 'Increment', 'Relieving', '+'];

  return (
    <div>
      <div className="flex">
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer ${
              tab === activeTab ? 'bg-white text-blue-600' : 'bg-gray-100 text-gray-700'
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            {tab !== '+' && (
              <div className="flex justify-end pl-6 gap-2">
                <img
                  // onClick={() => editDepartment(item)}
                  className="h-3 w-3 cursor-pointer"
                  src="/images/edit.svg"
                  alt="edit-button"
                />
                <img
                  // onClick={() => deleteDepartment(item.id)}
                  className="h-3 w-3 cursor-pointer"
                  src="/images/trash.svg"
                  alt=""
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-md">
        {activeTab === 'Asset' && <Asset />}
        {activeTab === 'Leave' && <Leave />}
        {activeTab === 'Hr' && <Hr />}
        {activeTab === 'Increment' && <Increment />}
        {activeTab === 'Relieving' && <Relieving />}
        {activeTab === '+' && <Relieving />}
      </div>
    </div>
  );
};

export default PoliciesTabs;
