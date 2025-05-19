import { Paths } from '@/constants';
import { useMediaQuery } from '@/hooks';
import { useSidebarStore } from '@/stores/sidebar';
import cn from '@/utils/cn';
import { ChevronRight, Menu } from 'lucide-react';
import { Fragment, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import './../shared.scss';
import { useAuthStore } from '@/stores';
import { useSidebarLogoStore } from '@/stores/sidebar-logo';

const SIDEBAR_ITEMS = [
  {
    path: Paths.DASHBOARD,
    title: 'Dashboard',
    extras: false,
    options: [],
    roles: ['ORGANIZATION', 'EMPLOYEE'],
  },
  {
    path: Paths.EMPLOYEES,
    title: 'Employees',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.ATTENDANCE,
    title: 'Attendance',
    extras: false,
    options: [],
    roles: ['ORGANIZATION', 'EMPLOYEE'],
  },

  {
    path: Paths.TIMELINES,
    title: 'Timelines',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.LEAVES,
    title: 'Leaves',
    extras: true,
    options: [
      {
        path: Paths.LEAVES_LIST,
        title: 'Leaves List',
        extras: false,
      },
      {
        path: Paths.LEAVE_TYPES,
        title: 'Leave Types',
        extras: false,
      },

      {
        path: Paths.LEAVE_BALANCE,
        title: 'Leave Balance',
        extras: false,
      },
      {
        path: Paths.LEAVE_NOTICE_RULE,
        title: 'Leave Rules',
        extras: false,
      },
    ],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.MY_RATING,
    title: 'Rating',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.SALARY,
    title: 'Salary',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },

  {
    path: Paths.NOTICE_BOARD,
    title: 'Notice Board',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.POLICIES,
    title: 'Policies',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.PROJECTS,
    title: 'Projects',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.CALENDAR,
    title: 'Calendar',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },
  // {
  //   path: Paths.OUR_RULES,
  //   title: 'Our Rules',
  //   extras: false,
  //   options: [],

  // },
  {
    path: Paths.WORK_SHIFT,
    title: 'Work Shift',
    extras: false,
    options: [],
    roles: ['ORGANIZATION'],
  },

  {
    path: Paths.ADMINISTRATOR,
    title: 'Administrator',
    extras: true,
    roles: ['ORGANIZATION'],
    options: [
      {
        path: Paths.DEPARTMENT,
        title: 'Department',
        extras: false,
      },
      {
        path: Paths.DESIGNATION,
        title: 'Designation',
        extras: false,
      },
      {
        path: Paths.RATING_FACTORS,
        title: 'Rating Factors',
        extras: false,
      },
      {
        path: Paths.VALUES,
        title: 'Values',
        extras: false,
      },
      {
        path: Paths.RATING_MANAGEMENT,
        title: 'Rating Management',
        extras: false,
      },
      {
        path: Paths.SALARY_STRUCTURE,
        title: 'Salary Structure',
        extras: false,
      },
      {
        path: Paths.CUSTOMIZATION,
        title: 'Customization',
        extras: false,
      },
    ],
  },

  // employee routes

  {
    path: Paths.LEAVES_LIST,
    title: 'Leaves',
    extras: false,
    options: [],
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.EMPLOYEE_RATING,
    title: 'Rating',
    extras: false,
    options: [],
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.NOTICE_BOARD,
    title: 'Notice Board',
    extras: false,
    options: [],
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.POLICIES,
    title: 'Policies',
    extras: false,
    options: [],
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.CALENDAR,
    title: 'Calendar',
    extras: false,
    options: [],
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.CLIENTS,
    title: 'Clients',
    extras: false,
    options: [],
    roles: ['SUPER_ADMIN'],
  },
  {
    path: Paths.PERMISSION,
    title: 'Permission',
    extras: false,
    options: [],
    roles: ['SUPER_ADMIN'],
  },
];

const Sidebar = (): JSX.Element => {
  const { expanded, toggleExpanded, isSmallExpanded, expandedMenus, setExpandedMenus } = useSidebarStore();
  const { user } = useAuthStore();
  const role_type = user!.role?.code;
  const tabs = SIDEBAR_ITEMS.filter((tab) => tab.roles.includes(role_type));
  const isAboveMediumScreens = useMediaQuery('(max-width:768px)');
  const { logoUrl } = useSidebarLogoStore();

  useEffect(() => {
    if (isAboveMediumScreens) {
      isSmallExpanded();
    }
  }, [isAboveMediumScreens]);

  return (
    <aside
      className={cn(
        'bg-sidebar-color h-full p-4 relative duration-500 text-primary-foreground select-none',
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
        <img
          src={logoUrl || '/images/logo/logo.svg'}
          alt="Sidebar Logo"
          className="w-[129px] h-[44px] object-contain"
        />
      </div>
      <div className="flex gap-3 pt-4 flex-col overflow-scroll h-[calc(100dvh-104px)] no-scrollbar ">
        {tabs.length > 0 &&
          tabs.map((menu, index) => (
            <Fragment key={index}>
              {menu.extras ? (
                <span
                  onClick={() => setExpandedMenus(index)}
                  className={cn(
                    'group bg-sidebar-tab-color flex items-center justify-between gap-3.5 font-medium border-l-2 py-3 px-4 rounded-md',
                    {
                      active: expandedMenus[index],
                      'border-transparent': !expandedMenus[index],
                    },
                  )}
                >
                  <div className="flex items-center gap-3.5">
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
                  </div>

                  <ChevronRight
                    color="white"
                    className={cn(
                      'ml-4 inactive block w-4 h-4 flex-shrink-0 group-hover:hidden transition-all duration-100',
                      expandedMenus[index] && 'rotate-90',
                    )}
                  />
                  <ChevronRight
                    color="black"
                    className={cn(
                      'ml-4 active hidden w-4 h-4 flex-shrink-0 group-hover:block transition-all duration-100',
                      expandedMenus[index] && 'rotate-90',
                    )}
                  />
                </span>
              ) : (
                <NavLink
                  to={menu.path}
                  className={({ isActive }) =>
                    cn(
                      'group bg-sidebar-tab-color flex items-center gap-3.5 font-medium border-l-2 py-3 px-4 rounded-md',
                      {
                        active: isActive,
                        'border-transparent': !isActive,
                      },
                    )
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
              )}

              {expandedMenus[index] &&
                menu.options.length > 0 &&
                menu.options?.map((option) => (
                  <NavLink
                    key={option.title}
                    to={option.path}
                    className={({ isActive }) =>
                      cn(
                        'group bg-sidebar-tab-color flex items-center gap-3.5 font-medium border-l-2 py-3 px-4 rounded-md',
                        {
                          active: isActive,
                          'border-transparent': !isActive,
                        },
                        expanded && 'transition-all duration-200 ml-4',
                      )
                    }
                  >
                    <img
                      src={`/images/sidebar-inactive/${option.title}.svg`}
                      className="inactive block w-4 flex-shrink-0 group-hover:hidden"
                      alt={option.title}
                    />
                    <img
                      src={`/images/sidebar-active/${option.title}.svg`}
                      className="active hidden w-4 flex-shrink-0 group-hover:block"
                      alt={option.title}
                    />
                    <h2
                      className={cn(
                        'text-xs whitespace-pre duration-500 transition-opacity text-basic group-hover:hidden',
                        !expanded && 'opacity-0 overflow-hidden',
                      )}
                    >
                      {option?.title}
                    </h2>
                    <h2
                      className={cn(
                        'text-xs hidden whitespace-pre duration-500 transition-opacity text-theme-basic group-hover:block',
                        !expanded && 'opacity-0 overflow-hidden',
                      )}
                    >
                      {option?.title}
                    </h2>
                  </NavLink>
                ))}
            </Fragment>
          ))}
      </div>
    </aside>
  );
};

export default Sidebar;
