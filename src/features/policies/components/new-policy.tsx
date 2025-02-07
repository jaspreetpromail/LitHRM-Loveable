import FormTextArea from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { POLICY_TYPE } from '@/constants/select-options';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';

interface NewPolicyProps {
  dialogKey: string;
}

const schema = z.object({
  text: z.string(),
  policyCategoryId: z.string(),
  link: z.string(),
});

export type NewPolicyInput = z.infer<typeof schema>;

const NewPolicy: React.FC<NewPolicyProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const form = useForm<NewPolicyInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: '',
      policyCategoryId: '',
      link: '',
    },
  });

  const onSubmit: SubmitHandler<NewPolicyInput> = async (values) => {
      const payload = {
        text: values.name,
        policyCategoryId: values.policyCategoryId,
        link: values.link,
      };
  
      await create<IAddDepartment, IDepartment>('departments', payload);
      onDialogChange('addDepartment', false);
      fetchAgain(); 
    };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <h2 className="text-base font-semibold mb-5">Add Policy</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <h2 className="text-sm mb-1 font-semibold">New Policy</h2>
              <h4 className="text-xs text-[#52575D] mb-8">Add new policy details below</h4>
              <div className="mb-6">
                <SelectField
                  name="policyType"
                  control={form.control}
                  options={POLICY_TYPE}
                  placeholder="Select policy type..."
                />
              </div>
              <div className="mb-6">
                <FormTextArea
                  rows={3}
                  name="policyDetails"
                  control={form.control}
                  placeholder="Enter policy details..."
                />
              </div>
              <div className="mb-20">
                <TextField name="link" control={form.control} placeholder="Enter policy link..." />
              </div>
              <div className="flex justify-center">
                <Button type="submit" className="w-28">
                  Add Policy
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default NewPolicy;
