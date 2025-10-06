import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import { removeBulk, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, usePoliciesStore, useSidebarStore } from '@/stores';
import { Policy } from '@/types/policies';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import DeletePolicy from './components/delete-policy';
import useMultiSelect from '@/hooks/useMultiSelect';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const AdminPolicies: React.FC = () => {
  const { expanded } = useSidebarStore();
  const user = useAuthStore((store) => store.user);
  const role = user?.role?.code;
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
    if (!multiSelect.selectedCount) {
      toast.error('No policies selected');
      return;
    }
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
      toast.error('Failed to delete policies');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No Policy selected');
  //     return;
  //   }
  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);

  //   multiSelect.clearSelection();
  // };

  const navigate = useNavigate();

  const fetch = async () => {
    try {
      if (!hasPermission('policies', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<Policy>('policies', {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Unable to get policies');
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
      <Fragment>
        <div
          className={cn(
            'bg-white  overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            role === 'EMPLOYEE'
              ? 'box-shadow h-[calc(100dvh-120px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-120px)] lg:h-[calc(100dvh-120px)]'
              : 'shadow-lg h-[calc(100dvh-180px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-180px)] lg:h-[calc(100dvh-180px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-basic text-xs">
              <tr className="h-12 border-b">
                {hasPermission('policies', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-10 font-thin w-2/6">Name</th>
                <th className="px-2 font-thin">Created At</th>
                <th className="px-2 font-thin">Updated At</th>
                {showActionColumn && <th className="px-2 pr-10 text-end font-thin">Action</th>}
              </tr>
            </thead>
            <tbody className="w-max">
              {loading ? (
                <tr>
                  <td colSpan={5}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                entities.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('policies', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="pl-10 p-2 w-2/6">
                      <Typography variant="table">{item.name}</Typography>
                    </td>

                    <td className="p-2">
                      <div className="flex gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table">{dateUtil(item?.createdAt).format('dd-MM-yyyy')}</Typography>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="flex gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table">{dateUtil(item?.updatedAt).format('dd-MM-yyyy')}</Typography>
                      </div>
                    </td>

                    {showActionColumn && (
                      <td className="p-2">
                        <div className="flex justify-end items-center pr-8 gap-2">
                          {hasPermission('policies', 'get') && (
                            <Button onClick={() => navigate(Paths.POLICIES + '/' + item?.id)} size={'sm'}>
                              View
                            </Button>
                          )}

                          {/* {role !== 'EMPLOYEE' && ( */}
                          <>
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
                          </>
                          {/* )} */}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}

              {entities.length === 0 && (
                <tr>
                  <td align="center" colSpan={5}>
                    <EntitiesNotFound name="Policies" />
                  </td>
                </tr>
              )}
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
      {dialogs['deletePolicy'] && <DeletePolicy fetchAgain={fetch} dialogKey="deletePolicy" />}
    </Fragment>
  );
};

export default AdminPolicies;
