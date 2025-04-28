import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { COMPONENT_VALUE_TYPES, COMPONENTS_TYPES } from '@/constants/select-options';
import { create, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IComponent } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEditComponentsProps {
  dialogKey: string;
  refetch: () => void;
}

const Schema = z.object({
  componentName: z.string().min(1, 'Component name is required'),
  componentType: z.string().min(1, 'Component type is required'),
  value: z.number().gte(0, 'Value is required'),
  valueType: z.string().min(1, 'Type is required'),
  isMandatory: z.boolean().default(false),
});

export type ComponentsDetailsInput = z.TypeOf<typeof Schema>;

const AddEditComponents: React.FC<AddEditComponentsProps> = ({ dialogKey, refetch }) => {
  const [loading, setLoading] = useState(false);
  const { dialogs, onDialogChange, data } = useDialogStore();

  const form = useForm<ComponentsDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      componentName: '',
      componentType: '',
      value: 0,
      valueType: '',
      isMandatory: false,
    },
  });

  const submitHandler: SubmitHandler<ComponentsDetailsInput> = async (value) => {
    const structureId = data?.id;
    try {
      setLoading(true);
      if (data?.item) {
        const response = await update<IComponent, IComponent>(
          'salaryStructureTypes/update',
          structureId + '/' + data?.item._id,
          value,
        );
        if (response) {
          onDialogChange(dialogKey, false);
          form.reset();
          refetch();
        }
      } else {
        const response = await create<IComponent, IComponent>(
          `salaryStructureTypes/add/component/${structureId}`,
          value,
        );
        if (response) {
          onDialogChange(dialogKey, false);
          refetch();
          form.reset();
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: any) => {
    form.reset({
      componentName: data?.item?.componentName || '',
      componentType: data?.item?.componentType || '',
      value: data?.item?.value || 0,
      valueType: data?.item?.valueType || '',
      isMandatory: data?.item?.isMandatory || false,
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
      fillForm({});
    };
  }, [dialogs[dialogKey]]);

  const valueType = form.watch('valueType');

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'componentType') {
        if (value.componentType === 'addition') {
          form.setValue('valueType', 'percentage');
        } else if (value.componentType === 'substraction') {
          form.setValue('valueType', 'fixed');
        } else {
          form.setValue('valueType', '');
        }
  
        form.setValue('value', 0);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);
  
  return (
    <CustomDialog
      title={data?.item ? 'Edit Components' : 'Add Components'}
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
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

            <TextField
              name="value"
              isMandatory={true}
              control={form.control}
              type="number"
              label="Value"
              placeholder="Enter Value"
              maxLength={valueType === 'percentage' ? 2 : undefined}
              max={valueType === 'percentage' ? 0 : undefined}
              min={0}
            />

            <SelectField
              name="valueType"
              disabled={!!form.getValues('valueType')}
              control={form.control}
              options={COMPONENT_VALUE_TYPES}
              label="Value Type"
              placeholder="Select Value Type"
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

          <div className="flex justify-center ml-1 gap-3">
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
