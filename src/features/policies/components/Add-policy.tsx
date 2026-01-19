import LoadingButton from '@/components/common/loading-button';
import EditorField from '@/components/form/editor-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { create } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPolicies } from '@/types/policies';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

const Schema = z.object({
  html: z.string(),
  name: z.string(),
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const AddPolicy = () => {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<PolicyDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      html: '',
      name: '',
    },
  });

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {
    const payload = {
      ...values,
      organization: user?.organization?.id as string,
    };

    try {
      if (!hasPermission('policies', 'create')) {
        return;
      }
      setLoading(true);

      await create<IPolicies, IPolicies>('policies', payload);
      navigate(Paths.POLICIES);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => form.reset();
  }, []);

  return (
    <Fragment>
      <div className="flex items-center justify-center">
        <Button variant="ghost" className="text-black hover:text-[var(--primary-color)]" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft/>
        </Button>
      <Header>
        <HeaderPageTitle>Add Policy</HeaderPageTitle>
      </Header>
      </div>

      <div className="">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex justify-between mb-3">
              <div className="mt-2 w-[30%]">
                <TextField
                  type="text"
                  name="name"
                  control={form.control}
                  label="Policy Name"
                  placeholder="Select policy type..."
                />
              </div>
              <div className="ml-1 gap-3 mt-4 flex items-end">
                <LoadingButton
                  isLoading={loading}
                  className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                >
                  Save
                </LoadingButton>
              </div>
            </div>
            <div className="flex gap-3 flex-col lg:flex-row">
              <div className="bg-white box-shadow rounded-xl w-full">
                <EditorField control={form.control} name="html" isRequired={true} className=' h-full min-h-[500px]' />
              </div>
            </div>
          </form>
        </Form>
      </div>


    </Fragment>
  );
};

export default AddPolicy;
