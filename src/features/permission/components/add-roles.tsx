import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextAreaField from '@/components/form/form-text-area';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { useNavigate } from 'react-router-dom';
import { create } from '@/http/generic-api';
import { useRouteNavigator } from '@/hooks';
import { useDialogStore } from '@/stores';
import { IRole, IRolePayload } from '@/types/permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddRolesProps {
    dialogKey: string;
    fetchAgain: () => void;
}

const Schema = z.object({
    role: z.string().min(1, 'Role Name is required'),
    description: z.string(),
});

type RoleInput = z.TypeOf<typeof Schema>;

const AddRoles: React.FC<AddRolesProps> = ({ dialogKey, fetchAgain }) => {
    const navigate = useNavigate();
    const { onDialogChange } = useDialogStore();
    const [loading, setLoading] = useState(false);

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
            const response = await create<IRolePayload, IRole>('roles', payload);
            if (response) {
                onDialogChange(dialogKey, false);
                fetchAgain();
                form.reset();
                toast.success('Role added successfully');
                navigate(`/permission/${response.id}`, { state: { isNewRole: true } });
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <CustomDialog dialogKey={dialogKey} title="Add Role" className="max-w-[350px] md:max-w-[500px] rounded-md">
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

export default AddRoles;