import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { get, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, usePoliciesCategoryStore, usePoliciesStore, useSidebarStore } from '@/stores';
import { ICategories } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import AddCategory from '../components/add-category';
import DeleteCategory from '../components/delete-category';
import EditCategory from '../components/edit-category';
import DeletePolicy from '../components/delete-policy';
import { Policy } from '@/types/policies';

const AdminPolicies: React.FC = () => {
  const { expanded } = useSidebarStore();
  const user =  useAuthStore((store)=>store.user)
  const role = user?.role?.code
  console.log("user",user);
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = usePoliciesStore();
  const { id } = useParams();


  const navigate = useNavigate();

  const fetchPolicy = async () => {
    try {
      setLoading(true);
      const response = await search<Policy>('policies', {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
      console.log(response);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get policies');
    } finally {
      setLoading(false);
    }
  };

  const deletePolicy = (id: any) => {
    onDialogChange('deletePolicy', true, id);
  };

  const editPolicy = (item: Policy) => {
    onDialogChange('editPolicy', true, item);
  };

  useEffect(() => {
    fetchPolicy();
  }, [pageNo, pageSize]);

 
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Policies</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
    {role!=="EMPLOYEE" &&  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <div></div>
        <div></div>
        <div className="gap-3 flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={() => navigate(Paths.ADD_POLICY)}>
            + Add Policy
          </Button>
        </div>
      </div>}

      {/* <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 justify-items-center rounded-t-md px-4 py-3 bg-[#E3E5E7] h-[calc(100dvh-100px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] transition-all"> */}
      {/* <div className="flex flex-col justify-between place-items-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 ">
          <div></div>
          <div className="items-end flex gap-4 mr-6 w-max">
            <Button variant="primary" className="w-max" onClick={addCategory}>
              + Category
            </Button>
            <Button variant="primary" className="w-max" onClick={addPolicy}>
              + Add Policy
            </Button>
          </div>
          <div className='flex justify-start items-start w-[96%] mt-2 mr-5 '>
            <PoliciesTabs refetch={fetch} />
          </div>
        </div> */}

      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-basic text-xs">
              <tr className="h-12 border-b">
                <th className="pl-10 font-thin">Name</th>
                <th className="px-2 font-thin">Created At</th>
                <th className="px-2 font-thin">Updated At</th>
                <th className="px-2 pr-8 text-end font-thin">Action</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {entities.map((item) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2]">
                  <td className="pl-10 p-2">
                    <Typography variant="table">{item.policyCategory}</Typography>
                  </td>

                  <td className="p-2">
                    <Typography variant="table">{dateUtil(item?.createdAt).format('dd-MM-yyyy')}</Typography>
                  </td>

                  <td className="p-2">
                    <Typography variant="table">{dateUtil(item?.updatedAt).format('dd-MM-yyyy')}</Typography>
                  </td>

                  <td>
                    <div className="flex justify-end items-center pr-9 gap-2 p-2">
                      <Button onClick={() => navigate(Paths.POLICIES + '/' + item?.id)} size={'sm'}>
                        View
                      </Button>
                     {role!=="EMPLOYEE" && <>
                      <Button size={'sm'} variant={'outline'} onClick={() => navigate('/policies/edit/' + item.id)}>
                        <Edit size={16} />
                      </Button>
                      <Button size={'sm'} variant={'outline'} onClick={(e) => deletePolicy(item?.id)}>
                        <Trash size={16} />
                      </Button>
                     </>}

                      {/* <Button
                        size={'sm'}
                        variant={'outline'}
                        onClick={(e) => {
                          e.stopPropagation();
                          editCategory(category);
                        }}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button
                        size={'sm'}
                        variant={'outline'}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCategory(category.id);
                        }}
                      >
                        <Trash size={16} />
                      </Button> */}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Fragment>

      
      <DeletePolicy fetchAgain={fetchPolicy} dialogKey="deletePolicy" />
    </Fragment>
  );
};

export default AdminPolicies;

{
  /* <div
  className={cn(
    'rounded-b-lg overflow-y-scroll overflow-x-scroll duration-500 no-scrollbar bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-220px)] transition-all ',
    expanded ? 'w-[calc(100dvw-370px)]' : 'w-[calc(100dvw-200px)]',
  )}
>
  <div className="p-4 bg-white ">
    {!loading ? (
      <>
        {policy?.map(
          (item) =>
            categoriesTabs === item.policyCategory?.id && (
              <div key={item?.id} className="h-full space-y-4 ">
                <div className="flex gap-2 justify-between mt-4 ">
                  <div className="flex gap-2">
                    <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                    <Typography variant="small">{dateUtil(item?.createdAt).format('dd MMM, yyyy HH:mm')}</Typography>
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
                  <Typography variant="small" className="text-[#6b6c6d] mb-2 whitespace-pre-line">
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
</div>; */
}
