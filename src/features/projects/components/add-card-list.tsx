import { Button } from '@/components/ui/button';
import { create, update } from '@/http/generic-api';
import { useDialogStore, useTaskStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2 } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface Props {
  listId?: string;
  fetch: () => Promise<void>;
}

const Schema = z.object({
  name: z.string().min(1, 'List name is required'),
});

type FormValues = z.infer<typeof Schema>;

const AddTaskList: React.FC<Props> = ({ fetch }) => {
  const [showInputBox, setShowInputBox] = useState(false);
  const [loading, setLoading] = useState(false);
  const { id: projectId } = useParams<{ id: string }>();
  const { entities: projectTasks } = useTaskStore();
  const { data } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { name: '' },
  });

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    const name = values.name.trim();
    if (!name) return;

    form.reset();
    setShowInputBox(false);

    if (!projectId) {
      toast.success('List');
      return;
    }

    try {
      if (!hasPermission('cardLists', 'create')) {
        return;
      }
      setLoading(true);
      await create<any, any>('cardLists', { name, projectId });
      fetch();
      toast.success('List saved to server');
    } catch {
      toast.error('Server request failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => form.reset();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  const capitalized = value.charAt(0).toUpperCase() + value.slice(1);
  form.setValue('name', capitalized);
};


  return (
    <div className="px-6 pt-6">
      <div className="box-shadow px-4 py-4 rounded-xl shadow-lg flex flex-col items-center gap-2 w-full space-y-2 min-w-[270px]">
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-2 w-full items-center space-y-2">
            <input
              type="text"
              {...form.register('name')}
              onChange={handleChange}
              className="border border-gray-300 rounded-md p-3 text-xs text-gray-800 focus:outline-none w-full"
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
