import { Paths } from '@/constants';
import { useMediaQuery } from '@/hooks';
import { useSidebarStore } from '@/stores/sidebar';
import cn from '@/utils/cn';
import { ChevronRight, Menu } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import './../shared.scss';
import { useAuthStore } from '@/stores';
import { get, search } from '@/http/generic-api';
import { Skeleton } from '@/components/ui/skeleton';
import Spinner from '@/components/common/loaders/spinner';
import { usePermissionService } from '@/services/permisions';
import { useThemeStore } from '@/stores/theme';
import { Typography } from '@/components/common/typography';

const SIDEBAR_ITEMS = [
  {
    path: Paths.DASHBOARD,
    title: 'Dashboard',
    extras: false,
    default: true,
    options: [],
    name: 'dashboard',
    roles: ['ORGANIZATION', 'EMPLOYEE'],
  },
  {
    path: Paths.EMPLOYEES,
    title: 'Employees',
    extras: false,
    options: [],
    default: false,
    name: 'profiles',
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.ATTENDANCE,
    title: 'Attendance',
    extras: false,
    options: [],
    default: false,
    name: 'attendances',
    roles: ['ORGANIZATION', 'EMPLOYEE'],
  },

  {
    path: Paths.TIMELINES,
    title: 'Timelines',
    extras: false,
    default: true,
    options: [],
    name: 'timeLines',
    roles: ['ORGANIZATION'],
  },
  // employee routes

  {
    path: Paths.LEAVES_LIST,
    title: 'Leaves',
    extras: true,
    name: 'leaves',
    default: false,
    roles: ['EMPLOYEE'],
    options: [
      {
        path: Paths.LEAVES_LIST,
        title: 'Leave Apply',
        extras: true,
        name: 'leaves',
        default: false,
        roles: ['EMPLOYEE'],
      },
      {
        path: Paths.LEAVE_TYPES,
        title: 'Leave Types',
        extras: true,
        name: 'leaveTypes',
        default: false,
        roles: ['EMPLOYEE'],
      },
      {
        path: Paths.LEAVE_BALANCE,
        title: 'Leave Balance',
        extras: true,
        options: [],
        name: 'leaveBalances',
        default: false,
        roles: ['EMPLOYEE'],
      },
      {
        path: Paths.LEAVE_NOTICE_RULE,
        title: 'Leave Rules',
        extras: true,
        name: 'leaveRules',
        defalut: false,
        roles: ['EMPLOYEE'],
      },
    ],
  },

  {
    path: Paths.LEAVES,
    title: 'Leaves',
    extras: true,
    name: 'leaves',
    options: [
      {
        path: Paths.LEAVES_LIST,
        title: 'Leaves List',
        extras: false,
        defalut: false,
        name: 'leaves',
      },
      {
        path: Paths.LEAVE_TYPES,
        title: 'Leave Types',
        name: 'leaveTypes',
        default: false,
        extras: false,
      },

      {
        path: Paths.LEAVE_BALANCE,
        title: 'Leave Balance',
        extras: false,
        options: [],
        name: 'leaveBalances',
        defalut: false,
        roles: ['ORGANIZATION'],
      },

      {
        path: Paths.LEAVE_NOTICE_RULE,
        title: 'Leave Rules',
        name: 'leaveRules',
        defalut: false,
        extras: false,
      },
    ],
    default: false,
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.MY_RATING,
    title: 'Rating',
    extras: false,
    options: [],
    name: 'assignedRatings',
    roles: ['ORGANIZATION', 'EMPLOYEE'],
  },
  {
    path: Paths.SALARY,
    title: 'Salary',
    extras: false,
    options: [],
    name: 'salaries',
    default: false,
    roles: ['ORGANIZATION'],
  },

  {
    path: Paths.NOTICE_BOARD,
    title: 'Notice Board',
    extras: false,
    options: [],
    name: 'noticeBoard',
    default: true,
    roles: ['ORGANIZATION', 'EMPLOYEE'],
  },
  {
    path: Paths.POLICIES,
    title: 'Policies',
    extras: false,
    options: [],
    name: 'policies',
    default: false,
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.PROJECTS,
    title: 'Projects',
    extras: false,
    options: [],
    name: 'projects',
    default: false,
    roles: ['ORGANIZATION'],
  },
  {
    path: Paths.CALENDAR,
    title: 'Calendar',
    extras: false,
    options: [],
    name: 'holidays',
    default: false,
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
    name: 'workWeekAndShifts',
    roles: ['ORGANIZATION'],
    default: false,
  },

  {
    path: Paths.PERMISSION,
    title: 'Roles',
    extras: false,
    options: [],
    name: 'permissions',
    default: true,
    roles: ['ORGANIZATION'],
  },

  {
    path: Paths.ADMINISTRATOR,
    title: 'Administrator',
    extras: true,
    name: 'administrator',
    default: false,
    roles: ['ORGANIZATION'],
    options: [
      {
        path: Paths.DEPARTMENT,
        title: 'Department',
        extras: false,
        default: false,
        name: 'departments',
      },
      {
        path: Paths.DESIGNATION,
        title: 'Designation',
        extras: false,
        default: false,
        name: 'designations',
      },
      {
        path: Paths.RATING_FACTORS,
        title: 'Rating Factors',
        extras: false,
        default: false,
        name: 'ratingFactors',
      },
      {
        path: Paths.VALUES,
        title: 'Values',
        extras: false,
        default: false,
        name: 'ratingValues',
      },
      {
        path: Paths.RATING_MANAGEMENT,
        title: 'Rating Management',
        extras: false,
        default: false,
        name: 'departmentRatingFactors',
      },
      {
        path: Paths.SALARY_STRUCTURE,
        title: 'Salary Structure',
        default: false,
        name: 'salaryStructureTypes',
        extras: false,
      },
      {
        path: Paths.CUSTOMIZATION,
        title: 'Customization',
        default: false,
        extras: false,
        name: 'customizations',
      },
    ],
  },

  // employee routes

  {
    path: Paths.EMPLOYEE_RATING,
    title: 'Rating',
    extras: false,
    options: [],
    name: 'rating',
    default: false,
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.SALARY,
    title: 'Salary',
    extras: false,
    options: [],
    name: 'salaries',
    default: false,
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.NOTICE_BOARD,
    title: 'Notice Board',
    extras: false,
    options: [],
    name: 'noticeBoard',
    default: false,
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.POLICIES,
    title: 'Policies',
    extras: false,
    options: [],
    name: 'policies',
    default: false,
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.PROJECTS,
    title: 'Projects',
    extras: false,
    options: [],
    name: 'projects',
    default: false,
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.CALENDAR,
    title: 'Calendar',
    extras: false,
    options: [],
    default: false,
    name: 'holidays',
    roles: ['EMPLOYEE'],
  },
  {
    path: Paths.WORK_SHIFT,
    title: 'Work Shift',
    extras: false,
    options: [],
    name: 'workWeekAndShifts',
    roles: ['EMPLOYEE'],
    default: false,
  },
  {
    path: Paths.ADMINISTRATOR,
    title: 'Administrator',
    extras: true,
    name: 'administrator',
    default: false,
    roles: ['EMPLOYEE'],
    options: [
      {
        path: Paths.DEPARTMENT,
        title: 'Department',
        extras: false,
        default: false,
        name: 'departments',
      },
      {
        path: Paths.DESIGNATION,
        title: 'Designation',
        extras: false,
        default: false,
        name: 'designations',
      },
      {
        path: Paths.RATING_FACTORS,
        title: 'Rating Factors',
        extras: false,
        default: false,
        name: 'ratingFactors',
      },
      {
        path: Paths.VALUES,
        title: 'Values',
        extras: false,
        default: false,
        name: 'ratingValues',
      },
      {
        path: Paths.RATING_MANAGEMENT,
        title: 'Rating Management',
        extras: false,
        default: false,
        name: 'departmentRatingFactors',
      },
      {
        path: Paths.SALARY_STRUCTURE,
        title: 'Salary Structure',
        default: false,
        name: 'salaryStructureTypes',
        extras: false,
      },
      {
        path: Paths.CUSTOMIZATION,
        title: 'Customization',
        default: false,
        extras: false,
        name: 'customizations',
      },
    ],
  },

  {
    path: Paths.CLIENTS,
    title: 'Clients',
    extras: false,
    options: [],
    name: 'clients',
    default: false,
    roles: ['SUPER_ADMIN'],
  },
  {
    path: Paths.PERMISSION,
    title: 'Roles',
    extras: false,
    options: [],
    default: false,
    name: 'permission',
    roles: ['SUPER_ADMIN'],
  },
  {
    path: Paths.PLANS,
    title: 'Plans',
    extras: false,
    options: [],
    default: false,
    name: 'plans',
    roles: ['SUPER_ADMIN'],
  },
];

