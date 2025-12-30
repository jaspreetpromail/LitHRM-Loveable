import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Form } from '@/components/ui/form';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Typography } from '@/components/common/typography';
import MonthYearField from '@/components/form/month-year-field';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDepartmentRatingFactorStore, useDialogStore, useEmployeeStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import { IMyRating } from '@/types/leaves';
import { IRMyRating } from '@/types/my-rating';
import { zodResolver } from '@hookform/resolvers/zod';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartmentRatingFactor } from '@/types/rating-management';

interface AddEmployeeRatingProps {
  dialogKey: string;
  refetch?: () => void;
}

const schema = z.object({
  employeeId: z.string().min(1, 'Please select an employee'),
  comment: z.string(),
  ratingValues: z.array(z.string().min(1, 'Please select a rating')).nonempty('Select rating values'),
  month_year: z.object({
    month: z.string().min(1, 'Please select a month & year'),
    year: z.number().min(1900, 'Please select a valid year'),
  }),
});

export type AddEmployeeRatingInput = z.infer<typeof schema>;

const AddEmployeeRating: React.FC<AddEmployeeRatingProps> = ({ dialogKey, refetch }) => {
  const user = useAuthStore((store) => store.user);
  const { dialogs, onDialogChange } = useDialogStore();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const { entities: departmentFactors, setEntities, reset } = useDepartmentRatingFactorStore();

  const [factorLoading, setFactorLoading] = useState<boolean>(false);
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const getPreviousMonth = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return {
      month: date.toLocaleString('en-US', { month:'long'}).toLowerCase(),
      year: date.getFullYear(),
    }
    
  };

  const form = useForm<AddEmployeeRatingInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: '',
      comment: '',
      ratingValues: [],
      month_year: getPreviousMonth(),
    },
  });

  const selectedEmployee = employeeEntities.find((emp) => emp.id === form.watch('employeeId'));

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const onSubmit = async (values: AddEmployeeRatingInput) => {
    const payload: IMyRating = {
      organization: user?.organization?.id as string,
      year: String(values.month_year.year),
      month: values.month_year.month,
      departmentId: selectedEmployee?.department?.id,
      designationId: selectedEmployee?.designation?.id,
      ratingToId: values?.employeeId,
      ...(values?.comment !== '' && { comment: values?.comment }),
      departmentRatingFactors: departmentFactors
        .map((departmentFactor, i) => {
          if (!departmentFactor?.id) return null;
          const matchingValue = values.ratingValues.find(
            (_, index) => departmentFactor?.id === departmentFactors[index]?.id,
          );
          if (!matchingValue) return null;

          return {
            departmentRatingFactorId: departmentFactor.id,
            ratingValueId: matchingValue,
          };
        })
        .filter((item): item is { departmentRatingFactorId: string; ratingValueId: string } => item !== null),
    };

    try {
       if (!hasPermission('assignedRatings', 'create')) {
        return;
      }
      setRequestLoading(true);
      await create<IMyRating, IRMyRating>('assignedRatings', payload);
      if (refetch) refetch();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setRequestLoading(false);
    }
  };

  const getRatingValues = (item: any) => {
    return (
      item.ratingFactor?.ratingValues?.map((values: any) => ({
        value: String(values?.id),
        label: values?.ratingName,
      })) || []
    );
  };

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setEmployeesLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fetchFactors = async () => {
    const designationId = selectedEmployee?.designation?.id as string;

    try {
      setFactorLoading(true);
      const response = await search<IDepartmentRatingFactor>('departmentRatingFactors', {
        serverPaging: false,
        query: { designationId: designationId },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setFactorLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('profiles', 'search')) {
      fetchEmployee();
    }
  }, []);

  useEffect(() => {
    if (selectedEmployee?.department?.id) {
      fetchFactors();
    }
  }, [selectedEmployee]);

  useEffect(() => {
    return () => {
      reset();
      form.reset();
    };
  }, [dialogs[dialogKey]]);

  

    return (
      <CustomDialog title="Add Employee Rating" className="max-w-[500px]" dialogKey={dialogKey}>
        <div className="overflow-y-auto no-scrollbar max-h-[70vh] ">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex md:flex-row flex-col gap-3 mb-2">
                <SelectField
                  label="Select Employee"
                  name="employeeId"
                  control={form.control}
                  options={empOptions}
                  placeholder="Select an employee"
                />
                <MonthYearField
                  label=" Select month and year"
                  disabled={!form.watch('employeeId')}
                  control={form.control}
                  name="month_year"
                />
              </div>
              {employeesLoading || factorLoading ? (
                <div className="h-40">
                  <Loader />
                </div>
              ) : (
                <>
                  {departmentFactors && departmentFactors.length > 0 && (
                    <div className="box-shadow rounded-lg mx-1 py-2 pb-4 mb-5">
                      <div></div>
                      {selectedEmployee && (
                        <div className="rounded-lg w-full px-3 py-2">
                          <div className="flex justify-between mb-3">
                            <div className="flex gap-3">
                              <Avatar className="border border-primary">
                                <AvatarFallback>
                                  <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold w-max">{selectedEmployee.employeeId}</span>
                                <span className="text-xs text-[#5c5b5b] w-max">
                                  {selectedEmployee?.user?.fullName || 'N/A'}
                                </span>
                              </div>
                            </div>
                            <span className="text-xs text-green-500 bg-green-100 rounded-2xl h-8 px-4 pt-2 text-center">
                              Active
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="pb-2 px-4">
                        <p className="text-xs font-semibold mb-3">Add employee skills rating</p>
                        {departmentFactors?.map((item, index) => {
                          const options = getRatingValues(item);
                          return (
                            <div key={index} className="flex items-center justify-between py-2 last:border-none">
                              <p className="text-gray-700 text-xs break-words w-1/2">
                                {index + 1}. {item?.ratingFactor?.factor?.name}
                              </p>
                              <div className="w-[45%]">
                                <SelectField
                                  name={`ratingValues.${index}`}
                                  control={form.control}
                                  options={options}
                                  placeholder="Select"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="px-4">
                        <p className="text-xs font-semibold mb-1">Comments/Reviews</p>
                        <TextAreaField name="comment" control={form.control} rows={5} placeholder="Comments" />
                      </div>
                    </div>
                  )}
                </>
              )}

              {form.watch('employeeId') && departmentFactors && departmentFactors.length <= 0 && (
                <Typography variant="body" className="text-gray-800 text-center mb-3">
                  Factors not Available
                </Typography>
              )}

              <div className="w-full flex justify-center items-center">
                <LoadingButton
                  disabled={departmentFactors?.length === 0}
                  isLoading={requestLoading}
                  className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                >
                  Add Rating
                </LoadingButton>
              </div>
            </form>
          </Form>
        </div>
      </CustomDialog>
    );
};

export default AddEmployeeRating;
