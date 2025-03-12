import { useCategoryTabsStore, useDialogStore, usePoliciesCategoryStore, usePoliciesStore } from '@/stores';
import { ICategories } from '@/types/leaves';
import React, { useState } from 'react';
import DeleteCategory from './delete-category';
import EditCategory from './edit-category';

interface PoliciesTabsProps {
  refetch: () => void;
}

const PoliciesTabs: React.FC<PoliciesTabsProps> = ({ refetch }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();
  const { entities: categories } = usePoliciesCategoryStore();
  const { entities: policy, setEntities: setPolicy, pageNo, pageSize, filters } = usePoliciesStore();
  const {categoriesTabs, setCategoriesTabs,setCategoriesTabName}=useCategoryTabsStore()

  const editCategory = (item: ICategories) => {
    onDialogChange('editCategory', true, item);
  };

  const deleteCategory = (id: string) => {
    onDialogChange('deleteCategory', true, id);
  };

  const onChangeTab = (name: string) => {
    setCategoriesTabName(name);
  };

  return (
    <div className=" bg-gray-100 rounded-xl">
      <div className="flex justify-between gap-10 border-b border-gray-200">
        <div className="grid grid-flow-col auto-cols-max gap-1 max-w-[300%]">
          {categories?.map((tab, index) => (
            <button
              key={tab?.id || `tab-${index}`}
              onClick={() => {
                setCategoriesTabs(tab?.id), onChangeTab(tab?.name);
              }}
              className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer 
                ${categoriesTabs === tab?.id ? 'bg-white text-blue-600 shadow-md' : 'bg-gray-100 text-gray-700'}`}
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

      
      <EditCategory fetchAgain={refetch} dialogKey="editCategory" />
      <DeleteCategory fetchAgain={refetch} dialogKey="deleteCategory" />
    </div>
  );
};

export default PoliciesTabs;
