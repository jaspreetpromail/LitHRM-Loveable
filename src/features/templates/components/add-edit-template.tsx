import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/cards';
import { Form } from '@/components/ui/form';
import { TEMPLATE_TYPES } from '@/constants/select-options';
import { create, getById, update } from '@/http/generic-api';
import { useAuthStore, useTemplatesStore } from '@/stores';
import { ITemplate } from '@/types/template';
import { zodResolver } from '@hookform/resolvers/zod';
import { unescape } from 'lodash';
import { ArrowLeft } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import z from 'zod';
import EmailEditor from './email-editor';

const Schema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  code: z.string().min(1, { message: 'Type is required' }),
  subject: z.string().min(1, { message: 'Email subject is required' }),
});

const AddEditTemplate = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editorRef = useRef<any>(null);
  const [loading, setLoading] = useState(false);
  const [initialDesign, setInitialDesign] = useState<any>(null);
  const { updateEntity, addEntity } = useTemplatesStore();
  const { user } = useAuthStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      code: '',
      subject: '',
    },
  });

  useEffect(() => {
    if (id) {
      fetchTemplate();
    }
  }, [id]);

  const fetchTemplate = async () => {
    try {
      setLoading(true);
      const response = await getById<ITemplate>('templates', id!);
      form.reset({
        name: response.name,
        code: response.code,
        subject: response.subject,
      });

      const body = unescape(response.body || '');
      if (response.htmlDesign) {
        try {
          const design = typeof response.htmlDesign === 'string'
            ? JSON.parse(response.htmlDesign)
            : response.htmlDesign;
          setInitialDesign(design);
          editorRef.current?.loadDesign(design);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : String(error));
          const designMatch = body.match(/<!--design-data:([\s\S]*?)-->/);
          if (designMatch) {
            try {
              const design = JSON.parse(designMatch[1]);
              setInitialDesign(design);
              editorRef.current?.loadDesign(design);
            } catch (error) {
              toast.error(error instanceof Error ? error.message : String(error));
            }
          }
        }
      } else {
        const designMatch = body.match(/<!--design-data:([\s\S]*?)-->/);
        if (designMatch) {
          try {
            const design = JSON.parse(designMatch[1]);
            setInitialDesign(design);
            editorRef.current?.loadDesign(design);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
          }
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (data: any, shouldNavigate = true) => {
    try {
      setLoading(true);
      const { html, design } = await editorRef.current.exportHtml();

      const payload = {
        ...data,
        body: html,
        htmlDesign: design ? JSON.stringify(design) : '',
        isDefault: user?.role?.code === 'SUPER_ADMIN' ? true : false,
      };

      if (id) {
        const response = await update<ITemplate, ITemplate>('templates', id, payload);
        if (response) {
          updateEntity(id, response);
          if (response.htmlDesign) {
            try {
              const parsedDesign = typeof response.htmlDesign === 'string' ? JSON.parse(response.htmlDesign) : response.htmlDesign;
              setInitialDesign(parsedDesign);
            } catch (e) {
              setInitialDesign(design);
            }
          } else {
            setInitialDesign(design);
          }
          toast.success('Template updated successfully');
          if (shouldNavigate) {
            setTimeout(() => navigate(-1), 1000);
          }
        }
      } else {
        const response = await create<ITemplate, ITemplate>('templates', payload);
        if (response) {
          addEntity(response);
          if (response.htmlDesign) {
            try {
              const parsedDesign = typeof response.htmlDesign === 'string' ? JSON.parse(response.htmlDesign) : response.htmlDesign;
              setInitialDesign(parsedDesign);
            } catch (e) {
              setInitialDesign(design);
            }
          } else {
            setInitialDesign(design);
          }
          toast.success('Template created successfully');
          if (shouldNavigate) {
            setTimeout(() => navigate(-1), 1000);
          }
        }
      }
      return { html, design };
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    await handleSave(data, true);
  };

  const handleExport = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      toast.error('Please fill required fields before exporting');
      return;
    }

    if (!editorRef.current) return;
    try {
      const data = form.getValues();
      let html;

      if (id) {
        const result = await handleSave(data, false);
        html = result.html;
      } else {
        const result = await editorRef.current.exportHtml();
        html = result.html;
      }

      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.name || 'template'}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <Fragment>
      <div className="container mx-auto space-y-6 p-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" className="text-primary border-primary hover-primary hover:text-white" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div className="flex space-x-2">
            <Button variant="outline" type="button" onClick={handleExport}>
              Export HTML
            </Button>
            <Button type="submit" form="email-form" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>

        <Form {...form}>
          <form id="email-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <Card>
              <CardHeader>
                <CardTitle>{id ? `Edit Template: ${form.watch('name')}` : 'Compose Email'}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    name="name"
                    control={form.control}
                    type="text"
                    placeholder="Enter name"
                    label="Name"
                    className="w-full"
                  />
                  <SelectField
                    name="code"
                    control={form.control}
                    options={TEMPLATE_TYPES}
                    placeholder="Select type"
                    label="Type"
                  />
                </div>
                <div className="pb-2">
                  <TextField
                    name="subject"
                    control={form.control}
                    type="text"
                    label="Subject"
                    placeholder="Enter subject"
                    className="w-full"
                  />
                </div>

                <div className="border rounded-lg overflow-hidden">
                  <div style={{ minHeight: '500px' }}>
                    <EmailEditor ref={editorRef} initialDesign={initialDesign} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>
    </Fragment>
  );
};

export default AddEditTemplate;
