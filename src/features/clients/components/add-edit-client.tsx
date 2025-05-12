import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { CLIENT_STATUS } from '@/constants/select-options';
import { useDialogStore } from '@/stores';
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
  name: z.string().min(1, 'Client name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  email: z.string().email('Invalid email address'),
  noOfEmployees: z.number().gte(0, 'Employees is required'),
  status: z.string().min(1, 'Status is required'),
});

export type ClientDetailsInput = z.infer<typeof Schema>;

const AddEditClient: React.FC<AddEditClientProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const title = data ? 'Edit Client' : 'Add Client';

  const form = useForm<ClientDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      companyName: '',
      email: '',
      noOfEmployees: 0,
      status: 'Active',
    },
  });

  const onSubmit: SubmitHandler<ClientDetailsInput> = async (values) => {
    setLoading(true);

    setTimeout(() => {
      toast.success('Client saved (static)');
      fetchAgain();
      onDialogChange(dialogKey, false);
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={title}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between gap-2" noValidate>
          <TextField
            name="name"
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
            name="email"
            label="Email"
            placeholder="Enter company email"
            isMandatory
            control={form.control}
            type="email"
          />

          <TextField
            name="noOfEmployees"
            label="No. of Employees"
            placeholder="Number of employees"
            isMandatory
            control={form.control}
            type="number"
            maxLength={4}
          />

          <SelectField
            name="status"
            label="Status"
            placeholder="Select status"
            isMandatory
            control={form.control}
            options={CLIENT_STATUS}
          />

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
