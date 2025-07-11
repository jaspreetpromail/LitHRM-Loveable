import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { create, get } from '@/http/generic-api';
import AddTaskList from './add-task-list';
import TaskCard from './task-card';

const DefaultCardPage = () => {
  const [cards, setCards] = useState<any[]>([]);
  const { id: projectId } = useParams<{ id: string }>();

  type CardList = {
    id: string;
    name: string;
    projectId: string;
  };

  const fetchCardLists = async () => {
    try {
      const data = await get<CardList[]>('cardLists', {
        serverPageInput: {
          query: { projectId }, // backend should handle this query param
        },
      });

      if (!data.length) {
        const defaultCard = await create('cardLists', {
          name: 'Default',
          projectId,
        });
        setCards([defaultCard]);
      } else {
        setCards(data);
      }
    } catch (err) {
      console.error('Failed to fetch card lists', err);
    }
  };

  useEffect(() => {
    if (projectId) fetchCardLists();
  }, [projectId]);

  return (
    <div className="flex gap-4 overflow-auto">
      {cards.map((card) => (
        <TaskCard key={card.id} card={card} isPastDate={(d) => new Date(d) < new Date()} fetch={fetchCardLists} />
      ))}
      <AddTaskList fetch={fetchCardLists} />
    </div>
  );
};

export default DefaultCardPage;