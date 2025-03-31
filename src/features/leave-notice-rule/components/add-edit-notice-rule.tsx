import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import CheckboxField from '@/components/form/checkbox-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, useManageLeaveTypeStore } from '@/stores';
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
  maxLeaveCount: z.number().gte(1, 'Max Leave Count is required'),
  minNoticeDays: z.number().gte(1, 'Min Notice is required'),
  failureMessage: z.string().min(1, 'Failure Message is required'),
  allowManagerApproval: z.boolean().default(false),
});

export type NoticeRuleDetailsInput = z.TypeOf<typeof Schema>;

const AddEditNoticeRule: React.FC<AddEditNoticeRuleProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const title = data ? 'Edit Notice Rule' : 'Add Notice Rule';
  const { entities, setEntities } = useManageLeaveTypeStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      leaveTypes: [],
      maxLeaveCount: 0,
      minNoticeDays: 0,
      failureMessage: '',
      allowManagerApproval: false,
      status: 'noticeRules',
    },
  });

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

  const submit: SubmitHandler<NoticeRuleDetailsInput> = async (values) => {
    try {
      const payload = {
        ...values,
        status: 'noticeRule',
      };

      setLoading(true);
      if (data) {
        // Update existing notice rule
        const response = await update<IEditRules, INoticeRule>('leaveRules', data.id, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
          toast.success('Notice Rule updated successfully');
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

  const leaveTypes = entities?.map((leaveType) => ({ label: leaveType.name, value: leaveType.id }));

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  const fillForm = (data: any) => {
    form.reset({
      name: data.name || '',
      maxLeaveCount: data.maxLeaveCount || 0,
      minNoticeDays: data.minNoticeDays || 0,
      failureMessage: data.failureMessage || '',
      allowManagerApproval: data.allowManagerApproval ?? false,
      leaveTypes: data?.leaveTypes?.map((item: any) => item.id) || [],
    });
  };

  useEffect(() => {
    if (data) {
      console.log(data);
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      console.log('e');
      fillForm([]);
    };
  }, []);

  return (
    <CustomDialog title={title} className="max-w-[500px]" dialogKey={dialogKey}>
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
              
              <div className="flex gap-4">
                <TextField
                  isMandatory={true}
                  name="maxLeaveCount"
                  control={form.control}
                  type="number"
                  label="Max Leave Count"
                  placeholder="Max Leave Count"
                  maxLength={2}
                />
                <TextField
                  isMandatory={true}
                  name="minNoticeDays"
                  control={form.control}
                  type="number"
                  label="Min Notice(days)"
                  placeholder="Min Notice"
                  maxLength={2}
                />
              </div>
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
              className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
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
