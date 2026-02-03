import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form } from '@/components/ui/form';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import SelectField from '@/components/form/select-field';
import { ISalaryComponent, ISalaryStructure } from '@/types/salary-structure';
import { useDialogStore, useSalaryStructureStore } from '@/stores';
import { search } from '@/http/generic-api';
import { toast } from 'react-hot-toast';
import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';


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
            order: z.number(),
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

const EditSalaryDetail: React.FC<EditSalaryDetailProps> = ({ dialogKey, initialData, isLoading }) => {
    const { entities: salaryStructures, setEntities } = useSalaryStructureStore();
    const [isLoadingStructures, setIsLoadingStructures] = useState(false);
    const { onDialogChange } = useDialogStore();
    const [loading, setLoading] = useState(false);

    const form = useForm<SalaryDetailForm>({
        resolver: zodResolver(salaryDetailSchema),
        defaultValues: {
            grossSalary: initialData?.grossSalary || 0,
            salaryStructure:
                typeof initialData?.salaryStructure === 'string'
                    ? initialData.salaryStructure
                    : initialData?.salaryStructure?.id || '',
            components: initialData?.components || [],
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
                return { ...comp, amount };
            });

            if (JSON.stringify(updated) !== JSON.stringify(currentComponents)) {
                form.setValue('components', updated);
            }
        }
    }, [grossSalary, form]);

    const onSubmit: SubmitHandler<SalaryDetailForm> = (values) => {
        console.log(values);
        onDialogChange(dialogKey, false);
    };

    return (
        <CustomDialog
            title="Edit Salary Details"
            className="max-h-[80vh] max-w-xl overflow-auto no-scrollbar"
            dialogKey={dialogKey}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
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
                            <Typography variant="h4">{selectedStructure.name} Details</Typography>

                            {components?.filter(c => c.componentType === 'addition').length > 0 && (
                                <Typography variant="h5">Additions</Typography>
                            )}
                            {components?.filter(c => c.componentType === 'addition').map((component, index) => (
                                <div key={index + 'a'} className="flex justify-between">
                                    <Typography variant="body">
                                        {component.componentName} {component.valueType === 'percentage' ? `(${component.value}%)` : '(fixed)'}
                                    </Typography>
                                    <Typography variant="body">
                                        ₹ {Number(component.amount || 0).toFixed(2)}
                                    </Typography>
                                </div>
                            ))}

                            {components?.filter(c => c.componentType === 'subtraction').length > 0 && (
                                <Typography variant="h5">Deductions</Typography>
                            )}
                            {components?.filter(c => c.componentType === 'subtraction').map((component, index) => (
                                <div key={index + 'd'} className="flex justify-between">
                                    <Typography variant="body">
                                        {component.componentName} {component.valueType === 'percentage' ? `(${component.value}%)` : '(fixed)'}
                                    </Typography>
                                    <Typography variant="body">
                                        ₹ {Number(component.amount || 0).toFixed(2)}
                                    </Typography>
                                </div>
                            ))}

                            <div className="flex justify-between">
                                <Typography variant="h5">Net Amount</Typography>
                                <Typography variant="h5">
                                    ₹ {(Number(grossSalary || 0) - (components?.filter(c => c.componentType === 'subtraction').reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0)).toFixed(2)}
                                </Typography>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-center pt-4">
                        <LoadingButton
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