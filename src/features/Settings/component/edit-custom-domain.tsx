import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IOrganizations } from '@/types/organization';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogTitle } from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditCustomDomainProps {
    dialogKey: string;
    fetchAgain: () => void;
}

const Schema = z.object({
    hostName: z.string(),
});

export type CustomDomainDetailsInput = z.TypeOf<typeof Schema>;

interface IUpdateDomain {
    hostName: string;
}

const EditCustomDomain: React.FC<EditCustomDomainProps> = ({ dialogKey, fetchAgain }) => {
    const { dialogs, onDialogChange, data } = useDialogStore();
    const [isLoading, setLoading] = useState(false);
    const { hasPermission } = useUserPermissionsStore();
    const form = useForm({
        resolver: zodResolver(Schema),
        defaultValues: {
            hostName: '',
        },
    });

    const onSubmit: SubmitHandler<CustomDomainDetailsInput> = async (values) => {
        const payload: IUpdateDomain = {
            hostName: values.hostName,
        };

        const id = data.id;

        try {
            if (!hasPermission('departments', 'update')) {
                return;
            }
            setLoading(true);
            await update<IUpdateDomain, IOrganizations>('organizations/update/domain', id, payload);
            
            if (import.meta.env.PROD) {
                try {
                    const { updateDomainConfig } = await import('@/utils/updateDomainConfig');
                    updateDomainConfig(values.hostName);
                } catch (error) {
                    toast.error(error instanceof Error ? error.message : String(error));
                }
            }
            
            onDialogChange(dialogKey, false);
            fetchAgain();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    const isProduction = import.meta.env.MODE === 'production';
    const domainSuffix = isProduction ? 'IntelHRM.com' : 'bcoder.online';

    useEffect(() => {
        if (data) {
            form.setValue('hostName', data.hostName);
        }
    }, [data]);

    return (
        <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
            <DialogContent className="max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-base font-semibold text-[#36393c]">Edit Domain</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
                        <div className="space-y-4">
                            <div className=" w-full">
                                <TextField
                                    name="hostName"
                                    control={form.control}
                                    type="text"
                                    placeholder="Edit custom domain"
                                    label="Domain Name"
                                    prefix="https://"
                                    suffix={domainSuffix}
                                    alphaNumericOnly
                                /> 
                            </div>
                        </div>
                        <div className=" flex justify-center ml-1 gap-3 mt-4">
                            <LoadingButton
                                isLoading={isLoading}
                                className="py-2 px-8 font-bold"
                            >
                                Save
                            </LoadingButton>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};

export default EditCustomDomain;
