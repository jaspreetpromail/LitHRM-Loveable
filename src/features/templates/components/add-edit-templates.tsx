import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { TEMPLATE_TYPES } from '@/constants/select-options';
import { create, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { ITemplate } from '@/types/template';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { Paths } from '@/constants';

interface AddEditTemplateProps {
    dialogKey: string;
    fetchAgain: () => void;
}

const Schema = z.object({
    name: z.string().min(1, 'name is required'),
    code: z.string().optional(),
    subject: z.string().optional(),
});

export type TemplateDetailsInput = z.infer<typeof Schema>;

const AddEditTemplate: React.FC<AddEditTemplateProps> = ({ dialogKey, fetchAgain }) => {
    const { dialogs, onDialogChange, data } = useDialogStore();
    const [loading, setLoading] = useState(false);
    const title = data ? 'Edit Template' : 'Add Template';
    const { id } = useParams();
    const navigate = useNavigate();

    const form = useForm<TemplateDetailsInput>({
        resolver: zodResolver(Schema),
        defaultValues: {
            name: '',
            code: '',
            subject: '',
        },
    });
    const { user } = useAuthStore();

    const onSubmit: SubmitHandler<TemplateDetailsInput> = async (formData) => {
        const payload = {
            ...formData,
            isDefault: user?.role?.code === 'SUPER_ADMIN' ? true : false,
        };

        try {
            setLoading(true);
            if (data?.id) {
                const response = await update<TemplateDetailsInput & { isDefault: boolean }, ITemplate>('templates', data.id, payload);
                if (response) {
                    toast.success('Template updated successfully');
                }
            } else {
                const response = await create<TemplateDetailsInput & { isDefault: boolean }, ITemplate>('templates', payload);
                if (response && response.id) {
                    toast.success('Template created successfully');
                    navigate(Paths.ADD_EDIT_TEMPLATE.replace(':id?', response.id));
                }
            }
            form.reset();
            fetchAgain();
            onDialogChange(dialogKey, false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    const fillForm = (data: any) => {
        form.reset({
            name: data.name ?? '',
            code: data.code ?? '',
            subject: data.subject ?? '',
        });
    };
    useEffect(() => {
        if (data) {
            fillForm(data);
        }
    }, [data]);

    useEffect(() => {
        return () => {
            form.reset(), fillForm({});
        };
    }, [dialogs[dialogKey]]);

    return (
        <CustomDialog
            className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
            dialogKey={dialogKey}
            title={title}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
                    <TextField
                        isMandatory={true}
                        name="name"
                        control={form.control}
                        type="text"
                        placeholder="Enter name"
                        label="Name"
                        className="w-full"
                    />
                    {(user?.role?.code === 'SUPER_ADMIN' || !data) && (
                        <div>
                            <SelectField
                                isMandatory={true}
                                name="code"
                                control={form.control}
                                options={TEMPLATE_TYPES}
                                placeholder="Select code"
                                label="Code"
                            />
                            {user?.role?.code === 'SUPER_ADMIN' && data && form.watch('code') !== data.code && (
                                <p className="text-red-500 text-xs mt-1">
                                    Warning: Changing this code is risky and functionality is not guaranteed.
                                </p>
                            )}
                        </div>
                    )}
                    <TextField
                        isMandatory={true}
                        name="subject"
                        control={form.control}
                        type="text"
                        label="Subject"
                        placeholder="Enter subject"
                        className="w-full"
                    />
                    <div className="flex justify-center mt-4">
                        <LoadingButton
                            isLoading={loading}
                            className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                        >
                            Save
                        </LoadingButton>
                    </div>
                </form>
            </Form>
        </CustomDialog>
    );
};
export default AddEditTemplate;
