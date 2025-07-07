 // onDragStart={(e) => handleDragStart(e, task.id)}
                  // onDragOver={handleDragOver}
                  // onDrop={(e) => handleDrop(e, task.id)}










                  // const nodeRef = React.useRef(null);
                    // const [tasks, setTasks] = useState<Task[]>([]);
                    // const dragItem = useRef<number | null>(null);
                    // const dragOverItem = useRef<number | null>(null);
                  
                  
                    // const dragStart = (_e: React.DragEvent<HTMLLIElement>, position: number) => {
                    //   dragItem.current = position;
                    // };
                  
                    // const dragEnter = (_e: React.DragEvent<HTMLLIElement>, position: number) => {
                    //   dragOverItem.current = position;
                    // };
                  
                    // const drop = () => {
                    //   if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) return;
                  
                    //   setTasks((prev) => {
                    //     const copy = [...prev];
                    //     const draggedItemContent = copy[dragItem.current as number];
                    //     copy.splice(dragItem.current as number, 1);
                    //     copy.splice(dragOverItem.current as number, 0, draggedItemContent);
                    //     return copy;
                    //   });
                  
                    //   dragItem.current = null;
                    //   dragOverItem.current = null;
                    // };

                    
                  
                  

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





