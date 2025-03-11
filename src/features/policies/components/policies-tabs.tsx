import { Typography } from '@/components/common/typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { search } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore, usePoliciesStore } from '@/stores';
import { Policy } from '@/types/policies';
import { dateUtil } from '@/utils/date';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '@/components/common/loaders/spinner';
import DeleteCategory from './delete-category';
import DeletePolicy from './delete-policy';
import { ICategories } from '@/types/leaves';
import EditCategory from './edit-category';
import EditPolicy from './edit-policy';

interface PoliciesTabsProps {
  refetch: () => void;
}

const PoliciesTabs: React.FC<PoliciesTabsProps> = ({ refetch }) => {
  const [activeTab, setActiveTab] = useState();
  const [categoryName, setCategoryName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();

  const { entities: categories } = usePoliciesCategoryStore();

  const { entities: policy, setEntities: setPolicy, pageNo, pageSize, filters } = usePoliciesStore();

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<Policy>('policies', {
        pageNo,
        pageSize,
        query: { categoryName: categoryName, ...filters },
      });
      if (response) setPolicy(response);
    } catch (error) {
      toast.error('unalble to get policies');
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = (id: string) => {
    onDialogChange('deleteCategory', true, id);
  };

  const deletePolicy = (id: any) => {
    onDialogChange('deletePolicy', true, id);
  };

  const editCategory = (item: ICategories) => {
    onDialogChange('editCategory', true, item);
  };

  const editPolicy = (item: Policy) => {
    onDialogChange('editPolicy', true, item);
  };

  const fetchAgain = () => {
    fetch();
  };

  const onChangeTab = (name: string) => {
    setCategoryName(name);
  };

  useEffect(() => {
    if (categoryName) {
      fetch();
    }
  }, [pageNo, pageSize, filters, categoryName]);

  return (
    <div className=" bg-gray-100 rounded-xl">
      <div className="flex justify-between gap-10 border-b border-gray-200">
        <div className="grid grid-flow-col auto-cols-max gap-1 max-w-[300%]">
          {categories?.map((tab, index) => (
            <button
              key={tab?.id || `tab-${index}`}
              onClick={() => {
                setActiveTab(tab?.id), onChangeTab(tab?.name);
              }}
              className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer 
                ${activeTab === tab?.id ? 'bg-white text-blue-600 shadow-md' : 'bg-gray-100 text-gray-700'}`}
            >
              {tab?.name}
              {tab !== '+' && (
                <div className="flex justify-end pl-6 gap-2">
                  <img
                    onClick={(e) => {
                      e.stopPropagation();
                      editCategory(tab);
                    }}
                    className="h-3 w-3 cursor-pointer"
                    src="/images/edit.svg"
                    alt="edit-btn"
                  />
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
        {!loading ? (
          <>
            {policy?.map(
              (item) =>
                activeTab === item.policyCategory?.id && (
                  <div key={item?.id} className="h-full space-y-4">
                    <div className="flex gap-2 justify-between mt-4">
                      <div className="flex gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="small">
                          {dateUtil(item?.createdAt).format('dd MMM, yyyy HH:mm')}
                        </Typography>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="focus:outline-none">
                          <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                          <DropdownMenuItem onClick={()=> editPolicy(item)}>
                            <Typography variant="small">Edit</Typography>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => deletePolicy(item.id)}>
                            <Typography variant="small">Delete</Typography>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex flex-col">
                      <Typography variant="small" className="text-[#6b6c6d] mb-2">
                        {item.text}
                      </Typography>
                      <Typography variant="small" className="text-[#1961D5]">
                        {item.link}
                      </Typography>
                    </div>
                  </div>
                ),
            )}
          </>
        ) : (
          <Spinner />
        )}
      </div>
      <EditPolicy fetchAgain={fetchAgain} dialogKey='editPolicy'/>
      <EditCategory fetchAgain={fetchAgain} dialogKey="editCategory" />
      <DeleteCategory fetchAgain={fetchAgain} dialogKey="deleteCategory" />
      <DeletePolicy fetchAgain={fetchAgain} dialogKey="deletePolicy" />
    </div>
  );
};

export default PoliciesTabs;
