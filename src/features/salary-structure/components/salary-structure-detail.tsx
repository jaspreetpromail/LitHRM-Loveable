import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import { ISalaryStructure } from '@/types/leaves';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import AddEditComponents from './add-Edit-components';
import DeleteComponents from './delete-components';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const SalaryStructureDetail = () => {
  const { id } = useParams();
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [salaryStructureTypes, setSalaryStructureTypes] = useState<ISalaryStructure | null>(null);
  const { hasPermission } = useUserPermissionsStore();

  const fetch = async () => {
    try {
      if (!hasPermission('salaryStructureTypes', 'get')) {
        return;
      }
      setLoading(true);
      const salaryStructureTypesId = id as string;
      const response = await getById<ISalaryStructure>('salaryStructureTypes', salaryStructureTypesId);
      if (response) setSalaryStructureTypes(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [id]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Detail</HeaderPageTitle>
      </Header>
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div
          className={cn(
            'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-4 px-10 mb-8">
            <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Name
              </Typography>
              <Typography variant="small"> {salaryStructureTypes?.name || 'N/a'}</Typography>
            </div>
            <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Payment Cycle
              </Typography>
              <Typography variant="small"> {salaryStructureTypes?.paymentCycle || 'N/A'}</Typography>
            </div>
          </div>

          <div className="flex justify-between px-4 mb-6">
            <Typography variant="body" className="font-semibold">
              Components
            </Typography>
            {hasPermission('salaryStructureTypes', 'addComponent') && (
              <Button
                variant="primary"
                className="w-max"
                onClick={() => onDialogChange('add-edit-components', true, { id: salaryStructureTypes?.id })}
              >
                Add Components
              </Button>
            )}
          </div>

          <table className="md:w-full text-left">
            <thead className="text-[#8a8a8b] text-xs">
              <tr className="h-12 border-b">
                <th className="pl-8 p-2 font-thin">Component Name</th>
                <th className="p-2 font-thin">Component Type</th>
                <th className="p-2 font-thin">Value</th>
                <th className="p-2 font-thin">Value Type</th>
                <th className="p-2 font-thin">Is Mandatory</th>
                <th className="p-2 pr-7 text-end font-thin">Action</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {loading ? (
                <tr>
                  <td colSpan={4}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {salaryStructureTypes?.components?.map((component, index) => (
                    <tr key={component._id || index} className="hover:bg-[#F2F2F2]">
                      <td className="p-2 pl-8 ">
                        <Typography variant="table">{component.componentName || 'N/A'}</Typography>
                      </td>
                      <td className="p-2 ">
                        <Typography variant="table">{component.componentType || 'N/A'}</Typography>
                      </td>
                      <td className="p-2  ">
                        <Typography variant="table">{component.value || 'N/A'}</Typography>
                      </td>
                      <td className="p-2  ">
                        <Typography variant="table">{component.valueType || 'N/A'}</Typography>
                      </td>
                      <td className="p-2 ">
                        <Typography variant="table">{component.isMandatory ? 'Yes' : 'No'}</Typography>
                      </td>
                      <td className="p-2">
                        <div className="flex justify-end items-center pr-4 gap-2">
                          {hasPermission('salaryStructureTypes', 'updateComponent') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-primary"
                              onClick={() =>
                                onDialogChange('add-edit-components', true, {
                                  item: component,
                                  id: salaryStructureTypes.id,
                                })
                              }
                            >
                              <Edit size={16} />
                            </Button>
                          )}
                          {hasPermission('salaryStructureTypes', 'deleteComponent') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-500 text-red-500"
                              onClick={() =>
                                onDialogChange('delete-salary-structure', true, {
                                  salaryStructureId: salaryStructureTypes?.id,
                                  id: component?._id,
                                })
                              }
                            >
                              <Trash size={16} />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      )}
      {dialogs['add-edit-components'] && <AddEditComponents refetch={fetch} dialogKey="add-edit-components" />}
      {dialogs['delete-salary-structure'] && (
        <DeleteComponents fetchAgain={fetch} dialogKey="delete-salary-structure" />
      )}
    </Fragment>
  );
};

export default SalaryStructureDetail;
