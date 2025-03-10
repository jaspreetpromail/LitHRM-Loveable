import { Typography } from '@/components/common/typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { search } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore, usePoliciesStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import React, { useEffect, useState } from 'react';
import DeleteCategories from '../../categories/components/delete-categories';
import { dateUtil } from '@/utils/date';

interface PoliciesTabsProps {
  refetch: () => void;
}

const PoliciesTabs: React.FC<PoliciesTabsProps> = ({ refetch }) => {
  const [activeTab, setActiveTab] = useState();
  const { onDialogChange } = useDialogStore();

  const { entities, pageNo, pageSize, filters, setEntities } = usePoliciesCategoryStore();

  const { entities: policy, setEntities: setPolicy } = usePoliciesStore();

  // const fetch = async () => {
  //   const response = await search<IPoliciesCategories>('policyCategories', { pageNo, pageSize, query: { ...filters } });
  //   if (response) {
  //     setEntities(response);
  //   }
  // };

  const fetch = async () => {
    const response = await search<IPolicies>('policies', {
      pageNo,
      pageSize,
      // query: {categoryName:, ...filters },
      query: {...filters },
    });
    if (response) {
      setEntities(response);
    }
  };

  const deleteCategory = (id: string) => {
    onDialogChange('deleteCategory', true, id);
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
    refetch();
  }, [pageNo, pageSize, filters]);

  return (
    <div className=" bg-gray-100 rounded-xl">
      <div className="flex justify-between gap-10 border-b border-gray-200">
        <div className="grid grid-flow-col auto-cols-max gap-1 max-w-[300%]">
          {entities?.map((tab, index) => (
            <button
              key={tab?.id || `tab-${index}`}
              onClick={() => setActiveTab(tab?.id)}
              className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer 
                ${activeTab === tab?.id ? 'bg-white text-blue-600 shadow-md' : 'bg-gray-100 text-gray-700'}`}
            >
              {tab?.name}
              {tab !== '+' && (
                <div className="flex justify-end pl-6 gap-2">
                  <img className="h-3 w-3 cursor-pointer" src="/images/edit.svg" alt="edit-btn" />
                  <img
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCategory(tab.id);
                    }}
                    className="h-3 w-3 cursor-pointer"
                    src="/images/trash.svg"
                    alt="delete-btn"
                  />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-md p-4 bg-white h-full">
        {entities?.map(
          (items) =>
            activeTab === items?.id && (
              <div key={items?.id} className="h-full space-y-4">
                <div className="flex gap-2 justify-between mt-4">
                  <div className="flex gap-2">
                    <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                    <Typography variant="small">
                      {dateUtil(items?.createdAt).format('dd MMM, yyyy' )}
                    </Typography>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="focus:outline-none">
                      <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                      <DropdownMenuItem>
                        <Typography variant="small">Edit</Typography>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Typography variant="small">Delete</Typography>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex flex-col">
                  <Typography variant="small" className="text-[#6b6c6d] mb-2">
                    {items.text}
                  </Typography>
                  <Typography variant="small" className="text-[#1961D5]">
                    {items.link}
                  </Typography>
                </div>
              </div>
            ),
        )}
      </div>
      <DeleteCategories fetchAgain={fetchAgain} dialogKey="deleteCategory" />
    </div>
  );
};

export default PoliciesTabs;
