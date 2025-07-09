import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { create, update } from '@/http/generic-api';
import { useDialogStore, useTaskStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus, FilePlus2, Trash, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { z } from 'zod';

interface Task {
  id: string;
  name: string;
  priority?: string;
  status?: { id: string };
  dueDate?: Date | string;
  category?: string;
  createdOn?: Date | string;
  description?: string;
  members?: string[];
  projectId?: string;
}

interface Props {
  card: { id: string; name: string; projectId: string };
  isPastDate: (d: Date | string) => boolean;
  fetch: (loading?: boolean) => void;
}

interface DragAndDrop {
  projectTaskId: string;
  fromStatusId: string;
  toStatusId: string;
}

const Schema = z.object({
  name: z.string().min(1, 'Task name is required'),
  priority: z.string().optional(),
  status: z.string().optional(),
  dueDate: z.union([z.date(), z.string()]).optional(),
  category: z.string().optional(),
  createdOn: z.union([z.date(), z.string()]).optional(),
  description: z.string().optional(),
  members: z.array(z.string().min(1)).nonempty().optional(),
});

export type TaskDetailsInput = z.TypeOf<typeof Schema>;

const TaskCard = ({ card, isPastDate, fetch }: Props) => {
  const { onDialogChange } = useDialogStore();
  const { entities: projectTasks, updateEntity } = useTaskStore();
  const [showInputBox, setShowInputBox] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const { data, dialogs } = useDialogStore();
  const { id } = useParams();
  const { handleSubmit } = useForm<TaskDetailsInput>();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(card.name);

  const handleSave = async () => {
    if (title.trim() && title !== card.name) {
      await update('cardLists', card.id, { name: title });
    }
    setIsEditing(false);
  };

  // Handle drag start
  const handleDragStart = (event: React.DragEvent<HTMLLIElement>, taskId: string) => {
    event.dataTransfer.setData('text/plain', taskId);
  };

  // Allow drop by preventing default
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  // Handle drop
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain');
    updateTaskStatus(taskId);
  };

  const updateTaskStatus = async (taskId: string) => {
    const task = projectTasks.find((t) => t.id === taskId);
    if (!task) {
      toast.error('Failed to update task. Try again later.');
      return;
    }
    try {
      await create<DragAndDrop, any>(
        'projectTasks',
        {
          projectTaskId: taskId,
          fromStatusId: task?.status?.id,
          toStatusId: card.id,
        },
        'dragAndDrop',
      );
      updateEntity(taskId, { status: card });
      toast.success('Task updated successfully.');
    } catch (error) {
      toast.error('Failed to update task list. Try again later.');
    }
  };

  const form = useForm<TaskDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      priority: '',
      dueDate: '',
      members: [],
      category: '',
      createdOn: '',
      description: '',
      status: card.id,
    },
  });

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const trimmed = inputValue.trim();
    const projectId = id as string;
    if (!trimmed || !projectId || !card.id) return;

    const payload = {
      ...values,
      name: trimmed,
      projectId,
      status: card.id,
    };

    try {
      setLoading(true);
      await create<TaskDetailsInput, Task>('projectTasks', payload);
      setInputValue('');
      setShowInputBox(false);
      toast.success('Task added');
      fetch?.(false);
    } catch (error) {
      toast.error('Failed to add task.');
    } finally {
      setLoading(false);
    }
  };

  const cardTaskList = useMemo(() => {
    return projectTasks.filter((task) => task?.status?.id === card.id);
  }, [projectTasks]);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs]);

  return (
    <Fragment>
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="rounded-xl box-shadow shadow-md p-4 min-w-[250px]"
      >
        {isEditing ? (
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            autoFocus
            className="text-sm p-1 rounded py-2"
          />
        ) : (
          <div className="flex justify-between" onClick={() => setIsEditing(true)}>
            <Typography variant="body-small">{title}</Typography>

            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onDialogChange('delete-card', true, { id: card.id });
              }}
            >
              <X className="size-5" />
            </Button>
          </div>
        )}
        {cardTaskList?.length > 0 && (
          <ul className="pl-0 mt-4 flex flex-col gap-2">
            {cardTaskList?.map((task) => (
              <li
                key={task.id}
                draggable
                onDragStart={(e: React.DragEvent<HTMLLIElement>) => handleDragStart(e, task.id)}
                onClick={() => onDialogChange('add-edit-task', true, task)}
                className="flex justify-between items-center rounded-xl p-2 px-4 box-shadow shadow-md"
              >
                <Typography variant="table">{task.name}</Typography>

                <div className="flex items-center">
                  <FilePlus className="text-[#8a8b8c]" size={16} />
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDialogChange('delete-task', true, task);
                    }}
                  >
                    <Trash className="text-[#8a8b8c]" size={16} />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {showInputBox ? (
          <div className="flex flex-col gap-2 w-full pt-4">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter task name"
              className="border border-gray-300 rounded-md p-2 text-xs text-gray-800 focus:outline-none"
              autoFocus
            />
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                variant="ghost"
                className="flex-1 bg-gray-400 text-white h-9 rounded-md"
                onClick={() => {
                  setShowInputBox(false);
                  setInputValue('');
                }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-primary text-white h-9 rounded-md"
                disabled={loading}
                onClick={handleSubmit(onSubmit)}
              >
                Add Task
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowInputBox(true)}
            className="flex items-center gap-2 text-sm text-gray-00 hover:text-primary mt-4"
          >
            <FilePlus2 size={14} />
            Add a Task
          </button>
        )}
      </div>
    </Fragment>
  );
};

export default TaskCard;
