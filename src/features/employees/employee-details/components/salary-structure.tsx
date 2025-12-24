import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useDialogStore, useSalaryStructureStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IAssignSalaryStructure, IAssignSalaryStructures, ISalaryStructure } from '@/types/salary-structure';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface SalaryStructureProps {
  dialogKey: string; 
  refetch: () => void;
}

const Schema = z.object({
  salary: z.string().min(1, 'required'),
});

export type SalaryStructureDetailsInput = z.TypeOf<typeof Schema>;

const SalaryStructure: React.FC<SalaryStructureProps> = ({ dialogKey, refetch }) => {
  const [loading, setLoading] = useState(false);
  const { entities, filters, setEntities } = useSalaryStructureStore();
  const { onDialogChange } = useDialogStore();
  const { id } = useParams();
    const { hasPermission, setPermissions } = useUserPermissionsStore();

  const form = useForm<SalaryStructureDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      salary: '', 
    },
  });

  const salaryStructureTypes = entities
  ?.map((salaryStructureType) => {
    if (!salaryStructureType?.name || !salaryStructureType?.id) return null;
    return {
      label: salaryStructureType.name,
      value: salaryStructureType.id,
    };
  })
  .filter(Boolean) as { label: string; value: string }[];

  
  const fetch = async () => {
    try {
      if (!hasPermission('salaryStructureTypes', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<ISalaryStructure>('salaryStructureTypes', {
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const submitHandler: SubmitHandler<SalaryStructureDetailsInput> = async (value) => {
    console.log(value);
    try {
       if (!hasPermission('salaryStructureTypes', 'search')) {
        return;
      }
      setLoading(true);
      const payload: IAssignSalaryStructure = {
        salaryStructureId: value.salary,
        employeeId: id ?? '',
      };
      const response = await create<IAssignSalaryStructure, IAssignSalaryStructures>(
        `salaryStructureTypes/assign/Structure/${value.salary}/${id}`,
        payload,
      );
      if (response) {
        onDialogChange(dialogKey, false);
        refetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  return (
    <CustomDialog
      title="Assign Salary Structure"
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          <div className="space-y-2 mb-10 mt-4">
            <SelectField
              name="salary"
              control={form.control}
              options={salaryStructureTypes}
              label="Salary"
              placeholder="Select Salary"
            />
          </div>

          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default SalaryStructure;
