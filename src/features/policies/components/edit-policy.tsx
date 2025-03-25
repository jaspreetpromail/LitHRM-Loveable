import Loader from '@/components/common/loaders/loader';
import Spinner from '@/components/common/loaders/spinner';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById, update } from '@/http/generic-api';
import { IEditPolicy } from '@/types/employee';
import { IPolicies } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import DOMPurify from 'dompurify';
import JoditEditor from 'jodit-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

interface IrPolicies {
  text: string;
  policyCategory: string;
}

const Schema = z.object({
  text: z.string(),
  policyCategory: z.string(),
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const EditPolicy = () => {
  const editor = useRef(null);
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [policyLoading, setPolicyLoading] = useState(false)
  const [content, setContent] = useState('');
  const navigate = useNavigate();
  const policyId = id!;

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
      text: '',
      policyCategory: '',
    },
  });

  const fetchPolicy = async () => {
    try {
      setLoading(true);
      const response = await getById<IPolicies>('policies', policyId);
      if (response) {
        const parser = new DOMParser();
        const sanitize = parser.parseFromString(response.text, 'text/html').body.textContent;
        setContent(sanitize || '');
        console.log(sanitize);
        form.setValue('policyCategory', response.policyCategory);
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
      text: content,
    };

    try {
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
        <div className='h-96 flex justify-center items-center'>

        <Loader />
        </div>
      ) : (
        <>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex justify-between mb-3">
                <div className="ml-6 mt-4 w-[30%]">
                  <TextField
                    type="text"
                    name="policyCategory"
                    control={form.control}
                    placeholder="Select policy type..."
                  />
                </div>
                <div className="ml-1 gap-3 mt-4 mr-6 flex items-end">
                  <LoadingButton
                    isLoading={policyLoading}
                    className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
                  >
                    Save
                  </LoadingButton>
                </div>
              </div>
            </form>
          </Form>

          <div className="flex gap-3 px-6 flex-col lg:flex-row">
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
