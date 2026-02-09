import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useSalaryStructureStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee, ISalaryInformation, IUpdate } from '@/types/employee';
import { ISalaryComponent, ISalaryStructure } from '@/types/salary-structure';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { z } from 'zod';
import { useEmployeeStore } from './employee-store';


const salaryDetailSchema = z.object({
    grossSalary: z.union([z.string(), z.number()]).transform(Number),
    salaryStructure: z.string().min(1, 'Salary structure is required'),
    components: z.array(
        z.object({
            componentName: z.string(),
            componentType: z.string(),
            value: z.union([z.string(), z.number()]),
            valueType: z.string(),
            isMandatory: z.boolean(),
            order: z.any().transform((val) => {
                const parsed = Number(val);
                return isNaN(parsed) ? 0 : parsed;
            }),
            amount: z.union([z.string(), z.number()]),
        })
    ),
});


type SalaryDetailForm = z.infer<typeof salaryDetailSchema>;

interface EditSalaryDetailProps {
    dialogKey: string;
    refetch: () => void;
    initialData?: {
        grossSalary?: number;
        salaryStructure?: string | ISalaryStructure;
        components?: ISalaryComponent[];
    };
    isLoading?: boolean;
}

const EditSalaryDetail: React.FC<EditSalaryDetailProps> = ({ dialogKey, initialData, isLoading, refetch }) => {
    const { entities: salaryStructures, setEntities } = useSalaryStructureStore();
    const [isLoadingStructures, setIsLoadingStructures] = useState(false);
    const { onDialogChange } = useDialogStore();
    const [loading, setLoading] = useState(false);
    const { employee } = useEmployeeStore();
    const user = useAuthStore((store) => store.user);
    const { hasPermission } = useUserPermissionsStore();

    const form = useForm<SalaryDetailForm>({
        resolver: zodResolver(salaryDetailSchema),
        defaultValues: {
            grossSalary: Number(initialData?.grossSalary || employee?.salaryInformation?.grossSalary || 0),
            salaryStructure:
                (typeof initialData?.salaryStructure === 'string'
                    ? initialData.salaryStructure
                    : initialData?.salaryStructure?.id) ||
                employee?.salaryInformation?.salaryStructure?.id ||
                '',
            components: (initialData?.components || employee?.salaryInformation?.components || []).map((c) => ({
                ...c,
                order: Number(c.order || 0),
            })),
        },
    });

    const selectedStructureId = useWatch({
        control: form.control,
        name: 'salaryStructure',
    });

    const grossSalary = useWatch({
        control: form.control,
        name: 'grossSalary',
    });

    const components = useWatch({
        control: form.control,
        name: 'components',
    });

    const selectedStructure = salaryStructures.find(s => s.id === selectedStructureId);

    const fetchSalaryStructures = async () => {
        try {
            setIsLoadingStructures(true);
            const response = await search<ISalaryStructure>('salaryStructureTypes', {
                serverPaging: false,
                query: {},
            });
            setEntities(response);
        } catch (error) {
            toast.error('Failed to load salary structures');
        } finally {
            setIsLoadingStructures(false);
        }
    };

    useEffect(() => {
        if (salaryStructures.length === 0) {
            fetchSalaryStructures();
        }
    }, [setEntities, salaryStructures.length]);

    useEffect(() => {
        if (selectedStructure) {
            const currentGross = Number(form.getValues('grossSalary')) || 0;
            const newComponents = (selectedStructure.components || []).map(comp => {
                let amount = 0;
                const val = Number(comp.value);
                if (comp.valueType === 'percentage') {
                    amount = (currentGross * val) / 100;
                } else {
                    amount = Number(comp.value);
                }
                return { ...comp, amount };
            });
            form.setValue('components', newComponents);
        }
    }, [selectedStructure, form]);

    useEffect(() => {
        const currentComponents = form.getValues('components');
        const salary = Number(grossSalary);

        if (currentComponents && currentComponents.length > 0) {
            const updated = currentComponents.map(comp => {
                const val = Number(comp.value);
                let amount = 0;
                if (comp.valueType === 'percentage') {
                    amount = (salary * val) / 100;
                } else {
                    amount = Number(comp.value);
                }
                // Safe order parsing
                let order = 0;
                if (typeof comp.order === 'number') {
                    order = comp.order;
                } else if (typeof comp.order === 'string' && !isNaN(Number(comp.order))) {
                    order = Number(comp.order);
                }

                return { ...comp, amount, order };
            });

            if (JSON.stringify(updated) !== JSON.stringify(currentComponents)) {
                form.setValue('components', updated);
            }
        }
    }, [grossSalary, form]);

    const onSubmit: SubmitHandler<SalaryDetailForm> = async (values) => {
        const { salaryStructure: selectedStructureId, grossSalary, components } = values;

        const salaryInformation: ISalaryInformation = {
            grossSalary,
            salaryStructure: selectedStructure,
            components: components,
        };

        const salaryStructureIdForPayload =
            selectedStructureId ||
            (typeof salaryInformation.salaryStructure === 'object'
                ? salaryInformation.salaryStructure?.id
                : (salaryInformation.salaryStructure as string | undefined));

        if (!salaryStructureIdForPayload) {
            toast.error("Salary structure is required");
            return;
        }

        const updatePayload = {
            userId: employee?.user?.id,
            salaryInformation: {
                ...salaryInformation,
                salaryStructure: salaryStructureIdForPayload,
            },
            organization: user?.organization?.id as string,
        };

        const filteredPayload = removeEmptyKeysValues(updatePayload as IUpdate);

        try {
            if (!hasPermission('profiles', 'createAndUpdate')) {
                return;
            }
            setLoading(true);
            await create<IUpdate, IEmployee>('profiles/createAndUpdate', filteredPayload);
            toast.success('Salary details updated successfully');
            if (refetch) {
                await refetch();
            }
            onDialogChange(dialogKey, false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <CustomDialog
            title="Edit Salary Details"
            className="max-h-[80vh] max-w-xl overflow-auto no-scrollbar"
            dialogKey={dialogKey}
        >
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit, (errors) => {
                        console.log(errors);
                        toast.error('Please check all required fields');
                    })}
                    className="space-y-6"
                    noValidate
                >
                    <div className="grid mt-4">
                        <div className="relative">
                            <SelectField
                                control={form.control}
                                name="salaryStructure"
                                label="Salary Structure"
                                options={
                                    salaryStructures.map(structure => ({
                                        label: structure.name || 'Unnamed Structure',
                                        value: structure.id || '',
                                    })) || []
                                }
                                placeholder="Select salary structure"
                            />
                            {isLoadingStructures && (
                                <div className="absolute right-8 top-9">
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                </div>
                            )}
                        </div>

                        <TextField
                            control={form.control}
                            name="grossSalary"
                            label="Total Salary"
                            type="number"
                            placeholder="Enter total salary"
                        />
                    </div>

                    {selectedStructure && (
                        <div className="space-y-4">
                            <Typography variant="body" className="font-semibold">{selectedStructure.name} Details</Typography>

                            {components?.filter(c => c.componentType === 'addition').length > 0 && (
                                <Typography variant="body-small" className="font-semibold">Additions</Typography>
                            )}
                            {components?.filter(c => c.componentType === 'addition').map((component, index) => (
                                <div key={index + 'a'} className="flex justify-between">
                                    <Typography variant="body-small">
                                        {component.componentName} {component.valueType === 'percentage' ? `(${component.value}%)` : '(fixed)'}
                                    </Typography>
                                    <Typography variant="body-small">
                                        ₹ {Number(component.amount || 0).toFixed(2)}
                                    </Typography>
                                </div>
                            ))}

                            {components?.filter(c => c.componentType === 'subtraction').length > 0 && (
                                <Typography variant="body-small" className='font-semibold'>Deductions</Typography>
                            )}
                            {components?.filter(c => c.componentType === 'subtraction').map((component, index) => (
                                <div key={index + 'd'} className="flex justify-between">
                                    <Typography variant="body-small">
                                        {component.componentName} {component.valueType === 'percentage' ? `(${component.value}%)` : '(fixed)'}
                                    </Typography>
                                    <Typography variant="body-small">
                                        ₹ {Number(component.amount || 0).toFixed(2)}
                                    </Typography>
                                </div>
                            ))}

                            <div className="flex justify-between">
                                <Typography variant="body" className='font-semibold'>Net Amount</Typography>
                                <Typography variant="body" className='font-semibold'>
                                    ₹ {(Number(grossSalary || 0) - (components?.filter(c => c.componentType === 'subtraction').reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0)).toFixed(2)}
                                </Typography>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-center pt-4">
                        <LoadingButton
                            type="submit"
                            isLoading={loading}
                            className="font-bold"
                        >
                            Continue
                        </LoadingButton>
                    </div>
                </form>
            </Form>
        </CustomDialog>
    );
};

export default EditSalaryDetail;