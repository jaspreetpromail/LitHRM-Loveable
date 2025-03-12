import Spinner from '@/components/common/loaders/spinner';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { search } from '@/http/generic-api';
import {
  useCategoryTabsStore,
  useDialogStore,
  usePoliciesCategoryStore,
  usePoliciesStore,
  useSidebarStore,
} from '@/stores';
import { ICategories } from '@/types/employee';
import { Policy } from '@/types/policies';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import AddCategory from '../components/add-category';
import AddPolicy from '../components/Add-policy';
import DeletePolicy from '../components/delete-policy';
import EditPolicy from '../components/edit-policy';
import PoliciesTabs from '../components/policies-tabs';


const AdminPolicies: React.FC = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const { entities, setEntities } = usePoliciesCategoryStore();
  const { entities: policy, setEntities: setPolicy, filters, pageNo, pageSize } = usePoliciesStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { categoriesTabs, setCategoriesTabName, categoriesTabName } = useCategoryTabsStore();

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<ICategories>('policyCategories', { serverPaging: false });
      if (response) {
        setEntities(response);
        setCategoriesTabName(entities[0].name);
      }
    } catch (error) {
      toast.error('unable to get categories');
    } finally {
      setLoading(false);
    }
  };

  const fetchPolicy = async () => {
    try {
      setLoading(true);
      const response = await search<Policy>('policies', {
        pageNo,
        pageSize,
        query: { categoryName: categoriesTabName, ...filters },
      });
      if (response) setPolicy(response);
    } catch (error) {
      toast.error('unalble to get policies');
    } finally {
      setLoading(false);
    }
  };

  const addCategory = () => {
    onDialogChange('addCategory', true);
  };

  const addPolicy = () => {
    onDialogChange('addPolicy', true);
  };

  const deletePolicy = (id: any) => {
    onDialogChange('deletePolicy', true, id);
  };

  const editPolicy = (item: Policy) => {
    onDialogChange('editPolicy', true, item);
  };

  useEffect(() => {
    if (categoriesTabName) {
      fetchPolicy();
    }
  }, [pageNo, pageSize, filters, categoriesTabName]);

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Policies</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <div className="flex justify-between place-items-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 ">
          <div></div>
          <div className="items-end flex gap-4 mr-6">
            <Button variant="primary" className="w-max" onClick={addCategory}>
              + Category
            </Button>
            <Button variant="primary" className="w-max" onClick={addPolicy}>
              + Add New Policy
            </Button>
          </div>
        </div>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-370px)]' : 'w-[calc(100dvw-200px)]',
          )}
        >
          <PoliciesTabs refetch={fetch} />
          <div className="rounded-md p-4 bg-white ">
            {!loading ? (
              <>
                {policy?.map(
                  (item) =>
                    categoriesTabs === item.policyCategory?.id && (
                      <div key={item?.id} className="h-full space-y-4">
                        <div className="flex gap-2 justify-between mt-4">
                          <div className="flex gap-2">
                            <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                            <Typography variant="small">
                              {dateUtil(item?.createdAt).format('dd MMM, yyyy HH:mm')}
                            </Typography>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none">
                              <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              <DropdownMenuItem onClick={() => editPolicy(item)}>
                                <Typography variant="small">Edit</Typography>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => deletePolicy(item.id)}>
                                <Typography variant="small">Delete</Typography>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className="flex flex-col">
                          <Typography variant="small" className="text-[#6b6c6d] mb-2">
                            {item.text}
                          </Typography>
                          <Typography variant="small" className="text-[#1961D5]">
                            {item.link}
                          </Typography>
                        </div>
                      </div>
                    ),
                )}
              </>
            ) : (
              <Spinner />
            )}
          </div>
        </div>
      </div>

      <AddPolicy refetch={fetchPolicy} dialogKey="addPolicy" />
      <AddCategory refetch={fetch} dialogKey="addCategory" />
      <EditPolicy fetchAgain={fetchPolicy} dialogKey="editPolicy" />
      <DeletePolicy fetchAgain={fetchPolicy} dialogKey="deletePolicy" />
    </Fragment>
  );
};

export default AdminPolicies;
