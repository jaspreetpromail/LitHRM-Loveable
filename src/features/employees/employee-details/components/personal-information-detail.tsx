import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { useDialogStore } from '@/stores';
import { dateUtil } from '@/utils/date';
import { Edit } from 'lucide-react';
import { useEmployeeStore } from './employee-store';

const PersonalInformationDetail = () => {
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
                        Personal Information
                    </Typography>
                </div>
                <Button
                    size={'sm'}
                    variant={'outline'}
                    className="box-shadow gap-2 items-center"
                    onClick={() => onDialogChange('edit-personal-information', true)}
                >
                    <Edit size={16} />
                    Edit
                </Button>
            </div>
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-4 pl-6">
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Full Name
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.fullName || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Contact Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.phone || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Email
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.user?.email || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Date of Birth
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {dateUtil(employee?.dateOfBirth).format('dd MMM yyyy') || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Blood Group
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.bloodGroup || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Emergency Contact Name
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.emergencyContactName || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Emergency Contact Number
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.emergencyContactNumber || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Marital Status
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.maritalStatus || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Highest Education
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.highestEducation || '--'}
                    </Typography>
                </div>
                <div className="flex flex-col gap-1">
                    <Typography variant="body-small" className='text-gray-500'>
                        Address
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.address || '--'}
                    </Typography>
                </div>
                <div>
                    <Typography variant="body-small" className='text-gray-500'>
                        Permanent Address
                    </Typography>
                    <Typography variant="small" className="font-medium">
                        {employee?.permanentAddress || '--'}
                    </Typography>
                </div>
            </div>
        </div>
        
    );
};

export default PersonalInformationDetail;
