import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useDialogStore, useLeaveStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import CreateLeave from './components/create-leave';

const LeaveApply = () => {
  const { filters, setFilters } = useLeaveStore();
  const { action, setAction } = useActionStore();
  const { dialogs, onDialogChange } = useDialogStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const actionToggle = (value: string) => {
    setFilters({ status: value });
    setAction(value);
  };

  const createLeave = () => {
    onDialogChange('createLeave', true);
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Apply</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />

        <div className="w-full h-10 flex bg-white gap-1 rounded-full relative p-1">
          <span
            className={cn(
              'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
              action !== 'actioned' ? '' : 'translate-x-full',
            )}
          ></span>

          <label className="flex z-20 text-sm w-full justify-center items-center">
            <input
              onChange={() => actionToggle('pending')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'pending'}
            />
            <span className={cn('transition-colors', action === 'pending' ? 'text-white' : 'text-gray-400')}>
              Pending
            </span>
          </label>
          <label className="flex text-sm z-20 w-full justify-center items-center">
            <input
              onChange={() => actionToggle('actioned')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'actioned'}
            />
            <span className={cn(action === 'actioned' ? 'text-white' : 'text-gray-400', 'transition-colors')}>
              Actioned
            </span>
          </label>
        </div>

        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={createLeave}>
            Create leave
          </Button>
        </div>
      </div>
      <CreateLeave dialogKey="createLeave" />
    </Fragment>
  );
};
export default LeaveApply;
