import { ReactNode } from 'react';
import Sidebar from '@/features/shared/sidebar';

const MainLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-dvh w-full p-4">
      <Sidebar />
      <div className="flex w-full flex-col h-full">
        <div className="w-full h-[calc(100dvh-32px)] pl-6 rounded-t-md pt-4 overflow-y-scroll no-scrollbar bg-whitesmoke">
          {children}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
