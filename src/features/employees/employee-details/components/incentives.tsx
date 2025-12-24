import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { search } from '@/http/generic-api';
import { useDialogStore, useIncentivesStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEditIncentive from './add-edit-incentive';
import DeleteIncentive from './delete-incentive';

export interface IAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
}

const Incentives = ({ id }: { id: string }) => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useIncentivesStore();
  const { hasPermission } = useUserPermissionsStore();

  const fetch = async () => {
    try {
      if (!hasPermission('incentives', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<any>('incentives', {
        pageNo,
        pageSize,
        query: { employeeId: id },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Unable get Incentive');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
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
            Incentives
          </Typography>
        </div>
        {hasPermission('incentives', 'create') && (
          <Button className="rounded-md" onClick={() => onDialogChange('add-edit-incentive', true, { id: id })}>
            Add Incentives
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
                <TableHead>Date</TableHead>
                <TableHead>Incentive</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length > 0 &&
                entities.map((item) => (
                  <>
                    <TableRow key={item?.id}>
                      <TableCell className="text-xs py-3">
                        {item.date ? dateUtil(item.date).format('dd-MM-yyyy') : 'N/a'}
                      </TableCell>
                      <TableCell className="text-xs py-3">{item.incentive || 'N/a'}</TableCell>

                      <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                        {hasPermission('incentives', 'update') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="box-shadow"
                            onClick={() => onDialogChange('add-edit-incentive', true, { item })}
                          >
                            <Edit size={16} />
                          </Button>
                        )}
                        {hasPermission('incentives', 'delete') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('delete-incentive', true, { id: item.id })}
                          >
                            <Trash size={16} />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  </>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex justify-center items-center h-full overflow-auto no-scrollbar">
            <EntitiesNotFound name="Incentives" />
          </div>
        )}
      </div>
      {dialogs['delete-incentive'] && <DeleteIncentive refetch={fetch} dialogKey="delete-incentive" />}
      {dialogs['add-edit-incentive'] && <AddEditIncentive refetch={fetch} dialogKey="add-edit-incentive" />}
    </Fragment>
  );
};

export default Incentives;
