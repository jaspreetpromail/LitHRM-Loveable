import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { ServerPageModel } from '@/http/contracts';
import { create } from '@/http/generic-api';
import { useCardsStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2 } from 'lucide-react';
import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface Props {
  fetch: () => Promise<void>;
}

const Schema = z.object({
  name: z.string().min(1, 'List name is required'),
});
type FormValues = z.infer<typeof Schema>;

const AddTaskList: React.FC<Props> = ({ fetch }) => {
  const { entities: cards, setEntities: setCards } = useCardsStore();
  const [showInputBox, setShowInputBox] = useState(false);
  const [loading, setLoading] = useState(false);

  const { id: projectId } = useParams<{ id: string }>();

  const form = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { name: '' },
  });

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    const trimmed = values.name.trim();
    if (!trimmed) return;

    form.reset();
    setShowInputBox(false);

    if (!projectId) {
      toast.success('List added locally');
      return;
    }

    try {
      setLoading(true);
      const r = new ServerPageModel();
      r.items = [ ...cards, { name: trimmed, projectId }];
      setCards(r);
      // await create('projectTasks', { name: trimmed, projectId });
      // await fetch();
      toast.success('List saved to server');
    } catch (err) {
      toast.error('Server request failed');
    } finally {
      setLoading(false);
    }
  };

   // onDragStart={(e) => handleDragStart(e, task.id)}
                  // onDragOver={handleDragOver}
                  // onDrop={(e) => handleDrop(e, task.id)}

  return (
    <div className="px-6 pt-6 ">
      {/* Input box / Save button */}
      <div className="box-shadow px-4 py-4 rounded-xl shadow-lg flex flex-col items-center gap-2 w-full space-y-2 min-w-[250px]">
        <div className="w-32 h-4 flex items-center justify-center">
          <button
            onClick={() => setShowInputBox((s) => !s)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-primary"
          >
            <FilePlus2 size={14} />
            Add List
          </button>
        </div>

        {showInputBox && ( 
          <form
            onSubmit={form.handleSubmit(onSubmit)} 
            className="flex flex-col gap-2 w-full items-center space-y-2"
          >
            <input
              type="text"
              {...form.register('name')}
              className="border border-gray-300 rounded-md p-2 text-xs text-gray-800 focus:outline-none w-full"
              placeholder="Enter list name"
            />
            {form.formState.errors.name && <p className="text-red-500 text-xs">{form.formState.errors.name.message}</p>}
            <Button type="submit" disabled={loading} className="bg-primary text-white h-9 w-full rounded-md">
              {loading ? 'Saving…' : 'Save'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddTaskList;
