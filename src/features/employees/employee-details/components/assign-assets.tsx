import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRAssets } from '@/types/assets-access';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Typography } from '@/components/common/typography';
import cn from '@/utils/cn';
import { Switch } from '@/components/ui/switch';

interface AssignAssetsProps {
    dialogKey: string;
    refetch: () => void;
}

const Schema = z.object({
    search: z.string().optional(),
    title: z.string().optional(),
    type: z.string().optional(),
    description: z.string().optional(),
});

export type AssignAssetsInput = z.TypeOf<typeof Schema>;

const AssignAssets: React.FC<AssignAssetsProps> = ({ dialogKey, refetch }) => {
    const { id } = useParams();
    const [loading, setLoading] = useState(false);
    const { onDialogChange, data } = useDialogStore();
    const isEditTrue = Object.keys(data || {}).length > 0;
    const { hasPermission } = useUserPermissionsStore();
    const [assetsList, setAssetsList] = useState<IRAssets[]>([]);
    const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
    const [showAssigned, setShowAssigned] = useState<boolean>(false);

    const form = useForm<AssignAssetsInput>({
        resolver: zodResolver(Schema),
        defaultValues: {
            search: '',
            title: '',
            type: '',
            description: '',
        },
    });

    const searchTerm = form.watch('search');

    const fetchAssets = async (includeAssigned: boolean = false) => {
        try {
            const query = includeAssigned ? { type: 'assets' } : { type: 'assets', isAssigned: 'false' };

            const response = await search<IRAssets>('assetDetails', { query });
            if (response?.items) {
                setAssetsList(response.items);
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        }
    };

    useEffect(() => {
        fetchAssets(showAssigned);
    }, [showAssigned]);

    const onSubmit: SubmitHandler<AssignAssetsInput> = async () => {
        if (selectedAssetIds.length === 0) {
            toast.error('Please select at least one asset.');
            return;
        }

        if (!id) return;

        try {
            if (!hasPermission('assetDetails', 'update')) {
                toast.error('You do not have permission to assign assets.');
                return;
            }
            setLoading(true);

            const promises = selectedAssetIds.map(assetId =>
                update('assetDetails', `${assetId}/assign/to/employee`, { employeeId: id })
            );

            await Promise.all(promises);

            toast.success(`${selectedAssetIds.length} asset(s) assigned successfully!`);
            onDialogChange(dialogKey, false);
            form.reset();
            setSelectedAssetIds([]);
            refetch();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    const filteredAssets = assetsList.filter(
        (asset) =>
            asset.title.toLowerCase().includes((searchTerm || '').toLowerCase()) ||
            (asset.serialNumber && asset.serialNumber.toLowerCase().includes((searchTerm || '').toLowerCase())),
    );

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const allIds = filteredAssets.map(asset => asset.id);
            setSelectedAssetIds(allIds);
        } else {
            setSelectedAssetIds([]);
        }
    };

    const isAllSelected = filteredAssets.length > 0 && selectedAssetIds.length === filteredAssets.length;

    return (
        <CustomDialog
            title={isEditTrue ? 'Edit Assets Allocation' : 'Assign Assets'}
            className="w-[95vw] max-w-[800px] rounded-lg"
            dialogKey={dialogKey}
        >
            <div className="max-h-[80vh] overflow-y-auto pt-2">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="space-y-4">
                            <TextField
                                label="Search Asset"
                                name="search"
                                control={form.control}
                                placeholder="Search by title or serial number..."
                            />
                                <div className="flex items-center gap-2">
                                    <Typography variant="table" className='font-medium text-black'>Show All Assets</Typography>
                                    <Switch checked={showAssigned} onCheckedChange={setShowAssigned} />
                            </div>
                        </div>
                        <div className="mt-4 border rounded-md overflow-hidden">
                            <Table>
                                <TableHead>
                                    <TableRow className="text-xs border-b h-12 bg-gray-50">
                                        <TableHeader className="w-12 pl-4">Select</TableHeader>
                                        <TableHeader className="min-w-28 pl-4">Title</TableHeader>
                                        <TableHeader className="min-w-32 pl-4">Type</TableHeader>
                                        <TableHeader className="min-w-32 pl-4">Description</TableHeader>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredAssets.length > 0 ? (
                                        filteredAssets.map((item) => (
                                            <TableRow key={item.id} className="hover:bg-gray-50">
                                                <TableData className="pl-4">
                                                    <Checkbox
                                                        checked={selectedAssetIds.includes(item.id)}
                                                        onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                setSelectedAssetIds([...selectedAssetIds, item.id]);
                                                            } else {
                                                                setSelectedAssetIds(selectedAssetIds.filter(id => id !== item.id));
                                                            }
                                                        }}
                                                    />
                                                </TableData>
                                                <TableData className="pl-4">
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <div className="truncate max-w-[200px] cursor-pointer flex items-center gap-1">
                                                                    <Typography variant="table" className="font-semibold">
                                                                        {item.title || '--'}
                                                                    </Typography>
                                                                    <Typography variant="table">/</Typography>
                                                                    <Typography variant="table">
                                                                        {item.serialNumber ? item.serialNumber : '--'}
                                                                    </Typography>
                                                                </div>
                                                            </TooltipTrigger>
                                                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                                                                <Typography variant="small" className="text-gray-700">
                                                                    {item.title || '--'} / {item.serialNumber ? item.serialNumber : '--'}
                                                                </Typography>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </TableData>
                                                <TableData className="pl-4">
                                                    <Typography
                                                        variant="table"
                                                        className={cn(
                                                            'px-3 py-1 text-xs items-center justify-center rounded-2xl capitalize transition-colors w-max',
                                                            {
                                                                'bg-gray-200 text-gray-500': item?.descriptionType === 'assets',
                                                                'bg-blue-100 text-blue-400': item?.descriptionType === 'access',
                                                            },
                                                        )}
                                                    >
                                                        {item.descriptionType
                                                            ? item.descriptionType.charAt(0).toUpperCase() + item.descriptionType.slice(1)
                                                            : '--'}
                                                    </Typography>
                                                </TableData>
                                                <TableData className="pl-4">
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <div className="truncate max-w-[200px] cursor-pointer text-xs text-gray-700">
                                                                    {item?.description ? (
                                                                        <span dangerouslySetInnerHTML={{ __html: item.description }} />
                                                                    ) : (
                                                                        '--'
                                                                    )}
                                                                </div>
                                                            </TooltipTrigger>
                                                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                                                                {item?.description ? (
                                                                    <div
                                                                        className="text-gray-700 text-sm"
                                                                        dangerouslySetInnerHTML={{ __html: item.description }}
                                                                    />
                                                                ) : (
                                                                    <Typography variant="small" className="text-gray-700">
                                                                        '--'
                                                                    </Typography>
                                                                )}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </TableData>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableData colSpan={4} className="h-24 text-center">
                                                <Typography variant="small">No unassigned assets found.</Typography>
                                            </TableData>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex justify-center ml-1 gap-3 mt-4">
                            <LoadingButton isLoading={loading} className="py-2 px-8 font-bold">
                                Assign
                            </LoadingButton>
                        </div>
                    </form>
                </Form>
            </div>
        </CustomDialog>
    );
};

export default AssignAssets;
