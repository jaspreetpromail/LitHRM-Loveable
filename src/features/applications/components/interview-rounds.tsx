import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { search, update } from '@/http/generic-api';
import { useDialogStore, useRoundStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { InterviewRounds } from '@/types/applications';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEditFeedback from './add-edit feedback';
import AddEditRounds from './add-edit-interview-rounds';
import DeleteRounds from './delete-interview-rounds';
import FeedbackRating from './feedback-rating';

const Rounds = ({ id }: { id: string }) => {
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useRoundStore();
  const { hasPermission } = useUserPermissionsStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();

  const fetch = async () => {
    try {
      setLoading(true);

      const response = await search<InterviewRounds>(`applications/${id}/rounds`, {
        pageNo,
        pageSize,
        // query: { applicationId: id },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Unable to get Employee');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkDone = async (roundId: string, item: InterviewRounds) => {
    try {
      setRequestLoading(true);
      await update('applications', `${id}/${roundId}`, { markDone: "true" });
      toast.success('Round marked as completed');
      fetch();
    } catch (error) {
      toast.error('Failed to mark round as completed');
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetch();
    }
  }, []);

  const hasAnyActionPermission = hasPermission('applications', 'update') || hasPermission('applications', 'delete');

  return (
    <Fragment>
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex items-center mb-6">
          <div className="flex items-center">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <div className="bg-primary h-[1px] w-3" />
          </div>
          <Typography variant="body" className="font-medium">
            Interview Rounds
          </Typography>
        </div>
        {/* {hasPermission('assetDetails', 'create') && ( */}
        <Button className="rounded-md mb-2" onClick={() => onDialogChange('add-edit-Rounds', true)}>
          Add Rounds
        </Button>
        {/* )} */}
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
                <TableHead>Round Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Interviewer</TableHead>
                <TableHead>Scheduled At</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="text-end pr-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length > 0 &&
                entities.map((item) => (
                  <>
                    <TableRow key={item?.id}>
                      <TableCell className="text-xs py-3">
                        <Typography variant="table">{item?.roundName}</Typography>
                      </TableCell>
                      <TableCell className="text-xs py-3">
                        <Typography variant="table">{item?.type}</Typography>
                      </TableCell>
                      <TableCell className="text-xs py-3">
                        <Typography variant="table">{item?.interviewer?.fullName}</Typography>
                      </TableCell>
                      <TableCell className="text-xs py-3">
                        {item.scheduledAt ? dateUtil(item.scheduledAt).format('dd-MM-yyyy') : 'N/a'}
                      </TableCell>
                      <TableCell className="text-xs py-3">
                        <Typography
                          variant="table"
                          className={`py-1 rounded-full px-3 text-center ${
                            item?.status === 'completed'
                              ? 'bg-green-100 text-green-500'
                              : item?.status === 'skipped'
                                ? 'bg-red-100 text-red-500'
                                : item?.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-500'
                                  : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {item?.status || '--'}
                        </Typography>{' '}
                      </TableCell>
                      <TableCell className="text-xs py-3">
                        {item.status === 'completed' ? (
                          item.rating ? (
                            <FeedbackRating value={item.rating} />
                          ) : (
                            <span>No Rating</span>
                          )
                        ) : (
                          '-'
                        )}
                      </TableCell>

                      <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                        <Button
                          size={'sm'}
                          onClick={() => onDialogChange('add-edit-feedback', true, { ...item, readOnly: false })}
                        >
                          Feedback
                        </Button>
                        {item.status !== 'true' && (
                          <Button size="sm" onClick={() => handleMarkDone(item.id, item)} disabled={requestLoading}>
                            Mark Done
                          </Button>
                        )}
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          onClick={() => onDialogChange('add-edit-Rounds', true, item)}
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-red-500 text-red-500"
                          onClick={() => onDialogChange('delete-rounds', true, { id: item.id })}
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
          <div className="flex justify-center items-center h-16">
            <EntitiesNotFound name="Assets" />
          </div>
        )}
      </div>
      <AddEditFeedback refetch={fetch} dialogKey="add-edit-feedback" />
      <DeleteRounds refetch={fetch} dialogKey="delete-rounds" />
      <AddEditRounds refetch={fetch} dialogKey="add-edit-Rounds" />
    </Fragment>
  );
};

export default Rounds;
