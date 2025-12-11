import cn from '@/utils/cn';
import React from 'react';

const MAIN_HEADER_HEIGHT = 84;

const Container = ({
  children,
  className,
  pagination = false,
}: {
  children: React.ReactNode;
  className?: string;
  pagination?: boolean;
}) => {
  const totalHeaderHeight = pagination ? MAIN_HEADER_HEIGHT + 40 : MAIN_HEADER_HEIGHT;
  return (
    <div className="no-scrollbar w-full overflow-auto  " style={{ height: `calc(100dvh - ${totalHeaderHeight}px)` }}>
      <div className={cn('relative mb-10 h-max w-full rounded-xl border   bg-white', className)}>{children}</div>
    </div>
  );
};

export default Container;
