import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { create } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPolicies } from '@/types/policies';
import { zodResolver } from '@hookform/resolvers/zod';
import JoditEditor from 'jodit-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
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
  const editor = useRef(null);
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const navigate = useNavigate();
  const { hasPermission } = useUserPermissionsStore();

  const config = useMemo(
    () => ({
      placeholder: 'Create Resource template.....',
      spellcheck: false,
      readonly: false,
      statusbar: false,
      toolbarAdaptive: false,
      buttons: [
        'undo',
        'redo',
        'bold',
        'italic',
        'underline',
        'ul',
        'ol',
        'paragraph',
        'link',
        'hr',
        'fullsize',
        'left',
        'right',
        'justify',
        'center',
      ],
      controls: {
        paragraph: {
          list: {
            p: 'Paragraph', 
            h1: 'Heading Large', 
            h2: 'Heading Medium', 
            h3: 'Heading Normal', 
            h4: 'Heading Small', 
            small: 'Small Text', 
          },
          command: 'formatBlock',
        },
      },
    }),
    [],
  );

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
      html: content,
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
      <Header>
        <HeaderPageTitle>Add Policy</HeaderPageTitle>
      </Header>

      <div className="">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex justify-between mb-3">
              <div className="mt-4 w-[30%]">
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
          </form>
        </Form>
      </div>

      <div className="flex gap-3 flex-col lg:flex-row">
        <div className="bg-white box-shadow rounded-xl w-full">
          <JoditEditor
            ref={editor}
            value={content}
            config={config}
            tabIndex={1}
            onChange={(newContent) => {
              setContent(newContent);
            }}
          />
        </div>
      </div>
    </Fragment>
  );
};

export default AddPolicy;
