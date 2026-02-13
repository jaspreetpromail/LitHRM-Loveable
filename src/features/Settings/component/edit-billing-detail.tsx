import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { get, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IBillingInformation, IEmployee } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import z from 'zod';

interface EditBillingDetailProps {
    dialogKey: string;
    refetch?: () => void;
}

const Schema = z.object({
    email: z.string().email('Invalid email address'),
    companyName: z.string().min(1, 'Company name is required'),
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => String(v)),
    address: z.string().min(1, 'Address is required'),
    fullName: z.string().min(1, 'Full name is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
});

type BillingFormValues = z.TypeOf<typeof Schema>;

const EditBillingDetail: React.FC<EditBillingDetailProps> = ({ dialogKey, refetch }) => {
    const { onDialogChange } = useDialogStore();
    const [loading, setLoading] = useState(false);
    const [myProfile, setMyProfile] = useState<IEmployee | null>(null);

    const form = useForm<BillingFormValues>({
        resolver: zodResolver(Schema),
        defaultValues: {
            email: '',
            companyName: '',
            phoneNumber: '',
            address: '',
            fullName: '',
            city: '',
            state: '',
        },
    });

    const fetchProfile = async () => {
        try {
            const response = await get<IEmployee>('profiles/me');
            setMyProfile(response);
            if (response?.billingInformation) {
                form.reset(response.billingInformation);
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to fetch profile');
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const onSubmit: SubmitHandler<BillingFormValues> = async (values) => {
        try {
            setLoading(true);
            const payload = { ...values };

            if (myProfile?.id) {
                await update<IBillingInformation, IEmployee>('profiles/billing', myProfile.id, payload);
                toast.success('Billing information updated successfully');
                refetch?.();
                onDialogChange(dialogKey, false);
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to update billing information');
        } finally {
            setLoading(false);
        }
    };

    return (
        <CustomDialog title="Edit Billing Detail" className="max-w-[500px]" dialogKey={dialogKey}>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                    <div className="space-y-1">
                        <TextField
                            name="companyName"
                            control={form.control}
                            label="Company Name"
                            placeholder="Enter company name"
                            type='text'
                        />
                        <TextField
                            name="email"
                            control={form.control}
                            label="Billing Email"
                            placeholder="Enter billing email"
                            type="email"
                        />
                        <TextField
                            name="fullName"
                            control={form.control}
                            label="Full Name"
                            placeholder="Enter full name"
                            type='text'
                        />
                        <TextField
                            name="phoneNumber"
                            control={form.control}
                            label="Phone no."
                            placeholder="Enter phone number"
                            type="number"
                            maxLength={10}
                        />
                        <TextField
                            name="address"
                            control={form.control}
                            label="Address"
                            placeholder="Enter address"
                            type='text'
                        />
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="w-full">
                                <TextField
                                    name="city"
                                    control={form.control}
                                    label="City"
                                    placeholder="Enter city"
                                    type='text'
                                />
                            </div>
                            <div className="w-full">
                                <TextField
                                    name="state"
                                    control={form.control}
                                    label="State"
                                    placeholder="Enter state"
                                    type='text'
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center items-center pt-4">
                        <LoadingButton isLoading={loading} type="submit" className="px-6 py-2 font-semibold">
                            Save Changes
                        </LoadingButton>
                    </div>
                </form>
            </Form>
        </CustomDialog>
    );
};

export default EditBillingDetail;