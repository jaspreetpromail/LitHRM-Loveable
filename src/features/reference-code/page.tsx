import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useReferenceCodeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IReferenceCode } from '@/types/referencec-code';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditReferenceCode from './components/add-edit-reference-code';
import DeleteReferenceCode from './components/delete-reference-code';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import Container from '../layouts/container';

const ReferenceCode = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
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
      toast.error(error instanceof Error ? error.message : String(error));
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
      toast.error(error instanceof Error ? error.message : String(error));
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
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <div></div>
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
        {multiSelect.selectedCount > 0 && (
          // hasPermission('referenceCodes', 'bulkDelete') &&
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Reference Code ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {/* {hasPermission('referenceCodes', 'bulkDelete') && ( */}
                <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                  <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                </TableHeader>
                {/* )} */}
                <TableHeader 
                className={cn('min-w-32', !hasPermission('referenceCodes', 'bulkDelete') && 'pl-8')}
                >RefNo</TableHeader>
                <TableHeader className="min-w-32">Purpose</TableHeader>
                <TableHeader className="min-w-32">Is Used</TableHeader>
                <TableHeader className="min-w-32">Created At</TableHeader>
                {hasAnyActionPermission && (
                  <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={15}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {/* {hasPermission('referenceCodes', 'bulkDelete') && ( */}
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </TableData>
                      {/* )}  */}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('referenceCodes', 'bulkDelete') && 'pl-8')}
                      >{item?.refNo}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.purpose}</TableData>

                      {/* Monthly */}
                      <TableData className="text-[#4A4949] text-xs">
                        <Typography
                          variant="table"
                          className={`font-medium px-4 py-1 rounded-full box-shadow ${
                            item?.isUsed ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                          }`}
                        >
                          {item?.isUsed ? 'Used' : 'Not Used'}
                        </Typography>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex gap-2 justify-start items-center">
                          <img className="w-4 h-4 mt-1" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex items-center gap-1 mt-2">
                            <Typography variant="table">{dateUtil(item?.createdAt).format('dd-MM-yyyy')}</Typography>
                          </div>
                        </div>
                      </TableData>

                      {/* Actions */}
                      {hasAnyActionPermission && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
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
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={17}>
                    <EntitiesNotFound name="Plans" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container>
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      {dialogs['add-edit-reference-code'] && (
        <AddEditReferenceCode dialogKey="add-edit-reference-code" refetch={fetch} />
      )}
      {dialogs['delete-reference-code'] && <DeleteReferenceCode dialogKey="delete-reference-code" refetch={fetch} />}
    </Fragment>
  );
};

export default ReferenceCode;
