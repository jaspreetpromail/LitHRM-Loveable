import { Button } from '@/components/ui/button';
import { useCategoriesStore, useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import AddCategories from './components/add-categories';
import EditCategories from './components/edit-categories';
import DeleteCategories from './components/delete-categories';

const Categories = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();

  const { entities: items, filters, setFilters } = useCategoriesStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

    const addCategories = () => {
      onDialogChange('addCategories', true);
    };

    const deleteCategories = () => {
      onDialogChange('deleteProjects', true);
    };

    const editCategories = () => {
      onDialogChange('editCategories', true);
    };

  const categories = [
    {
      id: 1,
      srNo: 1,
      category: 'Asset',
    },
    {
      id: 2,
      srNo: 2,
      category: 'Leave',
    },
    {
      id: 3,
      srNo: 3,
      category: 'Hr',
    },
    {
      id: 4,
      srNo: 4,
      category: 'Increment',
    },
    {
      id: 5,
      srNo: 5,
      category: 'Relieving',
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Categories</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={addCategories}>
            + Add Category
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <table className="md:w-full w-max text-left">
          <thead className="text-[#a9abac] text-xs">
            <tr className="h-12 border-b w-max">
              <th className="pl-5 font-thin">Sr.No</th>
              <th className="font-thin">Categories</th>
              <th className="text-right font-thin pr-7">Action</th>
            </tr>
          </thead>
          <tbody className="w-max">
            {categories.map((category) => (
              <tr key={category.id} className="hover:bg-[#F2F2F2] ">
                <td className="p-2 pl-5">
                  <span className="text-[#4a4949] w-max text-xs">{category.srNo}</span>
                </td>
                <td className="py-2">
                  <span className="text-[#4a4949] w-max text-xs">{category?.category}</span>
                </td>
                <td className="p-2">
                  <div className="flex justify-end gap-4 pr-5">
                    <img
                      onClick={editCategories}
                      className="h-3 w-3 cursor-pointer"
                      src="/images/edit.svg"
                      alt="edit-button"
                    />
                    <img
                        onClick={deleteCategories}
                      className="h-3 w-3 cursor-pointer"
                      src="/images/trash.svg"
                      alt=""
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AddCategories dialogKey='addCategories'/>
      <EditCategories dialogKey='editCategories'/>
      <DeleteCategories dialogKey='deleteProjects' />
    </Fragment>
  );
};
export default Categories;
