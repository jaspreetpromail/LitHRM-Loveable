import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import FormTextArea from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { create, search } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import JoditEditor from 'jodit-react';

 
const Schema = z.object({
  text: z.string(),
  policyCategoryId: z.string(),
  link: z.string(),  
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const AddPolicy = () => {
  const editor = useRef(null);

  const { entities: policiesCategory, setEntities, filters } = usePoliciesCategoryStore();
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');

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
      defaultAttributes: {
        p: {
          style: 'font-size:14px;',
        },
        h1: {
          style: ' font-size: 25px !important; font-weight: bold !important;',
        },
        h2: {
          style: 'font-size: 22px !important; font-weight: bold !important;',
        },
        h3: {
          style: 'font-size: 18px !important font-weight: bold !important;',
        },
        h4: {
          style: 'font-size: 16px !important; font-weight: bold !important;',
        },
        small: {
          style: 'font-size: 11px !important;',
        },
        img: {
          style: 'max-width: 100%; height: auto;width:100%;',
        },
      },
    }),
    [],
  );

  const form = useForm<PolicyDetailsInput>({
    resolver: zodResolver(Schema),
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

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {

    const template = `<!DOCTYPE html>
     <html lang="en">
     <head>
     <meta charset="UTF-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
     <title>Rhea cms Template</title>
 <style>
      @import url("https://fonts.googleapis.com/css2?family=PT+Sans+Narrow:wght@400;700&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap");
      @import url("https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap");
      body {
        margin: 0;
        padding: 20px;
        font-family: "Open Sans", sans-serif;
        max-width: 100%;
        overflow-x: hidden;
      }
      ol,
      menu {
        list-style: auto;
        margin: auto;
        padding: 0px 0px 0px 30px;
      }
      ul,
      menu {
        list-style: disc;
        margin: auto;
        padding: 0px 0px 0px 30px;
      }
      h1,
      h2,
      h3,
      h4,
      h5 {
        margin: 0;
        font-family: "PT Sans Narrow" !important;
        span {
          font-family: "PT Sans Narrow" !important;
          strong {
            font-family: "PT Sans Narrow" !important;
            }
            small{
              font-family: "PT Sans Narrow" !important;
            }
        }
        strong {
          font-family: "PT Sans Narrow" !important;
          span {
            font-family: "PT Sans Narrow" !important;
            }
            small{
              font-family: "PT Sans Narrow" !important;
            }
        }
      }
      p {
        font-size: 14px !important;
        span,
        strong  {
          font-size: 14px !important;
        }
      }
      h1 {
        font-size: 25px!important;
        font-weight: bold;
        span,
        small,
        strong {
          font-size: 25px!important;
          font-weight: bold;
        }
      }
      h2 {
        font-size: 22px!important;
        font-weight: bold;
        span,
        small,
        strong {
          font-size: 22px!important;
          font-weight: bold;
        }
      }
      h3 {
        font-size: 18px!important;
        font-weight: bold;
        span,
        small,
        strong {
          font-size: 18px!important;
          font-weight: bold;
        }
      }
      h4 {
        font-size: 16px!important;
        font-weight: bold;
        span,
        small,
        strong {
          font-size: 16px!important;
          font-weight: bold;
        }
      }
      small {
        font-size: 11px!important;
        strong,
          span{
          font-size: 11px!important;
        }
      }
      p,
      span,
      small,
      div {
        font-family: "Open Sans", sans-serif;
      }
      p {
        margin: 0;
      }
      img {
        width: 100% !important;
        max-width: 100% !important;
      }
    </style>
     </head>
     <body>
     ${content}
     </body>
     </html>`;

     const payload = {
       ...values,
       text:template
     }


    try {
      setLoading(true);
      await create<IPolicies, IPolicies>('policies', payload);
    } catch (error) {
      console.error('Error adding policy:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicyCategory();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Add Resource</HeaderPageTitle>
      </Header>
      <div className="flex gap-3 px-6 flex-col lg:flex-row">
       
    <div className="bg-white box-shadow rounded-xl w-full lg:w-3/4">
    <JoditEditor
      ref={editor}
      value={content}
      config={config}
      tabIndex={1}
      // onBlur={(newContent) => setContent(newContent)} // preferred to use only this option to update the content for performance reasons
      onChange={(newContent) => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = newContent;
        const images = tempDiv.querySelectorAll('img');
        images.forEach((img) => {
          img.style.maxWidth = '100%';
          img.style.width = '100%';
          img.style.objectFit = 'cover';
          img.setAttribute('loading', 'lazy');
          // Set height to auto only if height is not explicitly set
          if (!img.style.height || img.style.height === '') {
            img.style.height = 'auto';
          }
        });
        setContent(tempDiv.innerHTML);
      }}
    />
  </div>
  <div className="lg:w-1/4 w-full">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <Typography variant='table' className="mb-8">Add new policy details below</Typography>
              <div className="my-6">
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
              <div className="mb-10">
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
        </div>
        </div>
        </Fragment>
  );
};

export default AddPolicy;
 
 
 
