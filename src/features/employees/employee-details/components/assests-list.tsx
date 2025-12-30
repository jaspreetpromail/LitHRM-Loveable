import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { search } from '@/http/generic-api';
import { useAssetsStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRAssets } from '@/types/assets-access';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEditAssetAllocation from './add-edit-assests';
import DeleteAssets from './delete-assets';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import UnassignedAssets from './delete-assets';

export interface IAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
}

const Assets = ({ id }: { id: string }) => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useAssetsStore();
  const { hasPermission } = useUserPermissionsStore();

  const fetch = async () => {
    try {
      if (!hasPermission('assetDetails', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IRAssets>('assetDetails', {
        pageNo,
        pageSize,
        query: { employeeId: id },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetch();
    }
  }, []);

  return (
    <Fragment>
      <div className="flex flex-col md:flex-row gap-4 px-5 justify-between items-center">
        <div className="flex items-center">
          <div className="flex items-center">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <div className="bg-primary h-[1px] w-3" />
          </div>
          <Typography variant="body" className="font-medium">
            Assets
          </Typography>
        </div>
        {hasPermission('assetDetails', 'create') && (
          <Button className="rounded-md mb-2" onClick={() => onDialogChange('add-assets', true)}>
            Add Assets
          </Button>
        )}
      </div>
      <div className="bg-white rounded-xl px-3">
        {loading ? (
          <TableRow>
            <TableCell colSpan={6} className="font-medium h-96">
              <Loader />
            </TableCell>
          </TableRow>
        ) : entities && entities.length > 0 ? (
          <Table className={cn('w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="pl-6">Type</TableHead>
                <TableHead className="items-center justify-center">Description</TableHead>
                <TableHead>Assigned At</TableHead>
                <TableHead className="pl-6"></TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length > 0 &&
                entities.map((item) => (
                  <>
                    <TableRow key={item?.id}>
                      <TableCell className="ttruncate max-w-[160px] cursor-pointer flex items-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate max-w-[160px] cursor-pointer flex items-center gap-1">
                                <Typography variant="table" className="font-semibold">
                                  {item.title || 'N/A'}
                                </Typography>
                                <Typography variant="table">/</Typography>
                                <Typography variant="table">{item.serialNumber ? item.serialNumber : '--'}</Typography>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                              <Typography variant="small" className="text-gray-700">
                                {item.title || 'N/A'} / {item.serialNumber ? item.serialNumber : '--'}
                              </Typography>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>

                      <TableCell className="text-xs py-3">
                        <Typography
                          variant="table"
                          className={cn(
                            'px-3 py-1 m-3 text-xs items-center justify-center rounded-2xl capitalize transition-colors',
                            {
                              'bg-gray-200 text-gray-500 hover:bg-gray-200 box-shadow':
                                item?.descriptionType === 'assets',
                              'bg-blue-100 text-blue-400 hover:bg-blue-200 box-shadow':
                                item?.descriptionType === 'access',
                            },
                          )}
                        >
                          {item.descriptionType
                            ? item.descriptionType.charAt(0).toUpperCase() + item.descriptionType.slice(1)
                            : 'N/a'}
                        </Typography>
                      </TableCell>

                      <TableCell className="text-xs py-3">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate w-40 cursor-pointer">
                                {item?.description ? (
                                  <span dangerouslySetInnerHTML={{ __html: item.description }} />
                                ) : (
                                  'N/A'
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
                                  N/A
                                </Typography>
                              )}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>

                      <TableCell className="text-xs py-3">
                        {item.createdAt ? dateUtil(item.createdAt).format('dd-MM-yyyy') : 'N/a'}
                      </TableCell>

                      <TableCell className="text-xs py-3">
                        {hasPermission('assetDetails', 'removeEmployeeFromAsset') && (
                          <div
                            onClick={() => onDialogChange('delete-assets', true, { id: item.id, employeeId: id })}
                            className="flex items-center justify-center"
                          >
                            <Typography
                              variant="table"
                              className="bg-red-100 text-red-500 py-2 px-3 box-shadow rounded-full items-center justify-center"
                            >
                              Unassigned
                            </Typography>
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                        {hasPermission('assetDetails', 'update') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            onClick={() => onDialogChange('add-assets', true, item)}
                          >
                            <Edit size={16} />
                          </Button>
                        )}
                        {/* {hasPermission('assetDetails', 'removeEmployeeFromAsset') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('delete-assets', true, { id: item.id, employeeId: id })}
                          >
                            <Trash size={16} />
                          </Button>
                        )} */}
                      </TableCell>
                    </TableRow>
                  </>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex justify-center items-center h-full">
            <EntitiesNotFound name="Assets" />
          </div>
        )}
      </div>
      {dialogs['delete-assets'] && <UnassignedAssets refetch={fetch} dialogKey="delete-assets" />}
      {dialogs['add-assets'] && <AddEditAssetAllocation dialogKey="add-assets" refetch={fetch} />}
    </Fragment>
  );
};

export default Assets;
