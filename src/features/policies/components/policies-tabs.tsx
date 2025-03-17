import { useAuthStore, useCategoryTabsStore, useDialogStore, usePoliciesCategoryStore, usePoliciesStore } from '@/stores';
import { ICategories } from '@/types/leaves';
import React, { useState } from 'react';
import DeleteCategory from './delete-category';
import EditCategory from './edit-category';
import { useLocation } from 'react-router-dom';

interface PoliciesTabsProps {
  refetch: () => void;
}

const PoliciesTabs: React.FC<PoliciesTabsProps> = ({ refetch }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();
  const user = useAuthStore(store => store.user)
  const { entities: categories } = usePoliciesCategoryStore();
  const { categoriesTabs, setCategoriesTabs, setCategoriesTabName, categoriesTabName } = useCategoryTabsStore();
  const location = useLocation();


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
    <div className="overflow-y-scroll overflow-x-scroll duration-500 no-scrollbar">
      <div className="flex justify-between gap-10">
        <div className="grid grid-flow-col auto-cols-max max-w-[300%]">
          {categories?.map((tab, index) => (
            <button
              key={tab?.id || `tab-${index}`}
              onClick={() => {
                setCategoriesTabs(tab?.id), onChangeTab(tab?.name);
              }}
              className={`h-10 w-32 p-3 flex items-center justify-center text-xs rounded-sm rounded-se-full cursor-pointer 
                ${categoriesTabs === tab?.id ? 'bg-white text-blue-600 shadow-md' : 'bg-white text-gray-800'}`}
            >
              {tab?.name}
              {user?.role.code === 'SUPER_ADMIN' && tab.id !== '+' ? ( 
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
              ) : null}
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
