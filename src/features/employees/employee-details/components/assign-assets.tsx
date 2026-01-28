import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRAssets } from '@/types/assets-access';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface AssignAssetsProps {
    dialogKey: string;
    refetch: () => void;
}

const Schema = z.object({
    serialNumber: z.string().optional(),
    title: z.string().optional(),
    isAssigned: z.boolean().optional(),
    descriptionType: z.string().optional(),
    needRepair: z.object({
        isRequired: z.boolean(),
        comments: z.string().optional(),
    }),
});

export type AssignAssetsInput = z.TypeOf<typeof Schema>;

const AssignAssets: React.FC<AssignAssetsProps> = ({ dialogKey, refetch }) => {
    const { id } = useParams();
    const [loading, setLoading] = useState(false);
    const { dialogs, onDialogChange, data } = useDialogStore();
    const isEditTrue = Object.keys(data || {}).length > 0;
    const { hasPermission } = useUserPermissionsStore();
    const [assetsList, setAssetsList] = useState<any[]>([]);

    useEffect(() => {
        const fetchAssets = async () => {
            try {
                const response = await search<IRAssets>('assetDetails', {
                    query: { isRequired: false },
                });
                if (response?.items) {
                    const formattedAssets = response.items
                        .filter((asset: any) => !asset.isAssigned || asset.isAssigned === 'false')
                        .map((asset: any) => ({
                            label: asset.title,
                            value: asset.id,
                        }));
                    setAssetsList(formattedAssets);
                }
            } catch (error) {
                console.error("Failed to fetch assets:", error);
            }
        };
        fetchAssets();
    }, []);

    const form = useForm<AssignAssetsInput>({
        resolver: zodResolver(Schema),
        defaultValues: {
            serialNumber: '',
            title: '',
            isAssigned: false,
            descriptionType: '',
            needRepair: {
                isRequired: false,
                comments: '',
            },
        },
    });

    const submitHandler: SubmitHandler<AssignAssetsInput> = async (values) => {
        if (!values.title) {
            toast.error("Please select an asset.");
            return;
        }

        const payload = {
            employee: id ? [id] : [],
            assetId: values.title,
            isAssigned: true,
        };

        try {
            if (!hasPermission('assetDetails', 'create')) {
                return;
            }
            setLoading(true);
            const response = await create<any, IRAssets>('assetDetails', payload);

            if (response) {
                onDialogChange(dialogKey, false);
                form.reset();
                refetch();
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    const fillForm = (data?: any) => {
        form.reset({
            serialNumber: data.serialNumber ? data.serialNumber : '',
            title: data.title || '',
            isAssigned: data?.isAssigned || false,
            descriptionType: data.descriptionType || '',
            needRepair: {
                isRequired: data?.needRepair?.isRequired || false,
                comments: data?.needRepair?.comments || '',
            },
        });
    };

    useEffect(() => {
        if (data) {
            fillForm(data);
        }
    }, [data]);

    useEffect(() => {
        return () => {
            form.reset();
            fillForm({});
        };
    }, [dialogs[dialogKey]]);

    return (
        <CustomDialog
            title={isEditTrue ? 'Edit Assets Allocation' : 'Assign Assets'}
            className="w-[95vw] max-w-[500px] rounded-lg"
            dialogKey={dialogKey}
        >
            <div className="max-h-[80vh] overflow-y-auto pt-2">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(submitHandler)}>
                        <SelectField
                            label="Select Asset"
                            options={assetsList}
                            name="title"
                            control={form.control}
                            placeholder="Select an asset"
                        />

                        <div className="flex justify-center ml-1 gap-3 mt-4">
                            <LoadingButton isLoading={loading} className="py-2 px-8 font-bold">
                                Assign
                            </LoadingButton>
                        </div>
                    </form>
                </Form>
            </div>
        </CustomDialog>
    );
};

export default AssignAssets;
