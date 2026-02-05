import { Typography } from "@/components/common/typography";
import { useDialogStore } from "@/stores";
import { useEmployeeStore } from "./employee-store";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

const TaxInformationDetail = () => {
    const { onDialogChange } = useDialogStore();
    const { employee } = useEmployeeStore();

    const getCustomFieldsArray = (customFields: any) => {
        if (!customFields) return [];
        if (Array.isArray(customFields)) return customFields;
        return Object.entries(customFields).map(([label, value]: [string, any]) => ({
            label,
            description: typeof value === 'string' ? value : (value?.description || value?.value || ''),
        }));
    };

    return (
        <div className='flex flex-col gap-4 justify-between p-5 box-shadow rounded-xl mb-8'>
            <div className='flex justify-between items-center mb-2 pl-2'>
                <Typography variant="body" className="font-medium">
                    Tax Information
                </Typography>
                <Button
                    size={'sm'}
                    variant={'outline'}
                    className="box-shadow gap-2 items-center"
                    onClick={() => onDialogChange('edit-tax-information', true)}
                >
                    <Edit size={16} />
                </Button>
            </div>
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-4 pl-2">
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Aadhar Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.aadharNumber || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        PAN Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.panNumber || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        ESI Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.esiAccount || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        PF Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.pfAccount || '--'}
                    </Typography>
                </div>

                {/* Custom Fields */}

                {getCustomFieldsArray(employee?.customFields || employee?.taxInformation?.customFields).map((field, index) => (
                    <div key={index} className="flex flex-col gap-1">
                        <Typography variant="body-small" className='text-gray-500'>
                            {field.label}
                        </Typography>
                        <Typography variant="small" className="font-medium">
                            {field.description || field.value || '--'}
                        </Typography>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TaxInformationDetail;