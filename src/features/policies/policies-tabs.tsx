import { search } from '@/http/generic-api';
import { useDialogStore, usePoliciesStore } from '@/stores';
import { IPoliciesCategories } from '@/types/leaves';
import React, { useEffect, useState } from 'react';
import Hr from './components/hr';
import AddCategory from './components/add-category';

const PoliciesTabs: React.FC = () => {
  const [tabs, setTabs] = useState([{ id: 'hr', name: 'HR' }]);
  const [activeTab, setActiveTab] = useState([]);
    const { onDialogChange } = useDialogStore();

  const { entities, pageNo, pageSize, filters, setEntities } = usePoliciesStore();

  const fetch = async () => {
    const response = await search<IPoliciesCategories>('policyCategories', { pageNo, pageSize, query: { ...filters } });
    if (response){ 
      setEntities(response);
      setTabs(response);

    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  // const addNewTab = async () => {
  //   try {
  //     const response = await search<IPoliciesCategories>('policyCategories/newTab', {});
  //     if (response) {
  //       setTabs((prevTabs) => [...prevTabs, { id: response.id, name: response.name }]);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching new tab:', error);
  //   }
  // };
  const addCategory = () => {
    onDialogChange('addCategory', true);
  };

  return (
    <div>
      <div className="flex justify-between">
        <div className="flex">
          {entities?.map((tab,index) => (
            <>
              <div
              key={tab?.id || `tab-${index}`}
              className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer ${
                  tab?.name === 'hr' ? 'bg-white text-blue-600' : 'bg-gray-100 text-gray-700'
                }`}
                // onClick={() => setActiveTab(tab?.id)}
              >
                {tab?.name}
                {tab !== '+' && (
                  <div className="flex justify-end pl-6 gap-2">
                    <img
                      className="h-3 w-3 cursor-pointer"
                      src="/images/edit.svg"
                      alt="edit-button"
                    />
                    <img
                      className="h-3 w-3 cursor-pointer"
                      src="/images/trash.svg"
                      alt=""
                    />
                  </div>
                )}
              </div>
            </>
          ))}
        </div>

        <div className="bg-gray-100 h-10 w-16 text-center flex justify-center rounded-t-lg">
          <button onClick={addCategory} className="text-2xl">+</button>
        </div>
      </div>

      <div className="rounded-md">
        <Hr />  
      </div>
      <AddCategory dialogKey='addCategory'/>
    </div>
  );
};

export default PoliciesTabs;
