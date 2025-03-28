import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEditMaxRuleProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
});

export type MaxRuleDetailsInput = z.TypeOf<typeof Schema>;

const AddEditMaxRule: React.FC<AddEditMaxRuleProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { action, setAction } = useActionStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
        name: data?.name || '',
    },
  });

const title = data ? 'Edit Max Rule' : 'Add Max Rule';

  const onSubmit: SubmitHandler<MaxRuleDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
    };

    // try {
    //   setLoading(true);
    //   await create<IAddDepartment, IDepartment>('departments', payload);
    //   onDialogChange('addDepartment', false);
    //   fetchAgain();
    // } catch (error) {
    //   toast.error('Unable to add department');
    // } finally {
    //   setLoading(false);
    // }
  };

  //    useEffect(()=>{
  //       return ()=> form.reset()
  //     },[dialogs[dialogKey]])

  const leaveTypes = [
    { label: 'Full Day', value: 'fullday' },
    { label: 'HalfDay', value: 'halfday' },
    { label: 'Short Leave', value: 'short' },
  ];

  const handleSameAsCurrent = () => {};

  return (
    <CustomDialog 
    title={title} 
    className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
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
                name="name"
                options={leaveTypes}
                control={form.control}
                label="Leave Type"
                placeholder="Select leave Type"
              />
              <div className="flex gap-4">
                <TextField
                  isMandatory={true}
                  name="name"
                  control={form.control}
                  type="text"
                  label="Max Leave Count"
                  placeholder="Max Leave Count"
                />
                <TextField
                  isMandatory={true}
                  name="name"
                  control={form.control}
                  type="text"
                  label="Max Times"
                  placeholder="Min Times"
                />
              </div>
              <div className="flex gap-4">
                <TextField
                  isMandatory={true}
                  name="name"
                  control={form.control}
                  type="text"
                  label="Weekends Included"
                  placeholder="Weekends Included"
                  className="mb-4"
                />
                <TextField
                  isMandatory={true}
                  name="name"
                  control={form.control}
                  type="text"
                  label="Holidays Included"
                  placeholder="Holidays Included"
                  className="mb-4"
                />
              </div>

              <TextField
                isMandatory={true}
                name="name"
                control={form.control}
                type="text"
                label="Failure Message"
                placeholder="Failure Message"
                className="mb-4"
              />

              {/* <div className="flex flex-col gap-2">
                <Typography variant="small" className="mt-1">
                  Approval Allowed
                </Typography>

                <Checkbox onCheckedChange={form.setValue('rule break')} id="isAllowedOnPastDate" />
              </div> */}

              <div className="">
                <span className="text-xs font-medium">Manager Approval</span>
                <div className="flex items-center gap-2 mt-2">
                  <Checkbox onCheckedChange={handleSameAsCurrent} id="sameAsCurrent" />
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

export default AddEditMaxRule;
