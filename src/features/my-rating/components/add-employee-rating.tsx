import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Form } from '@/components/ui/form';

import { search } from '@/http/generic-api';
import { useDepartmentRatingFactorStore, useDialogStore, useEmployeeStore, useLoadingStore } from '@/stores';
import { IDepartmentRatingFactor } from '@/types/depatment-rating-factor';
import { IEmployee } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEmployeeRatingProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const schema = z.object({
  employeeId: z.string().min(1, 'Please select an employee'),
  comment: z.string().min(1, 'Please select an employee'),
  ratingValues: z.array(z.string().min(1, 'Please select a rating')).nonempty('At least one rating is required'),
});

export type AddEmployeeRatingInput = z.infer<typeof schema>;

const AddEmployeeRating: React.FC<AddEmployeeRatingProps> = ({ dialogKey, fetchAgain }) => {
  const { onDialogChange } = useDialogStore();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const { entities: items, setEntities } = useDepartmentRatingFactorStore();

  const { requestLoading, setRequestLoading } = useLoadingStore();

  const form = useForm<AddEmployeeRatingInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: '',
      comment: '',
      ratingValues: [],
    },
  });

  // const renderStars = (skill: string, rating: number) => {
  //   return (
  //     <div className="flex gap-2 shadow-md rounded-lg px-2 mb-1">
  //       {[1, 2, 3, 4, 5].map((star) => (
  //         <Star
  //           key={star}
  //           className={`h-5 w-4 cursor-pointer ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
  //         />
  //       ))}
  //       <span className="ml-2 text-gray-600">{rating}.0</span>
  //     </div>
  //   );
  // };

  const fetchEmployee = async () => {
    try {
      setRequestLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      toast.error('Error fetching employees');
    } finally {
      setRequestLoading(false);
    }
  };

  const selectedEmployee = employeeEntities.find((emp) => emp.id === form.watch('employeeId'));

  const fetchFactor = async () => {
    const departmentId = selectedEmployee?.department?.id as string;

    try {
      setRequestLoading(true);
      const response = await search<IDepartmentRatingFactor>('departmentRatingFactors', {
        query: { departmentId: departmentId },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error('Unable to find Factores');
    } finally {
      setRequestLoading(false);
    }
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const onSubmit = async (values: AddEmployeeRatingInput) => {
    const monthName = new Date().toLocaleString('en-US', { month: 'long' });

    const departmetFactors = items?.map((item) => item.id);
    const payload = {
      year: new Date().getFullYear().toString(),
      month: monthName,
      departmentId: selectedEmployee?.department?.id,
      designationId: selectedEmployee?.designation?.id,
      departmentRatingFactorIds: departmetFactors,
      value: values?.ratingValues,
      ratingToId: values?.employeeId,
      comment: values?.comment,
    };
    console.log(payload)

  

    // try {
    //   setRequestLoading(true);
    //   await create<IMyRating, IRMyRating>('assignedRatings', payload);
    //   if (fetchAgain) fetchAgain();
    //   onDialogChange(dialogKey, false);
    // } catch (error) {
    //   toast.error('Error while assigning rating');
    // } finally {
    //   setRequestLoading(false);
    // }
  };

  const getRatingValues = (item: any) => {
    return (
      item.ratingFactor?.ratingValues?.map((values: any) => ({
        value: String(values?.ratingValue),
        label: values?.ratingName,
      })) || []
    );
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    if (selectedEmployee?.department?.id) {
      fetchFactor();
    }
  }, [selectedEmployee]);

  return (
    <CustomDialog dialogKey={dialogKey} title="Add Employee Rating" className="max-w-[500px] max-h-[500]">
      <div className="overflow-y-auto no-scrollbar max-h-[70vh] px-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <p className="text-xs text-[#222431] mb-3">Search Employee ID below to add rating.</p>
            <div className="mb-5">
              <SelectField
                name="employeeId"
                control={form.control}
                options={empOptions}
                placeholder="Select an employee"
              />
            </div>
            {requestLoading ? (
              <div className="h-40">
                <Loader />
              </div>
            ) : (
              <>
                {items && items.length > 0 && (
                  <div className="box-shadow rounded-lg px-1 py-2 pb-4 mb-5">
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
                          <span className="text-xs text-[#F35162] bg-[#fedde1] rounded-2xl h-8 px-4 pt-2 text-center">
                            Active
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="pb-2 px-4">
                      <p className="text-xs font-semibold mb-3">Add employee skills rating</p>
                      {items?.map((item, index) => {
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
                                placeholder="values"
                              />
                            </div>

                            {/* <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none text-xs p-3">
                              Ratings Values
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              {item?.ratingFactor?.ratingValues?.map((item: any) => (
                                <DropdownMenuItem>{renderStars(item.raingName, item?.ratingValue)}</DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu> */}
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
            <div className="w-full flex justify-center items-center">
              <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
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
