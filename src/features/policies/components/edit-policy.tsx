import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById, update } from '@/http/generic-api';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEditPolicy } from '@/types/employee';
import { IPolicies } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import JoditEditor from 'jodit-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

const Schema = z.object({
  html: z.string(),
  name: z.string(),
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const EditPolicy = () => {
  const editor = useRef(null);
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [policyLoading, setPolicyLoading] = useState(false);
  const [content, setContent] = useState('');
  const navigate = useNavigate();
  const policyId = id!;
    const { hasPermission } = useUserPermissionsStore();

  const config = useMemo(
    () => ({
      placeholder: 'Create Resource template.....',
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
            p: 'Paragraph', // :white_check_mark: Correct
            h1: 'Heading Large', // :white_check_mark: Correct
            h2: 'Heading Medium', // :white_check_mark: Correct
            h3: 'Heading Normal', // :white_check_mark: Correct
            h4: 'Heading Small', // :white_check_mark: Correct
            small: 'Small Text', // :white_check_mark: Correct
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

  const fetchPolicy = async () => {
    try {
      if (!hasPermission('policies', 'get')) {
        return;
      }
      setLoading(true);
      const response = await getById<IPolicies>('policies', policyId);
      if (response) {
        setContent(response?.html || '');
        form.setValue('name', response.name);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {
    const payload = {
      ...values,
      html: content,
    };

    try {
      if (!hasPermission('policies', 'update')) {
        return;
      }
      setPolicyLoading(true);

      await update<IEditPolicy, IPolicies>('policies', policyId, payload);
      navigate(Paths.POLICIES);
    } catch (error) {
      toast.error('Unable to update policy:');
    } finally {
      setPolicyLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPolicy();
    }
  }, [id]);

  useEffect(() => {
    return () => {
      form.reset(), setContent('');
    };
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Edit Policy</HeaderPageTitle>
      </Header>

      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex justify-between items-center mb-4">
                <TextField
                  type="text"
                  name="name"
                  control={form.control}
                  label="Policy Name"
                  placeholder="policy name type..."
                />

                <LoadingButton
                  isLoading={policyLoading}
                  className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                >
                  Save
                </LoadingButton>
              </div>
            </form>
          </Form>

          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="bg-white box-shadow rounded-xl w-full">
              <JoditEditor
                ref={editor}
                value={content}
                config={config}
                tabIndex={1}
                // onBlur={(newContent) => setContent(newContent)} // preferred to use only this option to update the content for performance reasons
                onChange={(newContent) => {
                  setContent(newContent);
                }}
              />
            </div>
          </div>
        </>
      )}
    </Fragment>
  );
};

export default EditPolicy;
