import { ReactNode } from 'react';
import Header from '@/features/shared/header';
import Sidebar from '@/features/shared/sidebar';

const MainLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-dvh w-full p-4">
      <Sidebar />
      <div className="flex w-full flex-col h-full">
        <Header />
        <div className="w-full h-[calc(100dvh-89px)] pl-6 pt-6 bg-whitesmoke">
          <div className="w-full h-[calc(100dvh-184px)] rounded-t-md ">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
