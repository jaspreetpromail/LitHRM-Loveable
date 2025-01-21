import { ReactNode } from 'react';
import Sidebar from '@/features/shared/sidebar';

const MainLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-dvh fixed w-full">
      <Sidebar />
        <div className="w-full h-[calc(100dvh)] px-6 rounded-t-md overflow-y-scroll no-scrollbar bg-white">
          {children}
        </div>
    </div>
  );
};

export default MainLayout;
