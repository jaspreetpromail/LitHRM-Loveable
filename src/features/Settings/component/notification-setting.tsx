import { Typography } from '@/components/common/typography';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';

type NotificationType =
  | 'All Notifications'
  | 'Missed Check-Ins'
  | 'Late Check-Ins'
  | 'Missed Check-Outs'
  | 'Excessive Break Time';

type Channel = 'inApp' | 'email' | 'push';

interface NotificationSetting {
  label: NotificationType;
  inApp: boolean;
  email: boolean;
  push: boolean;
}

const initialSettings: NotificationSetting[] = [
  { label: 'All Notifications', inApp: true, email: true, push: true },
  { label: 'Missed Check-Ins', inApp: true, email: true, push: true },
  { label: 'Late Check-Ins', inApp: true, email: true, push: true },
  { label: 'Missed Check-Outs', inApp: true, email: true, push: true },
  { label: 'Excessive Break Time', inApp: true, email: true, push: true },
];

const NotificationSettingTab = () => {
  const [settings, setSettings] = useState(initialSettings);

  const toggleSetting = (index: number, channel: Channel) => {
    setSettings((prev) => prev.map((item, i) => (i === index ? { ...item, [channel]: !item[channel] } : item)));
  };

  return (
    <div className="bg-white rounded-xl box-shadow px-4 py-4">
      <div className="grid grid-cols-4 gap-4 pb-2 mb-3 font-medium">
        <Typography variant="h5" className="font-medium">
          Notifications
        </Typography>
        <Typography variant="body-small" className="hidden sm:block text-center text-gray-900">
          In-App
        </Typography>
        <Typography variant="body-small" className="hidden sm:block text-center text-gray-900">
          Email
        </Typography>
        <Typography variant="body-small" className="hidden sm:block text-center text-gray-900">
          Push Notification
        </Typography>
      </div>
      {settings.map((item, index) => (
        <div
          key={item.label}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-4 items-start sm:items-center space-y-4 py-2 border-b sm:border-none border-gray-200 last:border-none"
        >
          <Typography variant="body-small" className="text-gray-500 font-medium mb-2 sm:mb-0">
            {item.label}
          </Typography>
          <div className="flex justify-between sm:justify-center items-center mb-1 sm:mb-0">
            <Switch checked={item.inApp} onCheckedChange={() => toggleSetting(index, 'inApp')} />
          </div>
          <div className="flex justify-between sm:justify-center items-center mb-1 sm:mb-0">
            <Switch checked={item.email} onCheckedChange={() => toggleSetting(index, 'email')} />
          </div>
          <div className="flex justify-between sm:justify-center items-center">
            <Switch checked={item.push} onCheckedChange={() => toggleSetting(index, 'push')} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationSettingTab;
