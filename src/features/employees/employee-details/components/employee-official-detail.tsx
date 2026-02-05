import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { useDialogStore } from '@/stores';
import { dateUtil } from '@/utils/date';
import { Edit } from 'lucide-react';
import { useEmployeeStore } from './employee-store';
import { useEffect, useState } from 'react';
import { get } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import toast from 'react-hot-toast';

const EmployeeOfficialDetail = () => {
     const { onDialogChange } = useDialogStore();
    const { employee } = useEmployeeStore();
    const [reportingManagerName, setReportingManagerName] = useState<string>('');

    const fetchReportingManager = async () => {
        if (employee?.reportingManager && typeof employee.reportingManager === 'string') {
            try {
                const response = await get<IEmployee>('profiles', { id: employee.reportingManager });
                setReportingManagerName(response?.fullName || '');
            } catch (error) {
                toast.error(error instanceof Error ? error.message : String(error));
                setReportingManagerName('');
            }
        } else {
            setReportingManagerName('');
        }
    };

    useEffect(() => {
        fetchReportingManager();
    }, [employee?.reportingManager]);

    return (
        <div className='flex flex-col gap-4 justify-between p-5 box-shadow rounded-xl mb-8'>
            <div className='flex justify-between items-center mb-2 pl-2'>
                <Typography variant="body" className="font-medium">
                    Employee Official Detail
                </Typography>
                <Button
                    size={'sm'}
                    variant={'outline'}
                    className="box-shadow gap-2 items-center"
                    onClick={() => onDialogChange('edit-official-details', true)}
                >
                    <Edit size={16} />
                </Button>
            </div>
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-4 pl-2">
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Employee ID
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.employeeId || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Employee Type
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.employeeType || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Department
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.department?.name || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Designation
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.designation?.name || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Date of Joining
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {dateUtil(employee?.dateOfJoining).format('dd MMM yyyy') || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Reporting Manager
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {reportingManagerName || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Relieving Date
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {dateUtil(employee?.relievingDate).format('dd MMM yyyy') || '--'}
                    </Typography>
                </div>
            </div>
        </div>
    );
};

export default EmployeeOfficialDetail;
