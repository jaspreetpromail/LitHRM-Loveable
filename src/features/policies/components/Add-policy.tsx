import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore } from '@/stores';
import { IEditPolicy } from '@/types/employee';
import { IPolicies } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import JoditEditor from 'jodit-react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

const Schema = z.object({
  text: z.string(),
  policyCategory: z.string(),
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const AddPolicy = () => {
  const editor = useRef(null);
  const {id} = useParams()
  const { entities: policiesCategory, setEntities, filters } = usePoliciesCategoryStore();
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const navigate = useNavigate();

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

  const fetchPolicy =async () => {
    try {
      setLoading(true)
      const response = await search<IPolicies>('policies', {
        serverPaging:false,
        query: {...filters},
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

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {
    const payload = {
      ...values,
      text: content,
      
    };

    try {
      setLoading(true);
    
      if (id) {
        await update<IEditPolicy, IPolicies>('policies', id, payload);
        console.log('Policy updated successfully');
      } else {
        await create<IPolicies, IPolicies>('policies', payload);
        console.log('Policy created successfully');
      }
      navigate(Paths.POLICIES);
    } catch (error) {
      console.error('Error saving policy:', error);
    } finally {
      setLoading(false);
    }
  };

  
    // const editpolicy: SubmitHandler<PolicyDetailsInput> = async (values) => {
    //   const payload = {
    //     text: values.text,
    //     link: values.link,
    //   };
  
    //   const id = data.id;
  
    //   await update<IEditPolicy, IPolicies>('policies', id, payload);
    //   onDialogChange(dialogKey, false);
    //   fetchAgain();
    // };
  
    // useEffect(() => {
    //   if (data) {
    //     form.setValue('text', data.text);
    //     form.setValue('link', data.link);
    //   }
    // }, [data]);

  

  useEffect(() => {
    fetchPolicyCategory();
  }, []);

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
            {/* <Typography variant='small' className="font-semibold ml-6">Add new policy details below</Typography> */}
            <div className="flex justify-between mb-3">
              <div className="ml-6 mt-4 w-[30%]">
                <TextField
                  type='text'
                  name="policyCategory"
                  control={form.control}
                  placeholder="Select policy type..."
                />
              </div>
              <div className="ml-1 gap-3 mt-4 mr-6 flex items-end">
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
      </div>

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
    </Fragment>
  );
};

export default AddPolicy;