const Sidebar = (): JSX.Element => {
  const { expanded, toggleExpanded, isSmallExpanded, expandedMenus, setExpandedMenus } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { user } = useAuthStore();
  const [permissions, setPermissions] = useState<any>(null);
  const [role, setRole] = useState<any>(null);

  const { loading: permissionLoading, hasPermission: hasPer } = usePermissionService('customizations');

  const role_type = user!.role?.code;

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search('permissions', {
        serverPaging: false,
        query: { type: 'ui' },
      });
      if (response) setPermissions(response.items);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRole = async () => {
    try {
      setLoading(true);
      const response = await get('roles', { id: user?.role.id });
      if (response) setRole(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (tab: string): boolean => {
    if (!permissions || !role?.permissions) return false;

    const filteredPermissions = permissions.filter((item: any) => role.permissions.includes(item.id));
    const v = filteredPermissions.some((item: any) => item.module === tab);
    return v;
  };

  const tabs = SIDEBAR_ITEMS.filter((tab) => {
    const isVisibleToRole = tab.roles.includes(role_type);
    if (!isVisibleToRole) return false;

    if (role_type === 'SUPER_ADMIN') return true;

    if (tab.extras) return true;

    if (tab.default) return true;
    return hasPermission(tab.name);
  }).map((item) => {
    if (item.options?.length) {
      const filtered_options = item.options.filter((option) => hasPermission(option.name));
      return {
        ...item,
        options: filtered_options,
      };
    }
    return item;
  });

  const isAboveMediumScreens = useMediaQuery('(max-width:768px)');
  const { sideBarLogo } = useThemeStore();

  useEffect(() => {
    if (isAboveMediumScreens) {
      isSmallExpanded();
    }
  }, [isAboveMediumScreens]);

  useEffect(() => {
    if (role_type !== 'SUPER_ADMIN') {
      fetchRole();
      fetch();
    }
  }, []);

  if (loading) {
    return <Spinner />;
  }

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
        {sideBarLogo ? (
          <img src={sideBarLogo} alt="Sidebar Logo" className="w-[129px] h-[44px] object-contain" />
        ) : (
          <Typography variant="body">Logo</Typography>
        )}
      </div>
      <div className="flex gap-3 pt-4 flex-col overflow-scroll h-[calc(100dvh-104px)] no-scrollbar ">
        {loading ? (
          <SidebarNavItemSkeleton />
        ) : (
          tabs.length > 0 &&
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
                        'text-sm whitespace-pre duration-500 transition-opacity group-hover:hidden',
                        !expanded && 'opacity-0 overflow-hidden',
                      )}
                    >
                      {menu?.title}
                    </h2>
                    <h2
                      className={cn(
                        'text-sm hidden whitespace-pre duration-500 transition-opacit group-hover:block',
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
                      'text-sm whitespace-pre duration-500 transition-opacity group-hover:hidden',
                      !expanded && 'opacity-0 overflow-hidden',
                    )}
                  >
                    {menu?.title}
                  </h2>
                  <h2
                    className={cn(
                      'text-sm hidden whitespace-pre duration-500 transition-opacity group-hover:block',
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
                        'text-xs whitespace-pre duration-500 transition-opacity group-hover:hidden',
                        !expanded && 'opacity-0 overflow-hidden',
                      )}
                    >
                      {option?.title}
                    </h2>
                    <h2
                      className={cn(
                        'text-xs hidden whitespace-pre duration-500 transition-opacity group-hover:block',
                        !expanded && 'opacity-0 overflow-hidden',
                      )}
                    >
                      {option?.title}
                    </h2>
                  </NavLink>
                ))}
            </Fragment>
          ))
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
export function SidebarNavItemSkeleton() {
  return (
    <>
      {Array.from({ length: 15 }).map((_, index) => (
        <Skeleton
          key={index}
          className="flex items-center gap-3.5 py-3 px-4  rounded-md bg-sidebar-tab-color border-l-2 border-transparent"
        >
          <div className="w-24 h-5  rounded" />
        </Skeleton>
      ))}
    </>
  );
}
