import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import CheckboxField from '@/components/form/checkbox-field';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { TIME_PERIOD } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useManageLeaveTypeStore } from '@/stores';
import { IAddRules, IEditRules } from '@/types/employee';
import { ILeaveType } from '@/types/leave-management';
import { INoticeRule } from '@/types/rules';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

import { LEAVE_COUNT_OPTIONS } from '@/constants/select-options';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface AddEditMaxRuleProps {
  dialogKey: string;
  fetchAgain: () => void;
}

// Zod Schema
const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  leaveTypes: z.array(z.string().min(1, 'leave type is required')),
  maxLeaveCount: z.string().default('-1'),
  minLeaveCount: z.string().default('-1'),
  maxTimes: z.string().min(1, 'Max Times is required'),
  timePeriod: z.string().min(1, 'time period is required'),
  includeWeekends: z.boolean().default(false),
  includeHolidays: z.boolean().default(false),
  failureMessage: z.string().min(1, 'Failure Message is required'),
  allowManagerApproval: z.boolean().default(false),
});

export type MaxRuleDetailsInput = z.TypeOf<typeof Schema>;

const AddEditMaxRule: React.FC<AddEditMaxRuleProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { entities, setEntities } = useManageLeaveTypeStore();
  const user = useAuthStore((s) => s.user);
  const title = data ? 'Edit Max Rule' : 'Add Max Rule';
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      leaveTypes: [],
      maxLeaveCount: '-1',
      minLeaveCount: '-1',
      maxTimes: '',
      timePeriod: '',
      includeWeekends: false,
      includeHolidays: false,
      failureMessage: '',
      allowManagerApproval: false,
    },
  });

  const fetchLeaveTypes = async () => {
    try {
       if (!hasPermission('leaveTypes', 'search')) {
        return;
      }
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const onSubmit: SubmitHandler<MaxRuleDetailsInput> = async (values) => {
    const payload: IEditRules = {
      ...values,
      ruleType: 'maxRule',
      maxTimes: Number(values.maxTimes),
      minLeaveCount: Number(values.minLeaveCount),
      maxLeaveCount: Number(values.maxLeaveCount),
      organization: user?.organization?.id as string,
    };

    try {
       if (!hasPermission('leaveRules', 'update')) {
        return;
      }
      setLoading(true);
      if (data) {
        const response = await update<IEditRules, INoticeRule>('leaveRules', data.id, payload);
        if (response) {
          onDialogChange(dialogKey, false); 
          fetchAgain();
          toast.success('Notice Rule updated successfully');
          form.reset();
        }
      } else {
        if (!hasPermission('leaveRules', 'create')) {
        return;
      }
        const response = await create<IAddRules, INoticeRule>('leaveRules', payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const leaveTypes = entities.map((leaveType) => ({ label: leaveType.name, value: leaveType.id }));

  const maxTimesOptions = Array.from({ length: 12 }, (_, i) => ({
    label: `${i + 1}`,
    value: `${i + 1}`,
  }));

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  const fillForm = (data: any) => {
    form.reset({
      name: data?.name || '',
      maxLeaveCount: data.maxLeaveCount ? String(data.maxLeaveCount) : '-1',
      minLeaveCount: data.minLeaveCount ? String(data.minLeaveCount) : '-1',
      maxTimes: data.maxTimes ? String(data?.maxTimes) : '',
      timePeriod: data?.timePeriod ? String(data.timePeriod) : '',
      includeWeekends: data?.includeWeekends ?? false,
      includeHolidays: data?.includeHolidays ?? false,
      failureMessage: data?.failureMessage || '',
      allowManagerApproval: data?.allowManagerApproval ?? false,
      leaveTypes: data?.leaveTypes?.map((item: any) => item.id) || [],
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
      title={title}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="w-full mt-1 space-y-1">
            {/* Name */}
            <TextField
              name="name"
              isMandatory={true}
              control={form.control}
              type="text"
              label="Name"
              placeholder="Enter name"
            />

            {/* Leave Types */}

            <MultiSelectTags
              isMandatory={true}
              name="leaveTypes"
              items={leaveTypes}
              control={form.control}
              label="Leave Types (can select multiple)"
              placeholder="Select leave types"
            />
            <p className="text-xs text-gray-500">
              NOTE: Leaves of each type selected will be clubbed together to determine the count of leaves and then the
              rule will be applied.
            </p>

            {/* Max Leave Count */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <SelectField
                name="minLeaveCount"
                control={form.control}
                options={LEAVE_COUNT_OPTIONS}
                label="Min Leave Count"
                placeholder="Select min Leave Count"
              />
              <SelectField
                name="maxLeaveCount"
                control={form.control}
                options={LEAVE_COUNT_OPTIONS}
                label="Max Leave Count"
                placeholder="Select max Leave Count"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="maxTimes"
                  control={form.control}
                  options={maxTimesOptions}
                  label="Max Times"
                  placeholder="Select max times"
                />
              </div>

              {/* Max Times */}
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="timePeriod"
                  options={TIME_PERIOD}
                  control={form.control}
                  label="Time Period"
                  placeholder="Select Time Period"
                />
              </div>
            </div>

            {/* Include Weekends & Include Holidays */}
            <div className="flex gap-4">
              <CheckboxField name="includeWeekends" control={form.control} label="Include Weekends for Leave Count?" />
              <CheckboxField name="includeHolidays" control={form.control} label="Include Holidays for Leave Count?" />
            </div>

            {/* Failure Message */}
            <TextField
              isMandatory={true}
              name="failureMessage"
              control={form.control}
              type="text"
              label="Failure Message"
              placeholder="Enter failure message"
              className="mb-4"
            />

            {/* Allow Manager Approval */}
            <CheckboxField
              name="allowManagerApproval"
              control={form.control}
              label="Allow manager approval for rule-breaking?"
            />
          </div>

          {/* Save Button */}
          <div className="flex justify-center ml-1 gap-3 mt-2">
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

export default AddEditMaxRule;
