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
import { get } from '@/http/generic-api';
import { useSidebarStore } from '@/stores';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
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
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const EditSalary = () => {
  const { id } = useParams();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<ISalary | null>(null);
  const isEditTrue = Boolean(id);
  const navigate = useNavigate();

  const form = useForm<LeaveTypes>({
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
    },
  });

  const submitHandler = async (values: LeaveTypes) => {
    try {
      setLoading(true);
      console.log('Form submitted:', values);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalary = async () => {
    try {
      setLoading(true);
      const response = await get<ISalary>('salaries', { id });
      if (response) setData(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSalary();
    }
  }, [id]);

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
            'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          {/* <div>
            <div className="flex gap-4 items-center pl-10 my-8">
              <div className="flex flex-col">
                <Typography variant="body" className="font-bold">
                  {data?.employee?.employeeId}
                </Typography>
                <Typography variant="body">{data?.employee?.fullName || 'N/A'}</Typography>
              </div>
            </div>
            <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-7 gap-y-8 gap-x-4 px-10">
              <div>
               
                <MonthPickerField name="month" full label="Month" control={form.control} />
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  From Date
                </Typography>
                <Typography variant="small">
                  {data?.fromDate ? dateUtil(data?.fromDate).format('dd-MMM-yyyy') : 'N/a'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  To Date
                </Typography>
                <Typography variant="small">
                  {data?.toDate ? dateUtil(data?.toDate).format('dd-MMM-yyyy') : 'N/a'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Basic Pay
                </Typography>
                <Typography variant="small"> {data?.netAmount}</Typography>
              </div>

              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Deduction Amount
                </Typography>
                <Typography variant="small"> {data?.deductionAmount || 'N/A'}</Typography>
              </div>
            
            
            </div>
          </div> */}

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

              <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-4 px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
                  <DateField
                    isMandatory={true}
                    formClass="w-full"
                    name="fromDate"
                    control={form.control}
                    label="From"
                  />
                  <DateField isMandatory={true} formClass="w-full" name="toDate" control={form.control} label="To" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
                  <TextField
                    isMandatory={true}
                    name="deductionAmount"
                    control={form.control}
                    type="number"
                    label="Deduction Amount"
                    placeholder="Deduction Amount"
                    maxLength={10}
                  />
                  <TextField
                    isMandatory={true}
                    name="netAmount"
                    control={form.control}
                    type="number"
                    label="Net Amount"
                    placeholder="Net Amount"
                    maxLength={10}
                  />
                </div>

                <SelectField
                  name="status"
                  control={form.control}
                  options={SALARY_STATUS}
                  label="Status"
                  placeholder="Status"
                />
              </div>

              <div className="py-4 flex justify-center ml-1 gap-3">
                <Button
                  onClick={() => navigate(`${Paths.SALARY}`)}
                  // isLoading={loading}
                  className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
                >
                  Save
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}
    </Fragment>
  );
};

export default EditSalary;
