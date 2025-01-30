import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';

const Relieving = () => {
  const { expanded } = useSidebarStore();

  return (
    <div
      className={cn(
        'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
        expanded ? 'w-[calc(100dvw-360px)]' : 'w-[calc(100dvw-129px)]',
      )}
    >

      <div className="flex justify-center pt-10">
        Content for Relieving
      </div>
    </div>
  );
};
export default Relieving;
