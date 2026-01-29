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
    emergencyContactNumber: z.string().optional(),
    maritalStatus: z.string().optional(),
    highestEducation: z.string().optional(),
    address: z.string().optional(),
    permanentAddress: z.string().optional(),
    email: z.string().optional(),
});

type EditPersonalInformationInput = z.infer<typeof Schema>;

const EditPersonalInformation: React.FC<EditPersonalInformationProps> = ({ dialogKey }) => {
    const { onDialogChange } = useDialogStore();
    const { employee } = useEmployeeStore();
    const [loading, setLoading] = useState(false);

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
                phone: employee.phoneNumber || employee.phone || '',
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

    const onSubmit: SubmitHandler<EditPersonalInformationInput> = (values) => {
        console.log(values);
        onDialogChange(dialogKey, false);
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
                            <DateField
                                label="Date of Birth"
                                name="dob"
                                control={form.control}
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
                                type='number'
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