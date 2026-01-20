import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DESCRIPTION_TYPE, REPAIR_OPTIONS } from '@/constants/select-options';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAssetsStore, useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRAssets } from '@/types/assets-access';
import { IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Container from '../layouts/container';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditAssets from './components/add-edit-assets';
import DeleteAssets from './components/delete-assets';

export interface IAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
}

const Assets = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities: employee, setEntities: setEmployee } = useEmployeeStore();
  const {
    filters,
    setFilters,
    entities,
    setEntities,
    pageNo,
    pageSize,
    totalRecords,
    isNextDisabled,
    isPrevDisabled,
    setPageNumber,
    setPageSize,
    reset,
  } = useAssetsStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(entities);
  const [requestLoading, setRequestLoading] = useState<boolean>(false);

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const fetchEmployees = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
      });
      if (response) {
        setEmployee(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No assets selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('assetDetails', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('assetDetails/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected Assets deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('assetDetails', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IRAssets>('assetDetails', {
        pageNo,
        pageSize,
        query: filters,
      });
      if (response) setEntities(response);
      localStorage.setItem('assetsData', JSON.stringify(response));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [filters, pageNo, pageSize]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    return () => {
      setFilters({});
      reset();
    };
  }, []);

  const showActionColumn = hasPermission('assetDetails', 'update') || hasPermission('assetDetails', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Assets</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Assets | Bteam" description="Assets page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="bg-[#E3E5E7] rounded-t-md px-4 py-3">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <div className="w-full">
                    <DebouncedSearchInput
                      className="w-full"
                      onSearch={(value: string) => handleFilterChange('search', value)}
                      value={filters?.employeeName}
                      placeholder="Search..."
                    />
                  </div>

                  <FilterSelect
                    className="w-full"
                    placeholder="Filter By Type"
                    options={DESCRIPTION_TYPE}
                    onChange={(value) => handleFilterChange('type', value)}
                  />

                  <FilterSelect
                    className="w-full"
                    placeholder="IS Assigned"
                    options={REPAIR_OPTIONS}
                    onChange={(value) => handleFilterChange('isAssigned', value)}
                  />
                </div>
              </div>

              <div className="flex justify-center lg:justify-end lg:items-end">
                {hasPermission('assetDetails', 'create') && (
                  <Button
                    variant="primary"
                    className="w-full sm:w-auto lg:w-auto whitespace-nowrap px-6"
                    onClick={() => onDialogChange('add-assets', true)}
                  >
                    + Add Assets
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && (
          // hasPermission('assetDetails', 'bulkDelete') &&
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Assets ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {/* {hasPermission('assetDetails', 'bulkDelete') && ( */}
                <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                  <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                </TableHeader>
                {/* )} */}
                <TableHeader 
                className={cn('min-w-28', !hasPermission('assetDetails', 'bulkDelete') && 'pl-8')}
                >Title</TableHeader>
                <TableHeader className="min-w-32 pl-6">Type</TableHeader>
                <TableHeader className="min-w-32">Description</TableHeader>
                <TableHeader className="min-w-32">Is Assigned</TableHeader>
                <TableHeader className="min-w-32">Created At</TableHeader>
                <TableHeader className="min-w-32">Comments</TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={8}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {/* {hasPermission('assetDetails', 'bulkDelete') && ( */}
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </TableData>
                      {/* )}  */}

                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('assetDetails', 'bulkDelete') && 'pl-8')}
                      >
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate max-w-[160px] cursor-pointer flex items-center gap-1">
                                <Typography variant="table" className="font-semibold">
                                  {item.title || '--'}
                                </Typography>
                                <Typography variant="table">/</Typography>
                                <Typography variant="table">{item.serialNumber ? item.serialNumber : '--'}</Typography>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                              <Typography variant="small" className="text-gray-700">
                                {item.title || '--'} / {item.serialNumber ? item.serialNumber : '--'}
                              </Typography>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <Typography
                          variant="table"
                          className={cn(
                            'px-3 py-1 m-3 text-xs items-center justify-center rounded-2xl capitalize transition-colors',
                            {
                              'bg-gray-200 text-gray-500 hover:bg-gray-200 box-shadow':
                                item?.descriptionType === 'assets',
                              'bg-blue-100 text-blue-400 hover:bg-blue-200 box-shadow':
                                item?.descriptionType === 'access',
                            },
                          )}
                        >
                          {item.descriptionType
                            ? item.descriptionType.charAt(0).toUpperCase() + item.descriptionType.slice(1)
                            : '--'}
                        </Typography>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate max-w-[180px] max-h-[200px] cursor-pointer text-xs text-gray-700">
                                {item?.description ? (
                                  <span dangerouslySetInnerHTML={{ __html: item.description }} />
                                ) : (
                                  'N/A'
                                )}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                              {item?.description ? (
                                <div
                                  className="text-gray-700 text-sm"
                                  dangerouslySetInnerHTML={{ __html: item.description }}
                                />
                              ) : (
                                <Typography variant="small" className="text-gray-700">
                                  N/A
                                </Typography>
                              )}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        {' '}
                        {item.employee && (
                          <Typography variant="table">
                            {Array.isArray(item.employee) && item.employee.length > 0
                              ? item.employee.map((emp) => emp.fullName).join(', ')
                              : '--'}
                          </Typography>
                        )}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <Typography variant="table">
                          {item.createdAt ? dateUtil(item.createdAt).format('dd-MM-yyyy') : '--'}
                        </Typography>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate max-w-[160px] cursor-pointer">
                                <Typography variant="table">{item?.needRepair?.comments || '--'}</Typography>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                              <Typography variant="small" className="text-gray-700">
                                {item?.needRepair?.comments || '--'}
                              </Typography>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableData>

                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="flex justify-end gap-1 sm:gap-2 pr-5">
                            {hasPermission('assetDetails', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => onDialogChange('add-assets', true, item)}
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('assetDetails', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => onDialogChange('delete-assets', true, { id: item.id })}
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
                  <TableData colSpan={8}>
                    <EntitiesNotFound name="Assets" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container>
      {!requestLoading && (
        <Pagination
          pageNo={pageNo}
          pageSize={pageSize}
          totalRecords={totalRecords}
          isNextDisabled={isNextDisabled}
          isPrevDisabled={isPrevDisabled}
          setPageNumber={setPageNumber}
          setPageSize={setPageSize}
        />
      )}
      {dialogs['delete-assets'] && <DeleteAssets refetch={fetch} dialogKey="delete-assets" />}
      {dialogs['add-assets'] && <AddEditAssets dialogKey="add-assets" refetch={fetch} />}
    </Fragment>
  );
};

export default Assets;
