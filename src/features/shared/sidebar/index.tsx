import { Fragment, useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import cn from '@/utils/cn';
import { useSidebarStore } from '@/stores/sidebar';
import { Paths } from '@/constants';
import './../shared.scss';
import logo from '@/assets/images/logos/bCoderLogo@2x.png';
import { useEventListener } from '@/hooks';

const SIDEBAR_ITEMS = [
  {
    path: Paths.DASHBOARD,
    title: 'Dashboard',
    extras: false,
  },
  {
    path: Paths.EMPLOYEES,
    title: 'Employees',
    extras: false,
  },
  {
    path: Paths.TIMELINES,
    title: 'Timelines',
    extras: false,
  },
  {
    path: Paths.LEAVES,
    title: 'Leaves',
    extras: false,
  },
  {
    path: Paths.MY_RATING,
    title: 'My Rating',
    extras: false,
  },
  {
    path: Paths.SALARY,
    title: 'Salary',
    extras: false,
  },
  {
    path: Paths.NOTICE_BOARD,
    title: 'Notice Board',
    extras: false,
  },
  {
    path: Paths.POLICIES,
    title: 'Policies',
    extras: false,
  },
  {
    path: Paths.CALENDAR,
    title: 'Calendar',
    extras: false,
  },
  {
    path: Paths.OUR_RULES,
    title: 'Our Rules',
    extras: false,
  },
];

const Sidebar = (): JSX.Element => {
  const { expanded, toggleExpanded, reset } = useSidebarStore();

  const tabs = SIDEBAR_ITEMS;

  const mediaQueryList = useRef(window.matchMedia('(max-width: 768px)'));

  const handleMediaQueryChange = (event: MediaQueryListEvent) => {
    console.log(window.innerWidth);
    expanded && event.matches ? toggleExpanded() : reset();
  };

  useEventListener('change', handleMediaQueryChange, mediaQueryList);

  return (
    <aside
      className={cn(
        'bg-theme-basic h-full min- rounded-[34px] p-5 relative duration-500 text-primary-foreground select-none',
        expanded ? 'w-64 min-w-64' : 'min-w-24 w-24',
      )}
    >
      <button
        onClick={toggleExpanded}
        className="px-2 py-2 absolute -right-4 top-10 border border-white rounded-2xl bg-theme-basic  justify-center"
      >
        <Menu />
      </button>
      <div
        className={cn(
          !expanded && 'opacity-0 overflow-hidden',
          'h-24 flex duration-500 transition-opacity justify-center p-5 m-0',
        )}
      >
        <img src={logo} />
      </div>
      <div className="flex gap-4 pt-4 flex-col overflow-scroll h-[calc(100dvh-169px)] no-scrollbar ">
        {tabs.length > 0 &&
          tabs.map((menu, index) => (
            <Fragment key={index}>
              <NavLink
                to={menu.path}
                className={({ isActive }) =>
                  cn('group flex items-center gap-3.5 font-medium border-l-2 py-4 px-5 rounded-md', {
                    'bg-white active': isActive,
                    'border-transparent bg-[#393A46] hover:bg-white': !isActive,
                  })
                }
              >
                <img
                  src={`/images/sidebar-inactive/${menu.title}.svg`}
                  className="inactive block w-4 flex-shrink-0 group-hover:hidden"
                  alt={menu.title}
                />
                <img
                  src={`/images/sidebar-active/${menu.title}.svg`}
                  className="active hidden w-4 flex-shrink-0 group-hover:block"
                  alt={menu.title}
                />
                <h2
                  className={cn(
                    'text-sm whitespace-pre duration-500 transition-opacity text-basic group-hover:hidden',
                    !expanded && 'opacity-0 overflow-hidden',
                  )}
                >
                  {menu?.title}
                </h2>
                <h2
                  className={cn(
                    'text-sm hidden whitespace-pre duration-500 transition-opacity text-theme-basic group-hover:block',
                    !expanded && 'opacity-0 overflow-hidden',
                  )}
                >
                  {menu?.title}
                </h2>
              </NavLink>
            </Fragment>
          ))}
      </div>
    </aside>
  );
};

export default Sidebar;
