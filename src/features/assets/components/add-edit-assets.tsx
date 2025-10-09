import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import MultiSelect from '@/components/form/multi-select';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { DESCRIPTION_TYPES } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRAssets } from '@/types/assets-access';
import { IEmployee } from '@/types/employee';
import { removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import JoditEditor from 'jodit-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface AddEditAssetsProps {
  dialogKey: string;
  refetch: () => void;
}

const Schema = z
  .object({
    employee: z.string().array().optional(),
    serialNumber: z.string().optional(),
    title: z.string().min(1, 'title is required'),
    descriptionType: z.string().min(1, 'Type is required'),
    needRepair: z.object({
      isRequired: z.boolean(),
      comments: z.string().optional(),
    }),
  })
  .refine(
    (data) => {
      if (data.descriptionType === 'assets') {
        return !!data.serialNumber?.trim();
      }
      return true;
    },
    {
      message: '"serialNumber" is required for assets',
      path: ['serialNumber'],
    },
  );

export type AssetsInput = z.TypeOf<typeof Schema>;

const AddEditAssets: React.FC<AddEditAssetsProps> = ({ dialogKey, refetch }) => {
  const editor = useRef(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const { dialogs, onDialogChange, data } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0;
  const { hasPermission } = useUserPermissionsStore();
  const placeholder = isEditTrue ? '' : 'add Assets/access Details';
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [isAssigned, setIsAssigned] = useState<boolean>(!!data?.employee);

  const config = useMemo(
    () => ({
      placeholder: placeholder,
      readonly: false,
      statusbar: false,
      addNewLine: false,
      toolbarAdaptive: false,
      buttons: ['undo', 'redo', 'bold', 'ul', 'ol', 'paragraph', 'hr'],
      controls: {
        paragraph: {
          list: {
            p: 'Paragraph',
            h1: 'Heading Large',
            h2: 'Heading Medium',
            h3: 'Heading Normal',
            h4: 'Heading Small',
            small: 'Small Text',
          },
          command: 'formatBlock',
        },
      },
    }),
    [],
  );

  const form = useForm<AssetsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      serialNumber: '',
      title: '',
      descriptionType: '',
      employee: [],
      needRepair: {
        isRequired: false,
        comments: '',
      },
    },
  });

  const submitHandler: SubmitHandler<AssetsInput> = async (values) => {
    const assetId = data?.id;

    let filtered = form.watch('descriptionType') === 'access' ? removeKey(values, ['serialNumber']) : { ...values };

    // let filtered = { ...values };

    if (!isAssigned) {
      filtered.employee = [];
    }

    const payload = {
      ...filtered,
      description: content,
    };

    try {
      setLoading(true);

      if (data) {
        if (!hasPermission('assetDetails', 'update')) {
          return;
        }
        const response = await update<AssetsInput, IRAssets>('assetDetails', assetId, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          form.reset();
          refetch();
        }
      } else {
        if (!hasPermission('assetDetails', 'create')) {
          return;
        }
        const response = await create<AssetsInput, IRAssets>('assetDetails', payload);
        if (response) {
          onDialogChange(dialogKey, false);
          form.reset();
          refetch();
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user?.fullName!,
  }));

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
      toast.error('Error fetching employees');
    } finally {
      setEmployeesLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  const fillForm = (data?: any) => {
    form.reset({
      employee: data?.employee
        ? Array.isArray(data.employee)
          ? data.employee.map((emp: any) => emp.id)
          : [data.employee.id]
        : [],
      serialNumber: data.serialNumber ? data.serialNumber : '',
      title: data.title || '',
      descriptionType: data.descriptionType || '',
      needRepair: {
        isRequired: data?.needRepair?.isRequired || false,
        comments: data?.needRepair?.comments || '',
      },
    });
  };

  const employeeValue = form.watch('employee');

  useEffect(() => {
    if (!employeeValue || employeeValue.length === 0) {
      setIsAssigned(false);
    } else {
      setIsAssigned(true);
    }
  }, [employeeValue]);

  useEffect(() => {
    if (data) {
      fillForm(data);
      setContent(data.description || '');
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      setContent('');
      fillForm({});
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Assets Allocation' : 'Add Assets Allocation'}
      className="w-[95vw] max-w-[400px] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[700px] xl:max-w-[800px] rounded-lg"
      dialogKey={dialogKey}
    >
      <div className="max-h-[80vh] overflow-y-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submitHandler)}>
            <div className="space-y-4 mb-4 mt-4 px-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="w-full">
                  <TextField
                    name="title"
                    control={form.control}
                    label="Title"
                    placeholder="e.g. Monitor - SN12345, CPU - SN54321"
                  />
                </div>
                <div className="w-full">
                  <SelectField
                    label="Description Type"
                    options={DESCRIPTION_TYPES}
                    name="descriptionType"
                    control={form.control}
                    placeholder="select Type"
                  />
                </div>
              </div>

              {form.watch('descriptionType') === 'assets' && (
                <div className="w-full">
                  <TextField
                    name="serialNumber"
                    control={form.control}
                    label="Serial Number"
                    placeholder="e.g. Monitor - SN12345, CPU - SN54321"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Typography variant="small" className="font-medium">
                  Description
                </Typography>
                <div className="bg-white box-shadow rounded-xl w-full jodit-assets">
                  <div className="overflow-hidden rounded-xl">
                    <JoditEditor
                      ref={editor}
                      value={content}
                      config={config}
                      tabIndex={1}
                      // onBlur={(newContent) => setContent(newContent)} // preferred to use only this option to update the content for performance reasons
                      onChange={(newContent) => {
                        setContent(newContent);
                      }}
                    />
                  </div>
                </div>
              </div>

              {form.watch('descriptionType') !== 'access' && (
                <div className="space-y-4">
                  {/* Toggle */}
                  <div className="flex items-center gap-2">
                    <Typography variant="table" className="text-black font-medium">
                      Repair Required?
                    </Typography>
                    <Switch
                      checked={form.watch('needRepair.isRequired')}
                      onCheckedChange={(checked) => form.setValue('needRepair.isRequired', checked)}
                      className="h-5 w-10 rounded-full"
                    />
                  </div>

                  {/* Conditional comments field */}
                  {form.watch('needRepair.isRequired') && (
                    <div className="w-full">
                      <TextField
                        name="needRepair.comments"
                        control={form.control}
                        label="Comments"
                        placeholder="Add comments about repair"
                      />
                    </div>
                  )}
                </div>
              )}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Typography variant="table" className="text-black font-medium">
                    Assign to Employee?
                  </Typography>

                  <Switch
                    checked={isAssigned}
                    onCheckedChange={(checked) => {
                      setIsAssigned(checked);
                      if (!checked) {
                        form.setValue('employee', []);
                      }
                    }}
                    className="h-5 w-10 rounded-full"
                  />
                </div>

                {isAssigned && (
                  <div className="w-full">
                    <MultiSelectTags
                      name="employee"
                      control={form.control}
                      items={empOptions}
                      label="Employee"
                      placeholder="Select an employee"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-center ml-1 gap-3 mt-8">
              <LoadingButton
                isLoading={loading}
                className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
              >
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </div>
    </CustomDialog>
  );
};

export default AddEditAssets;
