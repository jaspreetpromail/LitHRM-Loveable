import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import EditorField from '@/components/form/editor-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById, update } from '@/http/generic-api';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEditPolicy, IPolicies } from '@/types/policies';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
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
  // const [content, setContent] = useState('');
  const navigate = useNavigate();
  const policyId = id!;
  const { hasPermission } = useUserPermissionsStore();

  // const config = useMemo(
  //   () => ({
  //     placeholder: 'Create Resource template.....',
  //     readonly: false,
  //     statusbar: false,
  //     toolbarAdaptive: false,
  //     buttons: [
  //       'undo',
  //       'redo',
  //       'bold',
  //       'italic',
  //       'underline',
  //       'ul',
  //       'ol',
  //       'paragraph',

  //       'link',
  //       'hr',
  //       'fullsize',
  //       'left',
  //       'right',
  //       'justify',
  //       'center',
  //     ],
  //     controls: {
  //       paragraph: {
  //         list: {
  //           p: 'Paragraph', 
  //           h1: 'Heading Large', 
  //           h2: 'Heading Medium', 
  //           h3: 'Heading Normal', 
  //           h4: 'Heading Small', 
  //           small: 'Small Text', 
  //         },
  //         command: 'formatBlock',
  //       },
  //     },
  //   }),
  //   [],
  // );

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
        // setContent(response?.html || '');
        form.setValue('name', response.name);
        form.setValue('html', response.html);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {
    const payload = {
      ...values,
    };

    try {
      if (!hasPermission('policies', 'update')) {
        return;
      }
      setPolicyLoading(true);
      await update<IEditPolicy, IPolicies>('policies', policyId, payload);
      navigate(Paths.POLICIES);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
      form.reset()
      // setContent('');
    };
  }, []);

  return (
    <Fragment>
      <div className="flex items-center justify-center">
        <Button variant="ghost" className="text-black hover:text-[var(--primary-color)]" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft />
        </Button>
        <Header>
          <HeaderPageTitle>Edit Policy</HeaderPageTitle>
        </Header>
      </div>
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
              <div className="flex gap-3 flex-col lg:flex-row">
                <div className="bg-white box-shadow rounded-xl w-full">
                  <EditorField control={form.control} name="html" isRequired={true} className='h-full min-h-[500px]' />
                </div>
              </div>
            </form>
          </Form>

          {/* <div className="flex gap-3 flex-col lg:flex-row">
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
          </div> */}
        </>
      )}
    </Fragment>
  );
};

export default EditPolicy;
