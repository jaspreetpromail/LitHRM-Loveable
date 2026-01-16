import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, usePlansStore } from '@/stores';
import { IOrganizationPlan } from '@/types/plans';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditClientProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  fullName: z.string().min(1, 'Client name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  hostName: z.string().min(1, 'Company name is required'),
  email: z.string().email('Invalid email address'),
  plan: z.string(),
  password: z.string().optional(),
});

export type ClientDetailsInput = z.infer<typeof Schema>;

interface Organization extends ClientDetailsInput {
  authMethod: 'email';
}

const AddEditClient: React.FC<AddEditClientProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const title = data ? 'Edit Client' : 'Add Client';
  const { entities: plans, setEntities: setplans } = usePlansStore();
  const isEditTrue = !!data;

  const form = useForm<ClientDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fullName: '',
      companyName: '',
      hostName: '',
      email: '',
      plan: '',
      password: '',
    },
  });

  const onSubmit: SubmitHandler<ClientDetailsInput> = async (values) => {
    const payload: Organization = {
      authMethod: 'email',
      ...values,
    };
    try {
      setLoading(true);

      if (isEditTrue) {
        const response = await update<Organization, IOrganizationPlan>('organizations', data?.id, payload);
        if (response) {
          toast.success('Organization updated successfully');
          onDialogChange(dialogKey, false);
          form.reset();
          fetchAgain();
        }
      } else {
        const response = await create<Organization, IOrganizationPlan>('organizations', payload);
        if (response) {
          toast.success('Organization created successfully');
          onDialogChange(dialogKey, false);
          form.reset();
          fetchAgain();
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const plansOptions = plans.map((plan) => ({
    label: plan.name,
    value: plan.id,
  }));

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<IOrganizationPlan>('plans', {
        pageNo: 1,
        pageSize: 100,
        query: {},
      });
      if (response) {
        setplans(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: any) => {
    form.reset({
      fullName: data?.fullName ?? '',
      companyName: data?.companyName ?? '',
      hostName: data?.hostName ?? '',
      email: data?.email ?? '',
      plan: data?.plan?.id ?? '',
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset(), fillForm({});
    };
  }, [dialogs[dialogKey]]);

  useEffect(() => {
    fetch();
  }, []);

  return (
    <CustomDialog
      className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={title}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between gap-2" noValidate>
          <TextField
            name="fullName"
            label="Client Name"
            placeholder="Enter client name"
            isMandatory
            control={form.control}
            type="text"
          />

          <TextField
            name="companyName"
            label="Company Name"
            placeholder="Enter company name"
            isMandatory
            control={form.control}
            type="text"
          />

          <TextField
            name="hostName"
            label="Host Name"
            placeholder="Enter Host name"
            isMandatory
            control={form.control}
            type="text"
          />

          <TextField
            name="email"
            label="Email"
            placeholder="Enter company email"
            isMandatory
            control={form.control}
            type="email"
          />

          <SelectField
            label="Plans"
            isMandatory={true}
            name="plan"
            control={form.control}
            options={plansOptions}
            placeholder="Select a plan"
          />

          {!isEditTrue && (
            <TextField
              name="password"
              label="Password"
              placeholder="Enter password"
              isMandatory
              control={form.control}
              type="text"
            />
          )}
          <div className="flex justify-center mt-4">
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

export default AddEditClient;
