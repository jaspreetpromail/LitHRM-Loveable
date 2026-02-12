import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextAreaField from '@/components/form/form-text-area';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IRole, IRolePayload } from '@/types/permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

interface AddEditRolesProps {
    dialogKey: string;
    fetchAgain: () => void;
    roleId?: string;
}

const Schema = z.object({
    role: z.string().min(1, 'Role Name is required'),
    description: z.string(),
});

type RoleInput = z.TypeOf<typeof Schema>;

const AddEditRoles: React.FC<AddEditRolesProps> = ({ dialogKey, fetchAgain, roleId }) => {
    const navigate = useNavigate();
    const { dialogs, onDialogChange, data } = useDialogStore();
    const [loading, setLoading] = useState(false);
    const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;


    const form = useForm({
        resolver: zodResolver(Schema),
        defaultValues: {
            role: '',
            description: '',
        },
    });

    const onSubmit: SubmitHandler<RoleInput> = async (values) => {
        const payload: IRolePayload = {
            name: values.role,
            code: values.role.toUpperCase(),
            description: values.description,
            permissions: [],
        };

        try {
            setLoading(true);
            if (roleId) {
                const response = await update<IRolePayload, IRole>('roles', roleId, payload);
                if (response) {
                    onDialogChange(dialogKey, false);
                    fetchAgain();
                }
            } else {
                const response = await create<IRolePayload, IRole>('roles', payload);
                if (response) {
                    onDialogChange(dialogKey, false);
                    fetchAgain();
                    form.reset();
                    navigate(`/permission/${response.id}`, { state: { isNewRole: true } });
                }
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    const fillForm = (data: any) => {
        form.reset({
            role: data?.name,
            description: data?.description,
        });
    };

    useEffect(() => {
        if (data && isEditTrue) {
            fillForm(data);
        }
    }, [data]);


    return (
        <CustomDialog dialogKey={dialogKey} title={isEditTrue ? 'Edit Leave' : 'Add Leave'}
            className="max-w-[350px] md:max-w-[500px] rounded-md">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2 mt-4">
                    <TextField
                        label="Role Name"
                        isMandatory={true}
                        name="role"
                        control={form.control}
                        placeholder="Role Name"
                    />
                    <TextAreaField
                        label="Role Description"
                        name="description"
                        control={form.control}
                        placeholder="Description"
                    />
                    <div className="flex justify-center items-center pt-4">
                        <LoadingButton isLoading={loading} className="py-2 px-8 font-semibold">
                            Save
                        </LoadingButton>
                    </div>
                </form>
            </Form>
        </CustomDialog>
    );
};

export default AddEditRoles;