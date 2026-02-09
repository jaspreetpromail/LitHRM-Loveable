import { Typography } from "@/components/common/typography";
import { useEmployeeStore } from "./employee-store";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { useDialogStore } from "@/stores";

const SalaryDetail = () => {
    const { onDialogChange } = useDialogStore();
    const { employee } = useEmployeeStore();

    return (
        <div className='flex flex-col gap-4 justify-between p-5 box-shadow rounded-xl mb-8'>
            <div className='flex justify-between items-center mb-2 pl-2'>
                <Typography variant="body" className="font-medium">
                    Salary Detail
                </Typography>
                <Button
                    size={'sm'}
                    variant={'outline'}
                    className="box-shadow gap-2 items-center"
                    onClick={() => onDialogChange('edit-salary-detail', true)}
                >
                    <Edit size={16} />
                </Button>
            </div>
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-4 pl-2">
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Salary Structure
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.salaryInformation?.salaryStructure?.name || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Total Salary
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.salaryInformation?.grossSalary || '--'}
                    </Typography>
                </div>
            </div>
        </div>
    );
};

export default SalaryDetail;