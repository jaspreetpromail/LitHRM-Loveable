import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import DateField from '@/components/form/date-field';
import MonthPickerField from '@/components/form/month-picker';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import YearField from '@/components/form/year-field';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { SALARY_STATUS } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { get, update } from '@/http/generic-api';
import { useSidebarStore } from '@/stores';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { zodResolver } from '@hookform/resolvers/zod';
import { current } from 'immer';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, useWatch } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { z } from 'zod';

const Schema = z.object({
  employee: z.string().min(1, 'Employee is required'),
  fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
  toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
  monthDays: z.number().gte(0, 'Month days is required'),
  workDays: z.number().gte(0, 'Work Days is required'),
  status: z.string().min(1, 'Status is required'),
  deductionAmount: z.number().gte(0, 'Deduction Amount is required'),
  netAmount: z.number().gte(0, 'Net Amount is required'),
  leaveDays: z.number(),
  grossSalary: z.number(),
  components: z.array(z.record(z.string(), z.any())),
});

export type SalaryTypes = z.TypeOf<typeof Schema>;

const EditSalary = () => {
  const { id } = useParams();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<ISalary | null>(null);
  const navigate = useNavigate();

  const form = useForm<SalaryTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      employee: '',
      fromDate: '',
      toDate: '',
      monthDays: 0,
      workDays: 0,
      deductionAmount: 0,
      netAmount: 0,
      status: '',
      components: [],
      leaveDays: 0,
      grossSalary: 0,
    },
  });

  const submitHandler: SubmitHandler<SalaryTypes> = async (values) => {
    const salaryId = id as string;

    const payload = {
      ...values,
    };

    try {
      const response = await update<SalaryTypes, ISalary>('salaries', salaryId, payload);
      if (response) {
        navigate(Paths.SALARY);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
    }
  };

  const fetchSalary = async () => {
    try {
      setLoading(true);
      const response = await get<ISalary>('salaries', { id });
      if (response) setData(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const additions = data?.components
    ?.map((item, index) => ({ ...item, index }))
    .filter((item) => item.componentType === 'addition');

  const deductions = data?.components
    ?.map((item, index) => ({ ...item, index }))
    .filter((item) => item.componentType === 'subtraction');

  useEffect(() => {
    if (id) {
      fetchSalary();
    }
  }, [id]);

  const getFractionDigits = (value: number, tofixed: number = 2) => {
    return value ? parseFloat(value.toFixed(tofixed)) : 0;
  };

  const leaveDays = useWatch({ control: form.control, name: 'leaveDays' });
  const monthDays = useWatch({ control: form.control, name: 'monthDays' });
  const deductionAmount = useWatch({ control: form.control, name: 'deductionAmount' });

  useEffect(() => {
    let grossSalary = data?.grossSalary;

    const oneDaySalary = Number(grossSalary) / monthDays;
    const leaveDaysDeduction = leaveDays * oneDaySalary;

    let leaveDeduction = leaveDaysDeduction >= 0 ? leaveDaysDeduction : deductionAmount;

    const totalDeduction = (deductions ?? []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const deduction = leaveDeduction + totalDeduction;
    const net = Number(grossSalary) - deduction;

    form.setValue('netAmount', getFractionDigits(net, 2));
    form.setValue('deductionAmount', getFractionDigits(leaveDeduction, 2));
  }, [leaveDays]);

  useEffect(() => {
    let grossSalary = data?.grossSalary;

    const totalDeduction = (deductions ?? []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const deduction = deductionAmount + totalDeduction;
    const net = Number(grossSalary) - deduction;

    form.setValue('netAmount', getFractionDigits(net, 2));
  }, [deductionAmount]);

  useEffect(() => {
    if (data) {
      form.reset({
        employee: data.employee?.id || '',
        fromDate: data.fromDate,
        toDate: data.toDate,
        monthDays: data.monthDays,
        workDays: data.workDays,
        deductionAmount: data.deductionAmount,
        netAmount: data.netAmount,
        status: data.status,
        components: data.components || [],
        leaveDays: data.leaveDays,
        grossSalary: data.grossSalary,
      });
    }
  }, [data]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Edit Salary</HeaderPageTitle>
      </Header>
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div
          className={cn(
            'bg-white px-4 mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(submitHandler)}>
              {/* name */}

              <div className="flex gap-3 items-center px-4 pt-6">
                <Avatar className="border border-theme-border">
                  <AvatarImage className="object-cover object-top" src={data?.employee?.imgUrl} />
                  <AvatarFallback>
                    <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <Typography variant="body-small" className="font-semibold">
                    {data?.employee?.employeeId || 'N/A'}
                  </Typography>
                  <Typography variant="small">{data?.employee?.fullName || 'N/A'}</Typography>
                </div>
              </div>

              <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <DateField isMandatory={true} formClass="w-full" name="fromDate" control={form.control} label="From" />
                <DateField isMandatory={true} formClass="w-full" name="toDate" control={form.control} label="To" />

                <TextField
                  isMandatory={true}
                  name="monthDays"
                  control={form.control}
                  type="number"
                  label="Month Days"
                  placeholder="Month Days"
                  maxLength={2}
                />
                <TextField
                  isMandatory={true}
                  name="workDays"
                  control={form.control}
                  type="number"
                  label="Work Days"
                  placeholder="Work Days"
                  maxLength={2}
                />
                <TextField
                  isMandatory={true}
                  name="leaveDays"
                  control={form.control}
                  type="number"
                  label="Leave Days"
                  placeholder="Leave Days"
                />
                <TextField
                  isMandatory={true}
                  name="grossSalary"
                  control={form.control}
                  type="number"
                  label="Gross Salary"
                  placeholder="Gross Salary"
                  disabled
                />
              </div>
              <Typography variant="h5">Additions</Typography>
              <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {additions?.map((item) => (
                  <TextField
                    key={item.index}
                    isMandatory={true}
                    name={`components.${item.index}.amount`} 
                    control={form.control}
                    type="number"
                    label={item.componentName}
                    placeholder={`${item.componentName}`}
                    disabled
                  />
                ))}
              </div>
              <Typography variant="h5">Deduction</Typography>
              <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {deductions?.map((item) => (
                  <TextField
                    key={item.index}
                    isMandatory={true}
                    name={`components.${item.index}.amount`} 
                    control={form.control}
                    type="number"
                    disabled
                    label={item.componentName}
                    placeholder={`${item.componentName}`}
                  />
                ))}
              </div>
              <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <TextField
                  isMandatory={true}
                  name="deductionAmount"
                  control={form.control}
                  type="number"
                  label="Leave Deduction Amount"
                  placeholder="Deduction Amount"
                />

                <TextField
                  isMandatory={true}
                  name="netAmount"
                  control={form.control}
                  type="number"
                  label="Net Amount"
                  placeholder="Net Amount"
                  disabled
                />
                <SelectField
                  name="status"
                  control={form.control}
                  options={SALARY_STATUS}
                  label="Status"
                  placeholder="Status"
                />
              </div>
              <div className="py-4 flex justify-center ml-1 gap-3">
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
      )}
    </Fragment>
  );
};

export default EditSalary;
