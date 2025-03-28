import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { search, update } from '@/http/generic-api';
import { useDialogStore, useManageLeaveTypeStore } from '@/stores';
import { ILeaveType } from '@/types/leave-management';
import { zodResolver } from '@hookform/resolvers/zod';
import { create } from 'lodash';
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
  leaveType: z.string().min(1, 'Leave Type is required'),
  maxLeaveCount: z.string().min(1, 'Max Leave Count is required'),
  minNotice: z.string().min(1, 'Min Notice is required'),
  failureMessage: z.string().min(1, 'Failure Message is required'),
  approvalAllowed: z.boolean().optional(),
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
      leaveType: '',
      maxLeaveCount: '',
      minNotice: '',
      failureMessage: '',
      approvalAllowed: false,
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
      console.log('error', error);
    }
  };

  const submit: SubmitHandler<NoticeRuleDetailsInput> = async (values) => {
    try {
      setLoading(true);
      if (data) {
        // Update existing notice rule
        await update<any, any>('leaveRules', data.id, values);
        toast.success('Notice Rule updated successfully');
      } else {
        // Create a new notice rule
        await create<any, any>('leaveRules', values);
        toast.success('Notice Rule added successfully');
      }
      onDialogChange(dialogKey, false);
      fetchAgain();
    } catch (error) {
      toast.error('Unable to save notice rule');
    } finally {
      setLoading(false);
    }
  };

  const leaveTypes = entities.map((leaveType) => ({ label: leaveType.name, value: leaveType.id }));

  const handleSameAsCurrent = (e: any) => {
    form.setValue('approvalAllowed', e.target.checked);
    console.log(e.target.checked);
  };

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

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
              <SelectField
                isMandatory={true}
                name="leaveType"
                options={leaveTypes}
                control={form.control}
                label="Leave Type"
                placeholder="Select leave Type"
              />
              <div className="flex gap-4">
                <TextField
                  isMandatory={true}
                  name="maxLeaveCount"
                  control={form.control}
                  type="text"
                  label="Max Leave Count"
                  placeholder="Max Leave Count"
                />
                <TextField
                  isMandatory={true}
                  name="minNotice"
                  control={form.control}
                  type="text"
                  label="Min Notice"
                  placeholder="Min Notice"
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

              <div className="">
                <span className="text-xs font-medium"> Approval Allowed</span>
                <div className="flex items-center gap-2 mt-2">
                  <Checkbox id="sameAsCurrent" />
                  <label htmlFor="sameAsCurrent" className="text-xs text-gray-950">
                    rule break
                  </label>
                </div>
              </div>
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
