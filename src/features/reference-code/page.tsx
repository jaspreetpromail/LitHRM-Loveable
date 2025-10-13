import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useReferenceCodeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import { IReferenceCode } from '@/types/referencec-code';
import AddEditReferenceCode from './components/add-edit-reference-code';
import DeleteReferenceCode from './components/delete-reference-code';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const ReferenceCode = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const {
    filters,
    setFilters,
    setEntities,
    entities,
    pageNo,
    pageSize,
    reset,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useReferenceCodeStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No Reference Codes selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('referenceCodes', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('referenceCodes/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected Reference Codes deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete Reference Codes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('referenceCodes', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IReferenceCode>('referenceCodes', { pageNo, pageSize, query: { ...filters } });
      if (response) setEntities(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('referenceCodes', 'update') || hasPermission('referenceCodes', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Reference Code</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Reference Code | Bteam" description="Reference Code page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={(value) => handleFilterChange('search', value)}
            value={filters?.search}
            placeholder="Search..."
          />
          <div></div>
          {/* <FilterSelect
            className="w-full"
            placeholder="Filter"
            // options={SALARY_STATUS_NEW}
            // onChange={(value) => handleFilterChange('status', value)}
          /> */}
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
            {hasPermission('referenceCodes', 'create') && (
              <Button
                variant="primary"
                className="w-max gap-2"
                onClick={() => onDialogChange('add-edit-reference-code', true)}
              >
                Add Reference Code
              </Button>
            )}
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && 
      // hasPermission('referenceCodes', 'bulkDelete') && 
      (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Reference Code ({multiSelect.selectedCount})
          </Button>
        </div>
      )}

      {!isLoading ? (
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
                  {/* {hasPermission('referenceCodes', 'bulkDelete') && ( */}
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                   {/* )} */}
                  <th className="pl-6 font-thin">RefNo</th>
                  <th className="p-2 font-thin">Purpose</th>
                  <th className="p-2 font-thin">Is Used</th>
                  <th className="p-2 font-thin">Created At</th>
                  {hasAnyActionPermission && <th className="pr-7 font-thin text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {entities?.length ? (
                  entities.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F2F2F2]">
                      {/* {hasPermission('referenceCodes', 'bulkDelete') && ( */}
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                      {/* )}  */}

                      <td className="pl-5 p-2">
                        <Typography variant="table">{item?.refNo}</Typography>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{item?.purpose}</Typography>
                      </td>

                      <td className="p-2">
                        <Typography
                          variant="table"
                          className={`font-medium px-4 py-1 rounded-full box-shadow ${
                            item?.isUsed ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                          }`}
                        >
                          {item?.isUsed ? 'Used' : 'Not Used'}
                        </Typography>
                      </td>

                      <td className="p-2 flex flex-col gap-1">
                        <div className="flex gap-2 justify-start items-center">
                          <img className="w-4 h-4 mt-1" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex items-center gap-1 mt-2">
                            <Typography variant="table">{dateUtil(item?.createdAt).format('dd-MM-yyyy')}</Typography>
                          </div>
                        </div>
                      </td>

                      {hasAnyActionPermission && (
                        <td className="pr-6 p-2 text-end">
                          <div className="flex justify-end gap-2">
                            {hasPermission('referenceCodes', 'update') && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onDialogChange('add-edit-reference-code', true, item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('referenceCodes', 'delete') && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-500 text-red-500"
                                onClick={() => onDialogChange('delete-reference-code', true, { id: item.id })}
                              >
                                <Trash size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={hasAnyActionPermission ? 7 : 6}>
                      <EntitiesNotFound name="Reference Code List" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      <AddEditReferenceCode dialogKey="add-edit-reference-code" refetch={fetch} />
      <DeleteReferenceCode dialogKey="delete-reference-code" refetch={fetch} />
    </Fragment>
  );
};

export default ReferenceCode;
