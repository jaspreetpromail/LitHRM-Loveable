import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import {
    BLOOD_GROUP,
    HIGHEST_EDUCATION,
    MARITAL_STATUS,
} from '@/constants/select-options';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEmployeeStore } from './employee-store';
import { create } from '@/http/generic-api';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores';
import DateYearField from '@/components/common/date-year-picker';

interface IPersonalInformationUpdate {
    userId?: string;
    fullName: string;
    phone?: string;
    dob?: Date;
    bloodGroup?: string;
    emergencyContactName?: string;
    emergencyContactNumber?: string;
    maritalStatus?: string;
    highestEducation?: string;
    address?: string;
    permanentAddress?: string;
    email?: string;
    organization: string;
}

interface IPersonalInformation {
    id: string;
    fullName: string;
    phone?: string;
    dob?: Date;
    bloodGroup?: string;
    emergencyContactName?: string;
    emergencyContactNumber?: string;
    maritalStatus?: string;
    highestEducation?: string;
    address?: string;
    permanentAddress?: string;
    email?: string;
}

interface EditPersonalInformationProps {
    dialogKey: string;
    refetch: () => void;
}

const Schema = z.object({
    fullName: z.string().min(1, 'Full name is required'),
    phone: z.string().optional(),
    dob: z.date().optional(),
    bloodGroup: z.string().optional(),
    emergencyContactName: z.string().optional(),
    emergencyContactNumber: z.union([
        z.string().length(10, 'Emergency Contact Number must be exactly 10 digits'),
        z.number().refine((val) => val.toString().length === 10, {
            message: 'Emergency Contact Number must be exactly 10 digits',
        }),
    ]),
    maritalStatus: z.string().optional(),
    highestEducation: z.string().optional(),
    address: z.string().optional(),
    permanentAddress: z.string().optional(),
    email: z.string().optional(),
});

type EditPersonalInformationInput = z.infer<typeof Schema>;

const EditPersonalInformation: React.FC<EditPersonalInformationProps> = ({ dialogKey, refetch }) => {
    const { onDialogChange } = useDialogStore();
    const { employee } = useEmployeeStore();
    const [loading, setLoading] = useState(false);
    const { hasPermission } = useUserPermissionsStore();
    const user = useAuthStore((store) => store.user);
    const calculateTeen = () => new Date().getFullYear() - 18;

    const form = useForm<EditPersonalInformationInput>({
        resolver: zodResolver(Schema),
        defaultValues: {
            fullName: '',
            phone: '',
            dob: undefined,
            bloodGroup: '',
            emergencyContactName: '',
            emergencyContactNumber: '',
            maritalStatus: '',
            highestEducation: '',
            address: '',
            permanentAddress: '',
            email: '',
        },
    });

    useEffect(() => {
        if (employee) {
            form.reset({
                fullName: employee.fullName || '',
                phone: employee.user?.phoneNumber || employee.user?.phone || '',
                dob: employee.dateOfBirth ? new Date(employee.dateOfBirth) : employee.dob ? new Date(employee.dob) : undefined,
                bloodGroup: employee.bloodGroup || '',
                emergencyContactName: employee.emergencyContactName || '',
                emergencyContactNumber: employee.emergencyContactNumber ? String(employee.emergencyContactNumber) : '',
                maritalStatus: employee.maritalStatus || '',
                highestEducation: employee.highestEducation || '',
                address: employee.address || '',
                permanentAddress: employee.permanentAddress || '',
                email: employee?.user?.email || '',
            });
        }
    }, [employee, form]);

    const onSubmit: SubmitHandler<EditPersonalInformationInput> = async (values) => {
        const payload = removeEmptyKeysValues({
            userId: employee?.user?.id,
            ...values,
            phone: values.phone ? String(values.phone) : undefined,
            emergencyContactNumber: values.emergencyContactNumber ? String(values.emergencyContactNumber) : undefined,
            organization: user?.organization?.id as string,
        }) as IPersonalInformationUpdate;

        try {
            if (!hasPermission('profiles', 'createAndUpdate')) {
                return;
            }
            setLoading(true);
            await create<IPersonalInformationUpdate, IPersonalInformation>('profiles/createAndUpdate', payload);
            toast.success('Personal information updated successfully!');
            onDialogChange(dialogKey, false);
            refetch();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <CustomDialog
            title="Edit Personal Information"
            className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
            dialogKey={dialogKey}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
                    <div className="space-y-4">
                        <div className=" w-full mt-4 space-y-1">
                            <TextField
                                label="Full Name"
                                name="fullName"
                                control={form.control}
                                placeholder="Enter full name"
                                isMandatory
                            />
                            <TextField
                                label="Contact Number"
                                name="phone"
                                control={form.control}
                                placeholder="Enter contact number"
                                type='text'
                                numericOnly
                                maxLength={10}
                            />
                            <TextField
                                label="Email"
                                name="email"
                                control={form.control}
                                placeholder="Enter email"
                            />
                            <DateYearField
                                isMandatory={true}
                                maxYear={calculateTeen()}
                                formClass="w-full"
                                name="dob"
                                control={form.control}
                                label="Date Of Birth"
                            />
                            <SelectField
                                label="Blood Group"
                                name="bloodGroup"
                                control={form.control}
                                options={BLOOD_GROUP}
                                placeholder="Select blood group"
                            />
                            <TextField
                                label="Emergency Contact Name"
                                name="emergencyContactName"
                                control={form.control}
                                placeholder="Enter emergency contact name"
                            />
                            <TextField
                                label="Emergency Contact Number"
                                name="emergencyContactNumber"
                                control={form.control}
                                placeholder="Enter number"
                                type='text'
                                numericOnly
                                maxLength={10}
                            />
                            <SelectField
                                label="Marital Status"
                                name="maritalStatus"
                                control={form.control}
                                options={MARITAL_STATUS}
                                placeholder="Select marital status"
                            />
                            <SelectField
                                label="Highest Education"
                                name="highestEducation"
                                control={form.control}
                                options={HIGHEST_EDUCATION}
                                placeholder="Select highest education"
                            />
                            <TextField
                                label="Address"
                                name="address"
                                control={form.control}
                                placeholder="Enter address"
                            />
                            <TextField
                                label="Permanent Address"
                                name="permanentAddress"
                                control={form.control}
                                placeholder="Enter permanent address"
                            />
                        </div>
                        <div className="flex justify-center">
                            <LoadingButton
                                isLoading={loading}
                                className="py-2 px-8 font-bold"
                            >
                                Save
                            </LoadingButton>
                        </div>
                    </div>
                </form>
            </Form>
        </CustomDialog>
    );
};

export default EditPersonalInformation;