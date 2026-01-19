import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, usePoliciesStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPolicy } from '@/types/policies';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import DeletePolicy from './components/delete-policy';

const AdminPolicies: React.FC = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();

  const {
    pageNo,
    pageSize,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
    entities,
  } = usePoliciesStore();

  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('policies', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('policies/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected policies deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const navigate = useNavigate();

  const fetch = async () => {
    try {
      if (!hasPermission('policies', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IPolicy>('policies', {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const deletePolicy = (id: any) => {
    onDialogChange('deletePolicy', true, id);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize]);

  const showActionColumn =
    hasPermission('policies', 'get') || hasPermission('policies', 'update') || hasPermission('policies', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Policies</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Policies | Bteam" description="Policies page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="flex justify-end items-center gap-4 rounded-t-md px-4 h-16 bg-[#E3E5E7]">
            {hasPermission('policies', 'create') && (
              <Button variant="primary" className="w-max" onClick={() => navigate(Paths.ADD_POLICY)}>
                + Add Policy
              </Button>
            )}
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('policies', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Policies ({multiSelect.selectedCount})
            </Button>
          </div>
        )}


        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('policies', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-40', !hasPermission('policies', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-40">Created At</TableHeader>
                <TableHeader className="min-w-40 pl-10">Updated At</TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">
                  Action
                </TableHeader>}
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
                entities?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('policies', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('policies', 'bulkDelete') && 'pl-8')}
                      >
                        {item.name}
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">{dateUtil(item?.createdAt).format('dd-MM-yyyy')}</Typography>
                        </div>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs pl-10">
                        <div className="flex gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">{dateUtil(item?.updatedAt).format('dd-MM-yyyy')}</Typography>
                        </div>
                      </TableData>
                  
                        {showActionColumn && (
                      <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="flex justify-end items-center pr-5 gap-2">
                            {hasPermission('policies', 'get') && (
                              <Button onClick={() => navigate(Paths.POLICIES + '/' + item?.id)} size={'sm'}>
                                View
                              </Button>
                            )}

                            {hasPermission('policies', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => navigate('/policies/edit/' + item.id)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('policies', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={(e) => deletePolicy(item?.id)}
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
                  <TableData colSpan={5}>
                    <EntitiesNotFound name="Policies" />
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
      {dialogs['deletePolicy'] && <DeletePolicy fetchAgain={fetch} dialogKey="deletePolicy" />}
    </Fragment>
  );
};

export default AdminPolicies;
