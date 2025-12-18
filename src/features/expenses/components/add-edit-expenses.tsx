import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectCustomField from '@/components/form/custom-select';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EXPENSES_OPTIONS, EXPENSES_STATUS, PURPOSE_OPTIONS } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { IExpenses, IExpensesPayload } from '@/types/expenses';
import { dateUtil } from '@/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'path';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddExpensesProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  ammount: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val > 0, 'Amount must be a valid number'),
  paidBy: z.string().min(1, 'Paid By is required'),
  purpose: z.string().min(1, 'Purpose is required'),
  date: z.union([z.string().min(1, 'date is required'), z.date()]),
  comment: z.string().optional(),
  status: z.string().min(1, 'Status is required'),
});

export type AddExpensesInput = z.infer<typeof Schema>;

const AddEditExpenses: React.FC<AddExpensesProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((store) => store.user);
  const isEdit = Boolean(data && Object.keys(data).length);
  const { hasPermission } = useUserPermissionsStore();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);

  const form = useForm<AddExpensesInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      ammount: 0,
      paidBy: '',
      purpose: '',
      date: '',
      comment: '',
      status: '',
    },
  });

  const fillForm = (data: Partial<IExpenses>) => {
    form.reset({
      ammount: data?.ammount ?? 0,
      paidBy: data?.paidBy?.id ?? '',
      purpose: data?.purpose ?? '',
      date: data?.date ?? '',
      comment: data?.comment ?? '',
      status: data.status,
    });
  };

  useEffect(() => {
    if (data && isEdit) fillForm(data);
  }, [data]);

  useEffect(() => {
    if (!dialogs[dialogKey]) {
      form.reset();
    }
  }, [dialogs[dialogKey]]);

  const onSubmit: SubmitHandler<AddExpensesInput> = async (values) => {
    try {
      setLoading(true);

      const payload: IExpensesPayload = {
        ammount: Number(values.ammount),
        paidBy: values.paidBy,
        purpose: values.purpose,
        date: values.date ? dateUtil(values.date).format('yyyy-MM-dd') : '',
        comment: values.comment || '',
        status: values.status,
        organization: user?.organization?.id || '',
      };

      if (isEdit) {
        if (!hasPermission('expenses', 'update')) {
          return;
        }
        await update<IExpensesPayload, IExpenses>('expenses', data?.id, payload);
        toast.success('Expense updated successfully!');
      } else {
        if (!hasPermission('expenses', 'create')) {
          return;
        }
        await create<IExpensesPayload, IExpenses>('expenses', payload);
        toast.success('Expense created successfully!');
        form.reset();
      }

      refetch?.();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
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

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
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
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setEmployeesLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEdit ? 'Edit Expense' : 'Add Expense'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-2 mb-10">
            <TextField name="ammount" control={form.control} type="number" label="Amount" placeholder="Enter amount" />
            <SelectCustomField
              name="paidBy"
              control={form.control}
              options={empOptions}
              placeholder="Paid By"
              label="Paid By"
            />
            <SelectCustomField
              name="purpose"
              control={form.control}
              options={PURPOSE_OPTIONS}
              placeholder="Purpose"
              label="Purpose"
            />
            <DateField isMandatory={true} formClass="w-full" name="date" control={form.control} label="Date" />
            <SelectField
              name="status"
              control={form.control}
              options={EXPENSES_OPTIONS}
              label="Status"
              placeholder="Status"
            />
            <TextAreaField
              rows={4}
              formClass="w-full"
              name="comment"
              control={form.control}
              label="Comment"
              placeholder="Enter comment"
            />
          </div>

          <div className="flex justify-center gap-3">
            <LoadingButton
              disabled={loading}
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

export default AddEditExpenses;
