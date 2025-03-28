import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import CheckboxField from '@/components/form/checkbox-field'; // Updated to use CheckboxField
import { Form } from '@/components/ui/form';
import { useDialogStore, useManageLeaveTypeStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import { ILeaveType } from '@/types/leave-management';
import { create, search, update } from '@/http/generic-api';
import toast from 'react-hot-toast';
import { INoticeRule } from '@/types/rules';

interface AddEditMaxRuleProps {
  dialogKey: string;
  fetchAgain: () => void;
}

interface IAddRules {
  name: string;
  leaveTypes: string[];
  maxLeaveCount: number;
  maxTimes: number;
  failureMessage: string;
  allowManagerApproval: boolean;
  includeWeekends: boolean;
  includeHolidays: boolean;
  status: string;
}

// Zod Schema
const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  leaveTypes: z.array(z.string()).nonempty('At least one leave type is required'),
  maxLeaveCount: z.number().min(1, 'Max Leave Count must be greater than 0'),
  maxTimes: z.string().min(1, 'Max Times is required'),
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

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: data?.name || '',
      leaveTypes: data?.leaveTypes || [],
      maxLeaveCount: data?.maxLeaveCount || 0,
      maxTimes: data?.maxTimes || '',
      includeWeekends: data?.includeWeekends || false,
      includeHolidays: data?.includeHolidays || false,
      failureMessage: data?.failureMessage || '',
      allowManagerApproval: data?.allowManagerApproval || false,
    },
  });

  const title = data ? 'Edit Max Rule' : 'Add Max Rule';

  const maxTimesOptions = [
    { label: 'Monthly', value: '1' },
    { label: 'Quarterly', value: '3' },
    { label: 'Yearly', value: '12' },
  ];

  const fetchLeaveTypes = async () => {
    try {
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error('Unable to get leave types');
    }
  };

  const onSubmit: SubmitHandler<MaxRuleDetailsInput> = async (values) => {
    const payload = { ...values, status: 'maxRule', maxTimes: Number(values.maxTimes) };

    try {
      setLoading(true);
      if (data) {
        // Update existing notice rule
        const response = await update<any, any>('leaveRules', data.id, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          toast.success('Notice Rule updated successfully');
          form.reset();
        }
      } else {
        // Create a new notice rule
        const response = await create<IAddRules, INoticeRule>('leaveRules', payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
        }
      }
    } catch (error) {
      toast.error('Unable to save notice rule');
    } finally {
      setLoading(false);
    }
  };

  const leaveTypes = entities.map((leaveType) => ({ label: leaveType.name, value: leaveType.id }));

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title={title} className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className="w-full mt-4 space-y-1">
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
                NOTE: Leaves of each type selected will be clubbed together to determine the count of leaves and then
                the rule will be applied.
              </p>

              {/* Max Leave Count */}
              <TextField
                isMandatory={true}
                name="maxLeaveCount"
                control={form.control}
                type="number"
                label="Max Leave Count"
                placeholder="Enter max leave count"
              />

              {/* Max Times */}
              <SelectField
                isMandatory={true}
                name="maxTimes"
                options={maxTimesOptions}
                control={form.control}
                label="Max Times (Select number & Month, Quarter, Year)"
                placeholder="Select max times"
              />

              {/* Include Weekends & Include Holidays */}
              <div className="flex gap-4">
                <CheckboxField
                  name="includeWeekends"
                  control={form.control}
                  label="Include Weekends for Leave Count?"
                />
                <CheckboxField
                  name="includeHolidays"
                  control={form.control}
                  label="Include Holidays for Leave Count?"
                />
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
          </div>

          {/* Save Button */}
          <div className="flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton
              isLoading={loading}
              className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-500"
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
