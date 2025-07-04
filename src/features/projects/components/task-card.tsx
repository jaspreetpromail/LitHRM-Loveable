import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { create, update } from '@/http/generic-api';
import { useDialogStore, useTaskStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus, FilePlus2, Trash, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { z } from 'zod';

interface Task {
  id: string;
  name: string;
  priority?: string;
  status?: string;
  dueDate?: Date | string;
  category?: string;
  createdOn?: Date | string;
  description?: string;
  members?: string[];
  projectId?: string;
}

interface Props {
  card: any;
  isPastDate: (d: Date | string) => boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  fetch: () => void;
  onAddTask?: (taskName: string) => void;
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

const TaskCard = ({ card, isPastDate, onEdit, onDelete, fetch }: Props) => {
  const { entities: projectTasks } = useTaskStore();
  const [showInputBox, setShowInputBox] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const { data, dialogs } = useDialogStore();
  const { id } = useParams();
  const { handleSubmit } = useForm<TaskDetailsInput>();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(card.name);
  const nodeRef = React.useRef(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);


  const dragStart = (_e: React.DragEvent<HTMLLIElement>, position: number) => {
    dragItem.current = position;
  };

  const dragEnter = (_e: React.DragEvent<HTMLLIElement>, position: number) => {
    dragOverItem.current = position;
  };

  const drop = () => {
    if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) return;

    setTasks((prev) => {
      const copy = [...prev];
      const draggedItemContent = copy[dragItem.current as number];
      copy.splice(dragItem.current as number, 1);
      copy.splice(dragOverItem.current as number, 0, draggedItemContent);
      return copy;
    });

    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleSave = async () => {
    if (title.trim() && title !== card.name) {
      await update('projects', card.id, { name: title });
    }
    setIsEditing(false);
  };


  const form = useForm<TaskDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      priority: '',
      status: '',
      dueDate: '',
      members: [],
      category: '',
      createdOn: '',
      description: '',
    },
  });

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const payload = {
      ...values,
      name: inputValue.trim(),
      projectId: id,
      members: values.members,
    };
    const trimmed = inputValue.trim();
    const projectId = id as string;
    if (!trimmed || !projectId) return;

    try {
      setLoading(true);
      const savedTask = await create<TaskDetailsInput, any>('projectTasks', payload);
      setInputValue('');
      setShowInputBox(false);
      fetch();
      toast.success('Task added');
    } catch (error) {
      toast.error('Failed to add task.');
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => setTasks(projectTasks ?? []), [projectTasks]);
  // const [tasks, setTasks] = useState<Task[]>([]);

  // const handleDragStart = (e: React.DragEvent<HTMLLIElement>, taskId: string) => {
  //   e.dataTransfer.setData('text/plain', taskId);
  // };

  // const handleDragOver = (e: React.DragEvent<HTMLLIElement>) => {
  //   e.preventDefault();
  // };

  // const handleDrop = (e: React.DragEvent<HTMLLIElement>, taskId: string) => {
  //   e.preventDefault();
  //   const draggedId = e.dataTransfer.getData('text/plain');
  //   if (!draggedId || draggedId === taskId) return;

  //   setTasks((prev) => {
  //     const updated = [...prev];
  //     const fromIndex = updated.findIndex((t) => t.id === draggedId);
  //     const toIndex = updated.findIndex((t) => t.id === taskId);
  //     if (fromIndex === -1 || toIndex === -1) return prev;

  //     const [moved] = updated.splice(fromIndex, 1);
  //     updated.splice(toIndex, 0, moved);
  //     return updated;
  //   });
  // };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs]);

  return (
    <Fragment>
      <div className="rounded-xl box-shadow shadow-md p-4 min-w-[250px]">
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

            <Button size="icon" variant="ghost" onClick={(e) => onDelete(card)}>
              <X className="size-5" />
            </Button>
          </div>
        )}
        {projectTasks?.length > 0 && (
          <ul className="pl-0 mt-4 flex flex-col gap-2">
            {projectTasks?.length ? (
              projectTasks?.map((task,index) => (
                <li
                
                  key={task.id}
                  draggable
                  onDragStart={(e) => dragStart(e, index)}
                  onDragEnter={(e) => dragEnter(e, index)}
                  onDragEnd={drop}
                  className="flex gap-20 justify-between items-center rounded-xl p-2 px-4 box-shadow shadow-lg"
                  onClick={() => onEdit(task)}
                >
                  <div>
                    <Typography variant="table">{task.name}</Typography>
                  </div>

                  <div className="flex items-center justify-center">
                    <FilePlus className="text-[#8a8b8c]" size={16} />
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(task);
                      }}
                    >
                      <Trash className="text-[#8a8b8c]" size={16} />
                    </Button>
                  </div>
                </li>
              ))
            ) : (
              <div className="flex items-center justify-center pt-6">
                {/* <Typography variant="table" className="text-gray-400">
                  No tasks yet
                </Typography> */}
              </div>
            )}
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
            <div className="flex gap-2">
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
