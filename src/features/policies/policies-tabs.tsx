import { search } from '@/http/generic-api';
import { usePoliciesStore } from '@/stores';
import { IPoliciesCategories } from '@/types/leaves';
import React, { useEffect, useState } from 'react';
import Hr from './components/hr';

const PoliciesTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState('hr');

  const { entities, pageNo, pageSize, filters, setEntities } = usePoliciesStore();

  const fetch = async () => {
    const response = await search<IPoliciesCategories>('policyCategories', { pageNo, pageSize, query: { ...filters } });
    if (response) setEntities(response);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  return (
    <div>
      <div className='flex justify-between'>
        <div className="flex">
          {entities?.map((tab) => (
            <>
              <div
                key={tab?.id}
                className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer ${
                  tab?.name === activeTab ? 'bg-white text-blue-600' : 'bg-gray-100 text-gray-700'
                }`}
                // onClick={() => setActiveTab(tab)}
              >
                {tab?.name}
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
              {/* {entities?.length === index + 1 && '+'} */}
            </>
          ))}
        </div>

        <div className='bg-gray-100 h-10 w-16 text-center flex justify-center rounded-t-lg'>
          <button>+</button>
        </div>
      </div>

      <div className="rounded-md">
        {/* {activeTab === 'Asset' && <Asset />} */}
        {/* {activeTab === 'leave' && <Leave />} */}
        {activeTab === 'hr' && <Hr />}
        {/* {activeTab === 'Increment' && <Increment />} */}
        {/* {activeTab === 'Relieving' && <Relieving />} */}
      </div>
    </div>
  );
};

export default PoliciesTabs;
