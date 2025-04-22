import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { COMPONENTS_TYPES } from '@/constants/select-options';
import { create, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IComponent } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditComponentsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  componentName: z.string().min(1, 'Component name is required'),
  componentType: z.string().min(1, 'Component type is required'),
  isMandatory: z.boolean(),
});

export type ComponentsDetailsInput = z.TypeOf<typeof Schema>;

const AddEditComponents: React.FC<AddEditComponentsProps> = ({ dialogKey, refetch }) => {
  const [loading, setLoading] = useState(false);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;

  const form = useForm<ComponentsDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      componentName: '',
      componentType: 'addition',
      isMandatory: false,
    },
  });

  const submitHandler: SubmitHandler<ComponentsDetailsInput> = async (value) => {
    const payload: IComponent = {
      componentName: value.componentName,
      componentType: value.componentType,
      isMandatory: value.isMandatory,
    };

    try {
      setLoading(true);
      if (data?.id && data?.salaryStructureId) {
        const updateEndpoint = `salaryStructureTypes/update/${data.salaryStructureId}/${data.id}`;
        const response = await update<IComponent, IComponent>('salaryStructureTypes/update', data?.id, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          form.reset();
          refetch?.();
          toast.success('Salary Structure updated successfully');
        }
      } else {
        const structureId = data?.salaryStructureId || '67ff9d48069cfd5dc4a286a9';
        const response = await create<IComponent, IComponent>(
          `salaryStructureTypes/add/component/${structureId}`,
          payload,
        );
        if (response) {
          onDialogChange(dialogKey, false);
          refetch?.();
          form.reset();
          toast.success('Component added successfully');
        }
      }
    } catch (error) {
      toast.error('Unable to save Salary Structure');
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: any) => {
    form.reset({
      componentName: data?.componentName || '',
      componentType: data?.componentType || '',
      isMandatory: data?.isMandatory || false,
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      fillForm([]);
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Salary Structure' : 'Add Salary Structure'}
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}
          <div className="space-y-2 mb-4 mt-4">
            <TextField
              name="componentName"
              isMandatory={true}
              control={form.control}
              type="text"
              label="Component Name"
              placeholder="Enter Component Name"
            />

            <SelectField
              name="componentType"
              control={form.control}
              options={COMPONENTS_TYPES}
              label="Component Type"
              placeholder="Select Component Type"
            />
          </div>

          <div className="flex items-center gap-2 space-y-1">
            <Typography variant="small" className="font-medium">
              Is Mandatory
            </Typography>
            <Controller
              name="isMandatory"
              control={form.control}
              render={({ field }) => (
                <Checkbox checked={field?.value} onCheckedChange={field?.onChange} id="isAllowedOnNoLeaveDate" />
              )}
            />
          </div>

          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={loading}
              className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditComponents;
