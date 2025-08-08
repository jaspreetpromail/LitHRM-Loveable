import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { CARD_COLORS } from '@/constants/select-options';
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
import ProgressDots from './progress-dots';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface Task {
  id: string;
  name: string;
  priority?: string;
  status?: string;
  cardList?: { id: string };
  dueDate?: Date | string;
  category?: string;
  createdOn?: Date | string;
  description?: string;
  members?: string[];
  tag?: string;
  projectId?: string;
  imageUrl?: string;
  progress?: number;
}

interface Props {
  card: { id: string; name: string; projectId: string; colorIndex?: number };
  isPastDate: (d: Date | string) => boolean;
  fetch: (loading?: boolean) => void;
}

interface DragAndDrop {
  projectTaskId: string;
  fromCardId: string;
  toCardId: string;
}

const Schema = z.object({
  name: z.string().min(1, 'Task name is required'),
  priority: z.string().optional(),
  status: z.string().optional(),
  cardList: z.string().optional(),
  dueDate: z.union([z.date(), z.string()]).optional(),
  category: z.string().optional(),
  createdOn: z.union([z.date(), z.string()]).optional(),
  description: z.string().optional(),
  members: z.array(z.string().min(1)).nonempty().optional(),
  tag: z.string().optional(),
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
  const { hasPermission } = useUserPermissionsStore();
  // const [image, setImage] = useState<string | null>(null);
  const color = CARD_COLORS[card.colorIndex ?? 0 % CARD_COLORS.length];

  const handleSave = async () => {
    if (!hasPermission('cardLists', 'update')) {
      return;
    }
    if (title.trim() && title !== card.name) {
      await update('cardLists', card.id, { name: title, projectId: id });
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
      // if (!hasPermission('projectTasks', 'dragAndDropTask')) {
      //   return;
      // }
      await create<DragAndDrop, any>(
        'projectTasks',
        { projectTaskId: taskId, fromCardId: task?.cardList?.id, toCardId: card.id },
        'dragAndDrop',
      );
      updateEntity(taskId, { cardList: card });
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
      status: '',
      cardList: card.id,
      tag: '',
    },
  });

  const handleRefetch = (data?: { imageUrl: string; taskId?: string }) => {
    if (data?.imageUrl && data?.taskId) {
      updateEntity(data.taskId, { imageUrl: data.imageUrl });
    }
    fetch?.(false);
  };

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const trimmed = inputValue.trim();
    const projectId = id as string;
    if (!trimmed || !projectId || !card.id) return;

    const payload = {
      ...values,
      name: trimmed,
      projectId,
      cardList: card.id,
    };

    try {
      if (!hasPermission('projectTasks', 'create')) {
        return;
      }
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
    return projectTasks.filter((task) => task?.cardList?.id === card.id);
  }, [projectTasks]);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs]);

  return (
    <Fragment>
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="rounded-xl box-shadow shadow-md p-4 min-w-[270px] w-[270px] gap-4 overflow-auto no-scrollbar"
      >
        {isEditing ? (
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            autoFocus
            className="text-sm p-1 rounded py-2 w-auto"
          />
        ) : (
          <div
            className="flex justify-between border-b pb-3"
            onClick={() => {
              if (hasPermission('cardLists', 'update')) {
                setIsEditing(true);
              }
            }}
          >
            <Typography variant="body-small" className="font-medium">
              {title}
            </Typography>
            {hasPermission('cardLists', 'delete') && (
              <DropdownMenu>
                <DropdownMenuTrigger className="focus:outline-none">
                  <img src="/images/options.svg" className="w-6 h-6 pt-1 pb-1" alt="" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="mr-4 bg-white shadow-lg p-1 rounded-md">
                  <DropdownMenuItem
                    onClick={(e) => {
                      onDialogChange('delete-card', true, { id: card.id });
                      e.stopPropagation();
                    }}
                  >
                    <Typography variant="small">Delete</Typography>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* 
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onDialogChange('delete-card', true, { id: card.id });
              }}
            >
              <X className="size-5" />
            </Button> */}
          </div>
        )}
        {cardTaskList?.length > 0 && (
          <ul className="pl-0 mt-4 flex flex-col gap-2 list-none space-y-4">
            {cardTaskList?.map((task) => (
              <li
                key={task.id}
                draggable
                onDragStart={(e: React.DragEvent<HTMLLIElement>) => handleDragStart(e, task.id)}
                className={`rounded-xl px-4 box-shadow shadow-md space-y-6 py-4 ${color.bg}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Typography variant="table" className={`bg-white py-1 px-2 rounded-md ${color.text}`}>
                    #Client
                  </Typography>

                  {hasPermission('projectTasks', 'delete') && (
                    <DropdownMenu>
                      <DropdownMenuTrigger className={`focus:outline-none border rounded-md ${color.border}`}>
                        <img src="/images/options.svg" className="w-6 h-6 pt-1 pb-1" alt="" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="mr-4 bg-white shadow-lg p-1 rounded-md">
                        <DropdownMenuItem
                          onClick={(e) => {
                            onDialogChange('delete-task', true, task);
                            e.stopPropagation();
                          }}
                        >
                          <Typography variant="small">Delete</Typography>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                <div
                  className="flex items-center justify-between space-y-4 gap-2"
                  onClick={
                     hasPermission('projectTasks', 'get')
                    ? () => onDialogChange('add-edit-task', true, task)
                    : undefined
                  }
                >
                  <Typography variant="body-small" className={`font-medium ${color.text}`}>
                    {task.name}
                  </Typography>
                  <div className="flex pb-1">
                    <FilePlus className={color.text} size={16} />
                  </div>
                </div>
                {/* <ProgressDots progress={task.progress ?? 0} colorIndex={card.colorIndex} /> */}
              </li>
            ))}
          </ul>
        )}
        {hasPermission('projectTasks', 'create') &&
          (showInputBox ? (
            <div className="flex flex-col gap-2 w-full pt-4">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter task name"
                className="border border-gray-300 rounded-md p-3 text-xs text-gray-800 focus:outline-none"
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
          ))}
      </div>
    </Fragment>
  );
};

export default TaskCard;
