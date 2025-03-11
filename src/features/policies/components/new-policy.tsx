import LoadingButton from '@/components/common/loading-button';
import FormTextArea from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface NewPolicyProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const schema = z.object({
  text: z.string(),
  policyCategoryId: z.string(),
  link: z.string(),
});

export type NewPolicyInput = z.infer<typeof schema>;

const NewPolicy: React.FC<NewPolicyProps> = ({ dialogKey, fetchAgain }) => {
  const { entities: policiesCategory, setEntities, filters } = usePoliciesCategoryStore();
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);

  const form = useForm<NewPolicyInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: '',
      policyCategoryId: '',
      link: '',
    },
  });

  const categoryOptions = policiesCategory.map((item) => ({
    value: item?.id,
    label: item?.name,
  }));

  const fetchPolicyCategory = async () => {
    try {
      setLoading(true);
      const response = await search<IPolicies>('policyCategories', {
        serverPaging: false,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };
  const onSubmit: SubmitHandler<NewPolicyInput> = async (values) => {
    await create<IPolicies, IPolicies>('policies', values);
    onDialogChange('addPolicy', false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  useEffect(() => {
    fetchPolicyCategory();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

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
                  name="policyCategoryId"
                  control={form.control}
                  options={categoryOptions}
                  placeholder="Select policy type..."
                />
              </div>
              <div className="mb-6">
                <FormTextArea rows={3} name="text" control={form.control} placeholder="Enter policy details..." />
              </div>
              <div className="mb-20">
                <TextField name="link" control={form.control} placeholder="Enter policy link..." />
              </div>
              <div className=" flex justify-center ml-1 gap-3 mt-4">
                <LoadingButton
                  isLoading={loading}
                  className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
                >
                  Save
                </LoadingButton>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default NewPolicy;
