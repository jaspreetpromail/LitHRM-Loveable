import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface NotificationsListProps {
  dialogKey: string; 
}

const NotificationsList: React.FC<NotificationsListProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();


  const notifications = [
    {
      id: 1,
      name: "Kriss Morris",
      message: "Approved your leave for 26-01 to 28-01-2021.",
      time: "2 hrs ago",
    },
    {
      id: 2,
      name: "Kriss Morris",
      message: "Approved your leave for 26-01 to 28-01-2021.",
      time: "2 hrs ago",
    },
    {
      id: 3,
      name: "Kriss Morris",
      message: "Approved your leave for 26-01 to 28-01-2021.",
      time: "2 hrs ago",
    },
    {
      id: 4,
      name: "Kriss Morris",
      message: "Approved your leave for 26-01 to 28-01-2021.",
      time: "2 hrs ago",
    },
  ];

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <div className='flex justify-between gap-20 mt-7'>
            <h2 className="text-sm font-semibold text-[#52575D]">Notifications</h2>
            <h3 className="text-sm font-semibold text-orange-500">Mark All As read</h3>
          </div>
        </DialogHeader>
        <div>
        {notifications.map((notification, index) => (
        <div
          key={notification.id}
          className={`flex items-center py-3 rounded-md ${
            index === 0 ? "bg-orange-100" : "bg-white"
          } hover:bg-gray-100`}
        >
          <img
            src="public/images/blank-profile.webp"
            alt="profile"
            className="w-8 h-8 rounded-full mr-3"
          />
          <div className="flex-1 flex justify-between gap-20">
            <div>
              <p className="text-xs font-medium">{notification.name}</p>
              <p className="text-xs text-gray-600">{notification.message}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500">{notification.time}</span>
            </div>
          </div>
        </div>
      ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationsList;
