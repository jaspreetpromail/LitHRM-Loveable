import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { ArrowLeft, Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import AddEditComponents from './add-Edit-components';
import DeleteComponents from './delete-components';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import toast from 'react-hot-toast';
import { ISalaryStructure } from '@/types/salary-structure';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';

const SalaryStructureDetail = () => {
  const { id } = useParams();
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [salaryStructureTypes, setSalaryStructureTypes] = useState<ISalaryStructure | null>(null);
  const { hasPermission } = useUserPermissionsStore();
  const navigate = useNavigate();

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
      toast.error(error instanceof Error ? error.message : String(error));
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
        <div className="flex items-center justify-center">
          <Button variant="ghost" className="text-black hover:text-[var(--primary-color)]" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft />
          </Button>
          <HeaderPageTitle>Detail</HeaderPageTitle>
        </div>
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

          <Table className={cn('w-full hxl:w-full', loading && 'w-full', (salaryStructureTypes?.components?.length ?? 0) <= 0 && 'w-full', )}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                <TableHeader className="pl-8 min-w-32">
                  Component Name
                </TableHeader>
                <TableHeader className="min-w-32">
                  Component Type
                </TableHeader>
                <TableHeader className="min-w-32">
                  Value
                </TableHeader>
                <TableHeader className="min-w-32">
                  Value Type
                </TableHeader>
                <TableHeader className="min-w-32">
                  Is Mandatory
                </TableHeader>
                <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={6}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                salaryStructureTypes?.components?.map((component, index) => {
                  return (
                    <TableRow key={component._id || index} className="hover:bg-[#F2F2F2] group">
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize">
                        {component.componentName || 'N/A'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {component.componentType || 'N/A'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {component.value || 'N/A'}
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        {component.valueType || 'N/A'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {component.isMandatory ? 'Yes' : 'No'}
                      </TableData>

                      {/* Actions */}
                      <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                        <div className="flex justify-end items-center pr-5 gap-2">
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
                      </TableData>
                    </TableRow>
                  );
                })
              )}

              {salaryStructureTypes?.components?.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={6}>
                    <EntitiesNotFound name="Components" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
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
