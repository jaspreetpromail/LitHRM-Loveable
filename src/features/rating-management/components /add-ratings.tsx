import LoadingButton from '@/components/common/loading-button';
import SelectCustomField from '@/components/form/custom-select';
import MultiSelect from '@/components/form/multi-select';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import {
  useDepartmentsStore,
  useDesignationOptionsStore,
  useDesignationStore,
  useDialogStore,
  useRatingFactorsStore,
  useValuesStore,
} from '@/stores';
import { IAddRatings, IRatingFactor, IRatings } from '@/types/employee';
import { IDepartment, IDesignation, IValue } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddRatingsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  departmentId: z.string(),
  designationId: z.string(),
  ratingFactorId: z.array(z.string()),
  ratingValues: z.array(z.string()),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const AddRatings: React.FC<AddRatingsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const { entities: factores, pageNo, pageSize, filters, setEntities } = useRatingFactorsStore();
  const { entities: values, setEntities: setValues } = useValuesStore();
  const { entities: designation, setEntities: setDesignation } = useDesignationOptionsStore();
  const { entities: department, setEntities: setDepartment } = useDepartmentsStore();

  const factorsOptions = factores.map((item) => ({ value: item?.id, label: item?.name }));
  const valuesOptions = values.map((item) => ({ value: item?.id, label: item?.ratingName }));
  const designationOptions = designation.map((item) => ({ value: item.id, label: item?.name }));
  const departmentOptions = department.map((item) => ({ value: item?.id, label: item?.name }));

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      departmentId: '',
      designationId: '',
      ratingFactorId: [],
      ratingValues: [],
    },
  });

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    console.log(values);
    const payload = {
      departmentId: values.departmentId,
      designationId: values.designationId,
      ratingFactors: [
        {
          ratingFactorId: [...values.ratingFactorId],
          ratingValues: [...values.ratingValues],
        },
      ],
    };
    await create<IAddRatings, IRatings>('departmentRatingFactors', payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  const fetchFactors = async () => {
    try {
      const response = await search<IRatingFactor>('ratingFactors', {
        serverPaging:false,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
        console.log('ratingFactors', response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const fetchValues = async () => {
    try {
      const response = await search<IValue>('ratingValues', {
        serverPaging:false,
        query: { ...filters },
      });
      if (response) {
        setValues(response);
        console.log('ratingValues', response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const fetchDesignation = async () => {
    try {
      const response = await search<IDesignation>('designations', {
        serverPaging:false,
        query: { ...filters },
      });
      if (response) {
        setDesignation(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  }; 

  const fetchDepartment = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
        query: { ...filters },
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  useEffect(() => {
    fetchFactors();
    fetchValues();
    fetchDesignation();
    fetchDepartment();
  }, [pageNo, pageSize, filters]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Add Rating</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <SelectCustomField
                  name="departmentId"
                  control={form.control}
                  options={departmentOptions}
                  placeholder="department"
                />
              </div>
              <div className=" w-full">
                <SelectCustomField
                  name="designationId"
                  control={form.control}
                  options={designationOptions}
                  placeholder="designation"
                />
              </div>
              <div className=" w-full">
                <MultiSelect
                  name="ratingFactorId"
                  control={form.control}
                  items={factorsOptions}
                  placeholder="ratingFactor"
                  
                />
              </div>
              <div className=" w-full">
                <MultiSelect
                  name="ratingValues"
                  control={form.control}
                  items={valuesOptions}
                  placeholder="ratingValue"
                />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddRatings;
