import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import Pagination from '../shared/pagination';
import { useDialogStore, useSidebarStore, useValuesStore } from '@/stores';
import { search } from '@/http/generic-api';
import { useEffect } from 'react';
import cn from '@/utils/cn';
import AddValue from './components/add-value';
import EditValue from './components/edit-value';
import DeleteValue from './components/delete-value';
import { IValue } from '@/types/employee';

const Values = () => {
  const { onDialogChange } = useDialogStore();
  const { expanded } = useSidebarStore();

  const {
    entities: items,
    pageNo,
    pageSize,
    filters,
    setFilters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useValuesStore();

  const onSearch = (value: string) => {
    if (value === 'All') {
      setFilters({});
    } else {
      setFilters({ search: value });
    }
  };

  const fetch = async () => {
    try {
      const response = await search('ratingValues', {
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
        console.log('ratingValues', response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const deleteValue = (id: number) => {
    onDialogChange('deleteValue', true, id);
  };

  const addValue = () => {
    onDialogChange('addValue', true);
  };

  const editValue = (item: IValue) => {
    onDialogChange('editValue', true, item);
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  // const values = [
  //   {
  //     id: 1,
  //     srNo: 1,
  //     name: 'Excellent',
  //   },
  //   {
  //     id: 2,
  //     srNo: 2,
  //     name: 'Very Good',
  //   },
  //   {
  //     id: 3,
  //     srNo: 3,
  //     name: 'Good',
  //   },
  //   {
  //     id: 4,
  //     srNo: 4,
  //     name: 'Average',
  //   },
  //   {
  //     id: 5,
  //     srNo: 5,
  //     name: 'Below Average',
  //   },
  //   {
  //     id: 6,
  //     srNo: 6,
  //     name: 'Worst',
  //   },
  // ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Values</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={addValue}>
            + Add Value
          </Button>
        </div>
      </div>

      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b">
                <th className="pl-6 pr-10 font-thin">Sr.No</th>
                <th className=" pl-2 font-thin">Values</th>
                <th className="pl-2 font-thin"></th>
              </tr>
            </thead>
            <tbody className="w-max">
              {items.map((item, index) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2] w-max ">
                  <td className="p-2 pl-8">
                    <span className="text-[#4a4949] text-xs">{index + 1}</span>
                  </td>
                  <td>
                    <span className="text-[#4a4949] text-xs">{item.ratingName}</span>
                  </td>
                  <td className="p-2 pl-40">
                    <div className="flex gap-5">
                      <img
                        onClick={() => editValue(item)}
                        className="h-3 w-3 cursor-pointer"
                        src="/images/edit.svg"
                        alt="edit-button"
                      />
                      <img
                        onClick={() => deleteValue(item?.id)}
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
      </Fragment>
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      <EditValue fetchAgain={fetchAgain} dialogKey="editValue" />
      <AddValue fetchAgain={fetchAgain} dialogKey="addValue" />
      <DeleteValue fetchAgain={fetchAgain} dialogKey="deleteValue" />
    </Fragment>
  );
};
export default Values;
