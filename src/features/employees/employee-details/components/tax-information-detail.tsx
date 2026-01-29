import { Typography } from "@/components/common/typography";
import { useDialogStore } from "@/stores";
import { useEmployeeStore } from "./employee-store";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

const TaxInformationDetail = () => {
    const { onDialogChange } = useDialogStore();
    const { employee } = useEmployeeStore();
    return (
           <div className='flex flex-col gap-4 justify-between p-5 box-shadow rounded-xl mb-8'>
            <div className='flex justify-between items-center mb-2'>
                <div className='flex'>
                    <div className="flex items-center">
                        <div className="bg-primary h-2 w-2 rounded-full" />
                        <div className="bg-primary h-[1px] w-3" />
                    </div>
                    <Typography variant="body" className="font-medium">
                        Tax Information
                    </Typography>
                </div>
                <Button
                    size={'sm'}
                    variant={'outline'}
                    className="box-shadow gap-2 items-center"
                    onClick={()=>onDialogChange('edit-tax-information', true)}
                >
                    <Edit size={16} />
                    Edit
                </Button>
            </div>
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-4 pl-6">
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
                        {employee?.esiNumber || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        PF Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.pfNumber || '--'}
                    </Typography>
                </div>
            </div>
        </div>
    );
};

export default TaxInformationDetail;