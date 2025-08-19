import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { search } from '@/http/generic-api';
import { useApplicationsStore, useAssetsStore, useDialogStore, useRoundStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEditRounds from './add-edit-interview-rounds';
import DeleteRounds from './delete-interview-rounds';
import { InterviewRoundsResponse } from '@/types/applications';

const Rounds = ({ id }: { id: string }) => {
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useRoundStore();
  const { hasPermission } = useUserPermissionsStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();

  const fetch = async () => {
    try {
    //   if (!hasPermission('applications', 'searchInterviewRound')) {
    //     return;
    //   }
      setLoading(true);
      
      const response = await search<InterviewRoundsResponse>(`applications/${id}/rounds`, {
        pageNo,
        pageSize,
        query: { applicationId: id },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Unable to get Employee');
    } finally {
      setLoading(false);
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
        <div className="flex items-center">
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

        {!requestLoading ? (
             <Fragment>
               <div
                 className={cn(
                   'bg-white h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-183px)]',
                   expanded ? '' : '',
                 )}
               >
                 <table className="md:w-full w-max text-left">
                   <thead className="text-[#a9abac] text-xs">
                     <tr className="h-12 border-b">
                       {/* {hasPermission('applications', 'bulkDelete') && (
                         <th className="pl-5 font-thin">
                           <MultiSelectCheckbox
                             checked={multiSelect.isAllSelected}
                             onCheckedChange={multiSelect.toggleAll}
                           />
                         </th>
                       )} */}
                       
                       <th className="pl-6 p-2 font-thin">Round Name</th>
                       <th className="p-2 font-thin">Type</th>
                       <th className="p-2 font-thin">Interviewer</th>
                       <th className="p-2 font-thin">Applied Date</th>
                       <th className="p-2 font-thin">Scheduled At</th>
                       <th className="p-2 font-thin">Status</th>
                       {/* {hasAnyActionPermission && ( */}
                         <th align="right" className="pr-6 p-2 font-thin">
                           Actions
                         </th>
                       {/* )} */}
                     </tr>
                   </thead>
                   <tbody>
                     {entities?.map((item) => (
                       <tr key={item.id} className="hover:bg-[#F2F2F2]">
                         {/* {hasPermission('applications', 'bulkDelete') && (
                           <td className="pl-5 p-2">
                             <MultiSelectCheckbox
                               checked={multiSelect.isSelected(item)}
                               onCheckedChange={() => multiSelect.toggleItem(item)}
                             />
                           </td>
                         )} */}
                         <td className="p-2 pl-6">
                           <Typography variant="table">{item?.roundName || '--'}</Typography>
                         </td>
                         <td className="p-2">
                           <Typography variant="table">{item?.type || '--'}</Typography>
                         </td>
                         <td className="p-2">
                           <Typography variant="table">{item?.interviewer?.fullName || '--'}</Typography>
                         </td>
                         <td className="flex items-center gap-2 p-2">
                           <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                           <Typography variant="table" className="pt-1">
                             {dateUtil(item?.scheduledAt).format('dd-MM-yyyy')}
                           </Typography>
                         </td>
                         <td className="p-2">
                           <Typography variant="table"> {item?.status || '--'}</Typography>
                         </td>
                         {/* {hasAnyActionPermission && ( */}
                           <td align="right" className="p-2 pr-6 text-end">
                             <div className="flex gap-2 justify-end">
                               {/* {hasPermission('applications', 'updateInterviewRound') && ( */}
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            onClick={() => onDialogChange('add-edit-Rounds', true, item)}
                          >
                            <Edit size={16} />
                          </Button>
                        {/* // )} */}
                        {/* {hasPermission('applications', 'deleteInterviewRound') && ( */}
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('delete-rounds', true, { id: item.id })}
                          >
                            <Trash size={16} />
                          </Button>
                        {/* )} */}
                             </div>
                             {/* // )} */}
                           </td>
                         {/* )} */}
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </Fragment>
           ) : (
             <Loader />
           )}

    
      <DeleteRounds refetch={fetch} dialogKey="delete-rounds" />
      <AddEditRounds refetch={fetch} dialogKey="add-edit-Rounds" />
    </Fragment>
  );
};

export default Rounds;
