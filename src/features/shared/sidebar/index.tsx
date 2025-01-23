import { Fragment, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import cn from '@/utils/cn';
import { useSidebarStore } from '@/stores/sidebar';
import { Paths } from '@/constants';
import './../shared.scss';
import { useMediaQuery } from '@/hooks';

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
  {
    path: Paths.ADMINISTRATOR,
    title: 'Administrator',
    extras: false,
    options: [
      {
        path: Paths.ADMINISTRATOR + Paths.DEPARTMENT,
        title: 'Department',
        extras: false,
      },
    ],
    
  },
];

const Sidebar = (): JSX.Element => {
  const { expanded, toggleExpanded, isSmallExpanded } = useSidebarStore();

  const tabs = SIDEBAR_ITEMS;

  const isAboveMediumScreens = useMediaQuery('(max-width:768px)');

  useEffect(() => {
    if (isAboveMediumScreens) {
      isSmallExpanded();
    }
  }, [isAboveMediumScreens]);

  return (
    <aside
      className={cn(
        'bg-theme-basic h-full p-4 relative duration-500 text-primary-foreground select-none',
        expanded ? 'w-64 min-w-64' : 'min-w-20 w-20',
      )}
    >
      <button
        onClick={toggleExpanded}
        className="md:block hidden px-2 py-2 absolute -right-4 top-10 border border-white rounded-2xl bg-theme-basic justify-center"
      >
        <Menu />
      </button>
      <div
        className={cn(
          !expanded && 'opacity-0 overflow-hidden',
          'h-16 flex duration-500 transition-opacity justify-center px-5 pb-5 m-0',
        )}
      >
        <img src="/images/logo/logo.svg" />
      </div>
      <div className="flex gap-3 pt-4 flex-col overflow-scroll h-[calc(100dvh-104px)] no-scrollbar ">
        {tabs.length > 0 &&
          tabs.map((menu, index) => (
            <Fragment key={index}>
              <NavLink
                to={menu.path}
                className={({ isActive }) =>
                  cn('group flex items-center gap-3.5 font-medium border-l-2 py-3 px-4 rounded-md', {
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
