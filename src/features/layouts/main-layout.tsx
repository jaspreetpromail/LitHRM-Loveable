import { ReactNode } from 'react';
import Header from '@/features/shared/header';
import Sidebar from '@/features/shared/sidebar';

const MainLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-dvh w-full p-4">
      <Sidebar />
      <div className="flex flex-col h-full max-w-screen-3xl mx-auto">
        <Header />
        <div className="w-full h-[calc(100%-56px)] px-6 pt-6 bg-whitesmoke">
          <div className="w-full h-full rounded-t-md overflow-scroll no-scrollbar">{children}</div>
        </div>
      </div>
    </div>
  );
};
          
export default MainLayout;
