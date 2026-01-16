import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useTemplatesStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ITemplate } from '@/types/template';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditTemplate from './components/add-edit-templates';
import DeleteTemplate from './components/delete-template';
import TemplateDetail from './components/template-detail';


const Templates = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();
  const { user } = useAuthStore();
  const { dialogs, onDialogChange } = useDialogStore();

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
  } = useTemplatesStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No values selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('templates', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('templates/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected templates deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false)
    }
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('templates', 'search')) {
        return;
      }
      setLoading(true);

      const queryParams: any = { ...filters };
      if (user?.role?.code === 'SUPER_ADMIN') {
        queryParams.isDefault = true;
      } else {
        queryParams.isDefault = 'false';
      }

      const response = await search<ITemplate>('templates', {
        pageNo,
        pageSize,
        query: queryParams,
      });
      if (response) {
        setEntities(response);
      }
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
    return () => setFilters({});
  }, []);

  const showActionColumn = hasPermission('ratingValues', 'update') || hasPermission('ratingValues', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Templates</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Templates | Bteam" description="Templates page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('name', value)}
              value={filters?.name}
              placeholder="Search..."
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
              {hasPermission('templates', 'create') && (
                <Button variant="primary" className="w-max"
                  // onClick={() => navigate(Paths.ADD_EDIT_TEMPLATE.replace('/:id?', ''))}
                  onClick={() => onDialogChange('add-edit-templates', true)}
                >
                  + Add Template
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('templates', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm"
            // onClick={deleteSelectedItems}
            >
              Delete Selected Templates ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('templates', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-32 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader
                  className={cn('min-w-40', !hasPermission('templates', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-40">Type</TableHeader>
                <TableHeader className="min-w-32">Subject</TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={5}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow
                      key={item.id}
                      className="hover:bg-[#F2F2F2] group cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDialogChange('templateDetail', true, item)
                      }}
                    >
                      {hasPermission('templates', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData
                        className={cn('text-[#4A4949] text-xs', !hasPermission('templates', 'bulkDelete') && 'pl-8')}
                      >
                        {item.name}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item.code}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item.subject}
                      </TableData>

                      {/* Actions */}
                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex items-center gap-2 pr-5 justify-end">
                            <Button
                              size={'sm'}
                              className="border-primary py-3.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(Paths.ADD_EDIT_TEMPLATE.replace(':id?', String(item.id)));
                              }}
                            >
                              Edit Template
                            </Button>
                            {hasPermission('templates', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDialogChange('add-edit-templates', true, item);
                                }}
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('templates', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDialogChange('deleteTemplate', true, item);
                                }}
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

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={5}>
                    <EntitiesNotFound name="Templates" />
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
      <DeleteTemplate dialogKey="deleteTemplate" fetchAgain={fetch} />
      <AddEditTemplate dialogKey="add-edit-templates" fetchAgain={fetch} />
      <TemplateDetail />
    </Fragment>
  );
};
export default Templates;
