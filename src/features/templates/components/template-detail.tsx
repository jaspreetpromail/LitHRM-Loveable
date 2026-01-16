import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import { get } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { ITemplate } from '@/types/template';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const TemplateDetail = () => {
    const { dialogs, data } = useDialogStore();
    const [template, setTemplate] = useState<ITemplate | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchTemplate = async () => {
            if (dialogs['templateDetail'] && data?.id) {
                try {
                    setLoading(true);
                    const response = await get<ITemplate>(`templates/${data.id}`);
                    setTemplate(response);
                } catch (error) {
                    toast.error(error instanceof Error ? error.message : String(error));
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchTemplate();
    }, [dialogs['templateDetail'], data]); 

    return (
        <CustomDialog
            dialogKey="templateDetail"
            title="Template Detail"
            className="max-w-2xl h-auto flex flex-col p-6"
        >
            {loading ? (
                <div className="flex justify-center items-center h-full">
                    <Loader />
                </div>
            ) : template ? (
                <div className="border rounded-lg overflow-hidden h-[600px]">
                    <iframe srcDoc={template.body} className="w-full h-full border-0" title="Email Preview" />
                </div>
            ) : (
                <div className="text-center text-gray-500">No details found.</div>
            )}
        </CustomDialog>
    );
};

export default TemplateDetail;
