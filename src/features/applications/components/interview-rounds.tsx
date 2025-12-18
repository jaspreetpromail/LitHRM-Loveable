import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { search } from '@/http/generic-api';
import { useDialogStore, useRoundStore } from '@/stores';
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
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities: items, setEntities, pageNo, pageSize } = useRoundStore();
  const { hasPermission } = useUserPermissionsStore();

  // const [requestLoading, setRequestLoading] = useState<boolean>(false);
  // const multiSelect = useMultiSelect(items);

  // const deleteSelectedItems = async () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No applications selected');
  //     return;
  //   }
  //   const Ids = multiSelect.getSelectedKeys() as string[];

  //   try {
  //     if (!hasPermission('applications', 'bulkDelete')) {
  //       return;
  //     }
  //     setLoading(true);
  //     const response = await removeBulk('applications/bulk/delete', { ids: Ids });

  //     if (response) {
  //       toast.success('Selected applications deleted successfully');
  //       multiSelect.clearSelection();
  //       fetch();
  //     }
  //   } catch (error) {
  //     toast.error('Failed to delete applications');
  //     console.error(error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetch = async () => {
    try {
      if (!hasPermission('applications', 'roundsList')) {
        return;
      }
      setLoading(true);
      const response = await search<InterviewRounds>(`applications/${id}/rounds`, {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  // const handleMarkDone = async (roundId: string, item: InterviewRounds) => {
  //   try {
  //     if (!hasPermission('applications', 'updateInterviewRound')) {
  //       return;
  //     }
  //     setRequestLoading(true);
  //     await update('applications', `${id}/${roundId}`, { markDone: true });
  //     toast.success('Round marked as completed');
  //     fetch();
  //   } catch (error) {
  //     toast.error('Failed to mark round as completed');
  //   } finally {
  //     setRequestLoading(false);
  //   }
  // };

  useEffect(() => {
    if (id) {
      fetch();
    }
  }, []);

  const hasAnyActionPermission =
    hasPermission('applications', 'updateInterviewRound') ||
    hasPermission('applications', 'deleteInterviewRound') ||
    hasPermission('applications', 'giveFeedbackOfRound');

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
        {hasPermission('applications', 'createInterviewRound') && (
          <Button className="rounded-md mb-2" onClick={() => onDialogChange('add-edit-Rounds', true)}>
            Add Rounds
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
        ) : items && items.length > 0 ? (
          <Table className={cn('w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHeader>
              <TableRow>
                {/* {hasPermission('applications', 'bulkDelete') && (
                  <TableHead className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHead>
                )} */}
                <TableHead>Round Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Interviewer</TableHead>
                <TableHead>Scheduled At</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rating</TableHead>
                {hasAnyActionPermission && <TableHead className="text-end pr-4">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length > 0 &&
                items.map((item) => (
                  <>
                    <TableRow key={item?.id}>
                      {/* {hasPermission('applications', 'bulkDelete') && (
                        <TableCell className="pl-5 p-2">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableCell>
                      )} */}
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
                        <div className="flex gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">
                            {item.scheduledAt ? dateUtil(item.scheduledAt).format('dd-MM-yyyy') : 'N/a'}
                          </Typography>
                        </div>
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
                      {hasAnyActionPermission && (
                        <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                          {hasPermission('applications', 'giveFeedbackOfRound') && (
                            <Button size={'sm'} onClick={() => onDialogChange('add-edit-feedback', true, item)}>
                              Feedback
                            </Button>
                          )}
                          {/* {hasPermission('applications', 'updateInterviewRound') && item.status !== 'true' && (
                            <Button size="sm" onClick={() => handleMarkDone(item.id, item)}>
                              Mark Done
                            </Button>
                          )} */}
                          {hasPermission('applications', 'updateInterviewRound') && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              onClick={() => onDialogChange('add-edit-Rounds', true, item)}
                            >
                              <Edit size={16} />
                            </Button>
                          )}
                          {hasPermission('applications', 'deleteInterviewRound') && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              className="border-red-500 text-red-500"
                              onClick={() => onDialogChange('delete-rounds', true, { id: item.id })}
                            >
                              <Trash size={16} />
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  </>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex justify-center items-center h-16">
            <EntitiesNotFound name="Interview Rounds" />
          </div>
        )}
      </div>
      {dialogs['add-edit-feedback'] && <AddEditFeedback refetch={fetch} dialogKey="add-edit-feedback" />}
      {dialogs['delete-rounds'] && <DeleteRounds refetch={fetch} dialogKey="delete-rounds" />}
      {dialogs['add-edit-Rounds'] && <AddEditRounds refetch={fetch} dialogKey="add-edit-Rounds" />}
    </Fragment>
  );
};

export default Rounds;
