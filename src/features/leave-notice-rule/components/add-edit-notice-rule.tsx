import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import CheckboxField from '@/components/form/checkbox-field';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { LEAVE_COUNT_OPTIONS } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useManageLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IAddRules, IEditRules } from '@/types/employee';
import { ILeaveType } from '@/types/leave-management';
import { INoticeRule } from '@/types/rules';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditNoticeRuleProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  leaveTypes: z.array(z.string().min(1, 'leave type is required')),
  maxLeaveCount: z.string().default('-1'),
  minLeaveCount: z.string().default('-1'),
  minNoticeDays: z.number().gte(0, 'Min notice days is required'),
  failureMessage: z.string().min(1, 'Failure Message is required'),
  allowManagerApproval: z.boolean().default(false),
});

export type NoticeRuleDetailsInput = z.TypeOf<typeof Schema>;

const AddEditNoticeRule: React.FC<AddEditNoticeRuleProps> = ({ dialogKey, fetchAgain }) => {
  const user = useAuthStore((s) => s.user);
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const title = data ? 'Edit Notice Rule' : 'Add Notice Rule';
  const { entities, setEntities } = useManageLeaveTypeStore();
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      leaveTypes: [],
      maxLeaveCount: '',
      minLeaveCount: '-1',
      minNoticeDays: 0,
      failureMessage: '',
      allowManagerApproval: false,
      ruleType: 'noticeRules',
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

  const submit: SubmitHandler<NoticeRuleDetailsInput> = async (values) => {
    try {
      const payload = {
        ...values,
        ruleType: 'noticeRule',
        minLeaveCount: Number(values.minLeaveCount),
        maxLeaveCount: Number(values.maxLeaveCount),
        organization: user?.organization?.id as string,
      };
      if (!hasPermission('leaveRules', 'update')) {
        return;
      }
      setLoading(true);
      if (data) {
        const response = await update<IEditRules, INoticeRule>('leaveRules', data.id, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
          toast.success('Notice Rule updated successfully');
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

  const leaveTypes = entities?.map((leaveType) => ({ label: leaveType.name, value: leaveType.id }));

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  const fillForm = (data: any) => {
    form.reset({
      name: data.name || '',
      maxLeaveCount: data.maxLeaveCount ? String(data.maxLeaveCount) : '',
      minLeaveCount: data.minLeaveCount ? String(data.minLeaveCount) : '',
      minNoticeDays: data.minNoticeDays || 0,
      failureMessage: data.failureMessage || '',
      allowManagerApproval: data.allowManagerApproval ?? false,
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
        <form onSubmit={form.handleSubmit(submit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className=" w-full mt-4 space-y-1">
              <TextField
                name="name"
                isMandatory={true}
                control={form.control}
                type="text"
                label="Name"
                placeholder="Name"
              />
              <MultiSelectTags
                label="Leave Type"
                name="leaveTypes"
                isMandatory
                control={form.control}
                items={leaveTypes}
                placeholder="Leave Type"
              />
              <p className="text-xs text-gray-500">
                NOTE: Leaves of each type selected will be clubbed together to determine the count of leaves and then
                the rule will be applied.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <TextField
                isMandatory={true}
                name="minNoticeDays"
                control={form.control}
                type="number"
                label="Min Notice(days)"
                placeholder="Min Notice"
                maxLength={2}
              />
              <TextField
                isMandatory={true}
                name="failureMessage"
                control={form.control}
                type="text"
                label="Failure Message"
                placeholder="Message"
                className="mb-4"
              />

              <CheckboxField
                name="allowManagerApproval"
                control={form.control}
                label="Allow manager approval for rule-breaking?"
                isMandatory={true}
                className="mt-2"
              />
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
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

export default AddEditNoticeRule;
