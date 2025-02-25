import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import { create } from '@/http/generic-api';
import { useDialogStore, useValuesStore } from '@/stores';
import { IAddValue, IValue } from '@/types/employee';
import cn from '@/utils/cn';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddValueProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  ratingName: z.string().min(1, 'Rating name is required'),
  ratingValue: z.preprocess((val) => Number(val), z.number()),
});

export type ValueDetailsInput = z.TypeOf<typeof Schema>;

const AddValue: React.FC<AddValueProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [isEnabled, setIsEnabled] = useState(true);
  const { setFilters } = useValuesStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      ratingName: '',
      ratingValue: 0,
    },
  });

  const onSubmit: SubmitHandler<ValueDetailsInput> = async (values) => {
    const payload = {
      ratingName: values.ratingName,
      ratingValue: values.ratingValue,
    };

    await create<IAddValue, IValue>('ratingValues', payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  // const actionToggle = (value: string) => {
  //   setFilters({ status: value });
  //   setAction(value);
  // };

  // const setIsEnabled = ()=>{
  //   setIsEnabled((prevState) => !prevState);

  // }
  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Value</DialogTitle>
          {/* <div className="flex items-center gap-2">
            <Typography variant="small">Enable</Typography>
            <switch checked={isEnabled} onCheckedChange={setIsEnabled} />
          </div> */}
        </DialogHeader>
        {/* <div className="h-10 flex bg-white rounded-full relative p-1">
            <span
              className={cn(
                'h-8 z-5 absolute w-[20%] bg-blue-400 transition-all rounded-full',
                action !== 'actioned' ? '' : 'translate-x-full',
              )}
            ></span>
            <label className="pt-2 pl-5 flex z-20 text-sm w-[20%] justify-start items-start">
              <input
                onChange={() => actionToggle('pending')}
                type="radio"
                name="status"
                className=" border border-black"
                defaultChecked={action === 'pending'}
              />
              <span className={cn(' p-1 pl-2 transition-colors', action === 'pending' ? 'text-white' : 'text-gray-400', )}>
                
              </span>
            </label>
            <label className="flex text-sm w-[20%] justify-start items-start">
              <input
                onChange={() => actionToggle('actioned')}
                type="radio"
                name="status"
                className="hidden peer border border-black items-center p-2"
                defaultChecked={action === 'actioned'}
              />
              <span className={cn('p-1 pl-2 transition-colors', action === 'actioned' ? 'text-white' : 'text-gray-400',)}>
                Actioned
              </span>
            </label>
          </div> */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className="flex gap-4 w-full">
                <TextField
                  name="ratingName"
                  control={form.control}
                  type="text"
                  placeholder="select name"
                  disabled={!isEnabled}
                />
                <TextField
                  name="ratingValue"
                  control={form.control}
                  type="number"
                  placeholder="select value"
                  disabled={!isEnabled}
                />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddValue;
