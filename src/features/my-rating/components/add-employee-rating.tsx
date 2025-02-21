import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { Textarea } from '@/components/ui/taxarea';
import { search } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore, useLoadingStore, useRatingStore } from '@/stores';
import { IEmployee, IRatingFactor } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEmployeeRatingProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const schema = z.object({
  reviews: z.string().min(1, 'Review cannot be empty'),
  employeeId: z.string().min(1, 'Please select an employee'),
  departmentId: z.string(),
});

export type AddEmployeeRatingInput = z.infer<typeof schema>;

const AddEmployeeRating: React.FC<AddEmployeeRatingProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const { entities: items, filters, setFilters, setEntities } = useRatingStore();

  const { requestLoading, setRequestLoading } = useLoadingStore();

  const form = useForm<AddEmployeeRatingInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      reviews: '',
      employeeId: '',
      departmentId: '',
    },
  });

  const [ratingsState, setRatingsState] = useState<{ [key: string]: number }>({});

  const handleRatingClick = (skill: string, rating: number) => {
    setRatingsState((prev) => ({
      ...prev,
      [skill]: rating,
    }));
  };

  const addEmployeeRating = async () => {
    onDialogChange(dialogKey, false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  const renderStars = (skill: string, rating: number) => {
    return (
      <div className="flex gap-2 shadow-md rounded-lg px-2 mb-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-4 cursor-pointer ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            onClick={() => handleRatingClick(skill, star)}
          />
        ))}
        <span className="ml-2 text-gray-600">{rating}.0</span>
      </div>
    );
  };

  const fetchEmployee = async () => {
    try {
      setRequestLoading(true);
      const response = await search<IEmployee>('profiles', { serverPaging: false });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setRequestLoading(false);
    }
  };

  const fetchFactor = async () => {
    const departmentId = selectedEmployee?.department?.id as string;

    try {
      setRequestLoading(true);
      const response = await search<IRatingFactor>('departmentRatingFactors', {
        query: { departmentId: departmentId },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setRequestLoading(false);
    }
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const selectedEmployee = employeeEntities.find((emp) => emp.id === form.watch('employeeId'));

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    if (selectedEmployee?.department?.id) {
      fetchFactor();
    }
  }, [selectedEmployee]);

  // const onSubmit: SubmitHandler<AddEmployyeRatingInput> = async (values) => {
  //     const payload = {
  //       name: values.name,
  //     };

  //     await create<IAddEmployeeRating, IEmployeeRating>('assignedRatings', payload);
  //     onDialogChange('addDepartment', false);
  //   };

  return (
    <CustomDialog dialogKey={dialogKey} title="Add Employee Rating" className="max-w-[500px]">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(addEmployeeRating)} className="flex flex-col">
          <p className="text-xs text-[#222431] mb-5">Search Employee ID below to add rating.</p>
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
                <div className="box-shadow rounded-lg p-3 mb-4">
                  {selectedEmployee && (
                    <div className="rounded-lg w-full mb-5 px-3">
                      <div className="flex justify-between mb-5">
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
                  <div className="pb-2">
                    <p className="text-xs font-semibold mb-3">Add employee skills rating</p>
                    {items?.map((factor, index) => (
                      <div key={index} className="flex items-center justify-between py-1 last:border-none">
                        <p className="text-gray-700 text-xs break-words w-1/2">
                          {index + 1}. {factor.ratingFactor.factor.name}
                        </p>
                        {renderStars(factor.name, ratingsState[factor.name] || 0)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <p className="text-xs font-semibold mb-2">Comments/Reviews</p>
            <Textarea {...form.register('reviews')} rows={5} placeholder="Comments" className="text-xs mb-6" />
            {form.formState.errors.reviews && (
              <p className="text-red-500 text-xs mt-1">{form.formState.errors.reviews.message}</p>
            )}
          </div>
          <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
            Add Rating
          </LoadingButton>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEmployeeRating;
