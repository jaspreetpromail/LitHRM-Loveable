import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { useDialogStore, useIncentivesStore } from '@/stores';
import cn from '@/utils/cn';
import { Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import AddEditIncentive from './add-edit-incentive';
import { Edit } from 'lucide-react';
import DeleteIncentive from './delete-incentive';

export interface IAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
}

const Incentives = ({ id }: { id: string }) => {
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useIncentivesStore();

  const incentivesItem = [
    {
      id: '1',
      date: '15-01-2025',
      amount: '1000 USD',
    },
    {
      id: '2',
      date: '10-03-2025',
      amount: '2500 USD',
    },
    {
      id: '3',
      date: '01-04-2025',
      amount: '500 USD',
    },
  ];

  const fetch = () => {};

//   useEffect(() => {
//       if (data) {
//         form.reset({
//           date: data.date || '',
//           amount: data.amount,
//         });
//       }
//     }, [data]);
  

  return (
    <Fragment>
      <div className="flex gap-4 px-5 justify-between items-center mt-8 border p-6">
        <div className="flex items-center">
          <div className="flex items-center">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <div className="bg-primary h-[1px] w-3" />
          </div>
          <Typography variant="body" className="font-medium">
            Incentives
          </Typography>
        </div>
        <Button className="rounded-md" onClick={() => onDialogChange('add-edit-incentive', true)}>
          Add Incentives
        </Button>
      </div>
      <div className="bg-white rounded-xl px-3">
        {loading ? (
          <TableRow>
            <TableCell colSpan={6} className="font-medium h-96">
              <Loader />
            </TableCell>
          </TableRow>
        ) : incentivesItem && incentivesItem.length > 0 ? (
          <Table className={cn('w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ammount</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incentivesItem.length > 0 &&
                incentivesItem.map((item) => (
                  <>
                    <TableRow key={item?.id}>
                      <TableCell className="text-xs py-3">{item.date || 'N/a'}</TableCell>
                      <TableCell className="text-xs py-3">{item.amount || 'N/a'}</TableCell>

                      <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="box-shadow"
                          onClick={() => onDialogChange('add-edit-incentive', true, { item })}
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('delete-incentive', true, { id: item.id })}
                        >
                          <Trash size={16} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  </>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex justify-center items-center h-96">
            <EntitiesNotFound name="Documents" />
          </div>
        )}
      </div>
      <DeleteIncentive refetch={fetch} dialogKey='delete-incentive'/>
      <AddEditIncentive refetch={fetch} dialogKey="add-edit-incentive" />
    </Fragment>
  );
};

export default Incentives;
