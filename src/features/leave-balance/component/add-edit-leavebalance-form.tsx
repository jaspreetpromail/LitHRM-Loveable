import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import DateField from '@/components/form/date-field';
import MultiSelect from '@/components/form/multi-select';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useEmployeeStore, useLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { ILeaveType, IRLeaveBalanceFrom, LeaveBalance } from '@/types/leave-management';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddLeaveTypesProps {
  dialogKey: string;
  refetch?: () => void;
  disableEmployeeFetch?: boolean;
}
const Schema = z.object({
  validFrom: z.union([z.string().min(1, 'Valid From is required'), z.date()]),
  validTo: z.union([z.string().min(1, 'Valid To is required'), z.date()]),
  leaveTypeId: z.string().min(1, 'Leave Type is required'),
  total: z.number().min(1, 'Total Leave is required'),
  remaining: z.number().min(0, 'Remaining Leave is required'),
  employeeIds: z.array(z.string()).optional(),
  employeeId: z.string().optional(),
  organization: z.string().optional(),
  isCarryForward: z.boolean().optional(),
  carryForwardCount: z.number().optional(),
});
export type ValidSchemaFrom = z.TypeOf<typeof Schema>;


const AddEditLeaveBalanceForm: React.FC<AddLeaveTypesProps> = ({ dialogKey, refetch, disableEmployeeFetch }) => {
  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      validFrom: '',
      validTo: '',
      leaveTypeId: '',
      total: 0,
      remaining: 0,
      employeeIds: [],
      employeeId: '',
      organization: '',
      isCarryForward: false,
      carryForwardCount: 0,
    },
  });
  const user = useAuthStore((store) => store.user);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { entities, setEntities } = useEmployeeStore();
  const { entities: leaveType, setEntities: setLeaveType } = useLeaveTypeStore();
  const { hasPermission } = useUserPermissionsStore();

  const leaveTypeOpt = [...(leaveType.map((item) => ({ label: item.name, value: item?.id })) || [])];
  const empOptions = entities.map((empl: IEmployee) => {
    return {
      label: empl.fullName,
      value: empl.id,
    };
  });

  const onSubmit: SubmitHandler<ValidSchemaFrom> = async (value) => {
    const basePayload = {
      validFrom: value.validFrom,
      validTo: value.validTo,
      leaveTypeId: value?.leaveTypeId,
      total: value?.total,
      remaining: value?.remaining,
      organization: user?.organization?.id as string,
      isCarryForward: value.isCarryForward,
      carryForwardCount: value.carryForwardCount,
    };

    try {
      setLoading(true);
      if (isEditTrue) {
        await update<LeaveBalance, IRLeaveBalanceFrom>('leaveBalances', data?.id, {
          ...basePayload,
        } as any);
        onDialogChange(dialogKey, false);
      } else {
        if (!value.employeeIds || value.employeeIds.length === 0) {
          toast.error('Employee is required');
          setLoading(false);
          return;
        }
        await Promise.all(
          (value.employeeIds || []).map((id) =>
            create<LeaveBalance, IRLeaveBalanceFrom>('leaveBalances', {
              ...basePayload,
              employeeIds: [id],
            }),
          ),
        );
      }
      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const response = await search<IEmployee>('profiles', { serverPaging: false, query: { status: 'active' } });
      setLoading(false);
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const fetchLeaveType = async () => {
    try {
      if (!hasPermission('leaveTypes', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      setLoading(false);
      if (response) {
        setLeaveType(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    fetchLeaveType();
    if (!disableEmployeeFetch) {
      fetchEmployee();
    }
  }, []);

  useEffect(() => {
    if (isEditTrue) {
      const { total, remaining, employee, leaveType, validFrom, validTo } = data;
      form.reset({
        validFrom: validFrom ?? '',
        validTo: validTo ?? '',
        leaveTypeId: leaveType?.id ?? '',
        total: total ?? 0,
        remaining: remaining ?? 0,
        employeeId: employee?.id ?? '',
        employeeIds: employee?.id ? [employee.id] : [],
      });
    }
    return () => {
      form.reset({
        validFrom: '',
        validTo: '',
        leaveTypeId: '',
        total: 0,
        remaining: 0,
        employeeIds: [],
        isCarryForward: false,
        carryForwardCount: 0,
      });
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Leave Balance' : 'Add Leave Balance'}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className={`grid grid-cols-1 ${isEditTrue ? 'md:grid-cols-2' : ''} gap-1 md:gap-4`}>
            {/* total */}
            <div>
              <TextField
                isMandatory={true}
                formClass="w-full"
                type="number"
                name="total"
                control={form.control}
                label="Total Leave"
                placeholder="eg.15"
              />
            </div>
            {/* remaning */}
            {isEditTrue && (
              <div>
                <TextField
                  formClass="w-full"
                  type="number"
                  name="remaining"
                  control={form.control}
                  label="Remaining Leave"
                  placeholder="eg.5"
                />
              </div>
            )}
          </div>

          {/* employeID */}
          {!disableEmployeeFetch && (
            <div>
              <MultiSelect
                disabled={isEditTrue}
                name="employeeIds"
                control={form.control}
                items={empOptions}
                label="Select Employee"
                placeholder="eg.Jhone"
              />
            </div>
          )}

          {/* leave type */}
          <div>
            <SelectField
              isMandatory={true}
              name="leaveTypeId"
              control={form.control}
              options={leaveTypeOpt}
              label="Select Leave Type"
              placeholder="eg.Casual"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            {/* valid from  */}
            <div>
              <DateField
                isMandatory={true}
                formClass="w-full"
                name="validFrom"
                control={form.control}
                label="Valid From"
              />
            </div>

            {/* valid to  */}
            <div>
              <DateField isMandatory={true} formClass="w-full" name="validTo" control={form.control} label="Valid To" />
            </div>
          </div>


          {!isEditTrue && (
            <>
              <div className="flex items-center gap-2 mt-2">
                <Typography variant="table" className="text-black font-medium">
                  Carry Forward
                </Typography>

                <Switch
                  checked={form.watch('isCarryForward')}
                  onCheckedChange={(checked) => {
                    form.setValue('isCarryForward', checked);
                  }}
                  className="h-5 w-10 rounded-full"
                />
              </div>

              {form.watch('isCarryForward') && (
                <TextField
                  isMandatory={true}
                  formClass="w-full mt-2"
                  name="carryForwardCount"
                  type="number"
                  control={form.control}
                  label="Carry Forward Count"
                  placeholder="eg. 5"
                />
              )}
            </>
          )}

          <div className="flex items-center justify-center mt-8">
            <LoadingButton
              isLoading={isLoading}
              className="bg-primary py-3 px-12 text-white font-bold rounded hover:bg-primary"
            >
              {isEditTrue ? 'Update' : 'Submit'}
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditLeaveBalanceForm;
