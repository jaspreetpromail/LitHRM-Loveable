import { get, search } from '@/http/generic-api';
import { usePoliciesStore, useSidebarStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import cn from '@/utils/cn';
import { useEffect } from 'react';

const Leave = () => {
  const { expanded } = useSidebarStore();
  const { entities, setEntities, filters } = usePoliciesStore();
  console.log(entities)
  const fetchPolicy = async () => {
    const id = '67a3533b540856dc5e528b9e';
    try {
      const response = await get<any>('policies', {
        id,
        serverPageInput: { serverPaging: false, query: { ...filters } },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  useEffect(() => {
    fetchPolicy();
  });

  return (
    <div
      className={cn(
        'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
        expanded ? 'w-[calc(100dvw-360px)]' : 'w-[calc(100dvw-129px)]',
      )}
    >
      <div className="flex justify-center pt-10">Content for HR</div>
    </div>
  );
};
export default Leave;
