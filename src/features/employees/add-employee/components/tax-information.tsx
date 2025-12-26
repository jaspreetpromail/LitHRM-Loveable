import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SubmitHandler, useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';

const customFieldSchema = z.object({
  label: z.string(),
  description: z.string().optional(),
});

const schema = z.object({
  esiNumber: z.union([z.string(), z.number(), z.null()]).transform((val) => (val !== null ? String(val) : val)),
  pfNo: z.union([z.string(), z.number(), z.null()]).transform((val) => (val !== null ? String(val) : val)),
  aadharNumber: z.union([z.string(), z.number(), z.null()]).transform((val) => (val !== null ? String(val) : val)),
  panNumber: z.string().length(10, 'PAN card number must be exactly 10 characters.'),
  customFields: z.array(customFieldSchema).optional(),
});

type CustomFieldsRecord = Record<string, string> | undefined;

const toCustomFieldArray = (
  fields?: CustomFieldsRecord | { label: string; description?: string }[]
) => {
  if (!fields) return [];
  if (Array.isArray(fields)) return fields;

  return Object.entries(fields).map(([label, value]) => ({
    label,
    description: value,
  }));
};

export type TaxInformationInput = z.TypeOf<typeof schema>;

const TaxInformation = () => {

  const { taxInfo, setFormData, completeStep } = useAddEmployeeFormStore();
  const [loading, setLoading] = useState(false);
  const [showAddFieldForm, setShowAddFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldDescription, setNewFieldDescription] = useState('');

  const form = useForm<TaxInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      esiNumber: taxInfo?.esiNumber || '',
      pfNo: taxInfo?.pfNo || '',
      aadharNumber: taxInfo?.aadharNumber || '',
      panNumber: taxInfo?.panNumber || '',
      customFields: toCustomFieldArray(taxInfo?.customFields as CustomFieldsRecord | { label: string; description?: string }[]),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'customFields',
  });

  const onSubmit: SubmitHandler<TaxInformationInput> = async (values) => {
    setFormData({
      taxInfo: {
        ...values,
        customFields: values.customFields || [],
      },
      currentStep: EmployeeFormSteps.SalaryDetails,
    });
    completeStep(EmployeeFormSteps.TaxInfo);
  };

  const addCustomField = () => {
    const label = newFieldLabel.trim();
    if (!label) return;

    append({
      label,
      description: newFieldDescription || undefined,
    });

    setNewFieldLabel('');
    setNewFieldDescription('');
    setShowAddFieldForm(false);
  };

  const toggleAddFieldForm = () => {
    setShowAddFieldForm(!showAddFieldForm);
    if (showAddFieldForm) {
      setNewFieldLabel('');
      setNewFieldDescription('');
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-14">
          <Typography variant="h4">Tax Information</Typography>

          <TextField
            isMandatory={true}
            formClass="w-full"
            name="aadharNumber"
            type="number"
            control={form.control}
            label="Aadhar Number"
            placeholder="Aadhar number"
            maxLength={12}
          />

          <TextField
            isMandatory={true}
            formClass="w-full"
            name="panNumber"
            type="text"
            control={form.control}
            label="PAN Card"
            placeholder="PAN Card number"
            maxLength={10}
            pattern="[A-Z0-9]{10}"
            inputMode="text"
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
            }}
          />

          <TextField
            formClass="w-full"
            name="esiNumber"
            type="number"
            control={form.control}
            label="ESI Number"
            placeholder="ESI Number"
          />
          <TextField
            formClass="w-full"
            type="number"
            name="pfNo"
            control={form.control}
            label="PF No"
            placeholder="PF No"
          />

          <div className="mt-8">
            <div className="space-y-4 mb-4">
              {fields.map((field, index) => (
                <div key={field.id} className="relative">
                  <Typography variant="table" className="font-semibold text-gray-700">
                    {form.watch(`customFields.${index}.label`)}
                  </Typography>
                  {form.watch(`customFields.${index}.description`) && (
                    <div className="flex items-center gap-2">
                      <TextField
                        formClass="w-full"
                        name={`customFields.${index}.description`}
                        control={form.control}
                        placeholder="Description"
                        type="text"
                      />
                    </div>
                  )}

                  <Button
                    type="button"
                    onClick={() => remove(index)}
                    variant="ghost"
                    size="sm"
                    className="absolute top-0 right-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add Field Button */}

            <div className="box-shadow px-4 py-4 mt-8 rounded-xl shadow-lg flex flex-col items-center gap-2 w-full space-y-2">
              <div className="h-4 flex items-center justify-center">
                <button
                  type="button"
                  onClick={toggleAddFieldForm}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-primary"
                >
                  <Plus size={14} />
                  Add Field
                </button>
              </div>

              {showAddFieldForm && (
                <div className="flex flex-col gap-2 w-full items-center space-y-2">
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    className="border border-gray-300 rounded-md p-3 text-xs text-gray-800 focus:outline-none w-full"
                    placeholder="Enter field label"
                  />
                  <textarea
                    value={newFieldDescription}
                    onChange={(e) => setNewFieldDescription(e.target.value)}
                    className="border border-gray-300 rounded-md p-3 text-xs text-gray-800 focus:outline-none w-full resize-none"
                    placeholder="Enter field description (optional)"
                    rows={3}
                  />
                  <Button
                    type="button"
                    onClick={addCustomField}
                    className="bg-primary text-white h-9 w-full rounded-md"
                  >
                    Save
                  </Button>
                </div>
              )}
              </div>
            </div>
          </div>
        <div className="flex items-center gap-4 justify-center">
          <LoadingButton
            isLoading={loading}
            className="bg-primary py-3 px-20 text-white font-bold rounded hover:bg-primary"
          >
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default TaxInformation;
