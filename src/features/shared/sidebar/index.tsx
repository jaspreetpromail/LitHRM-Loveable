import { Typography } from '@/components/common/typography';
import { Skeleton } from '@/components/ui/skeleton';
import { Paths } from '@/constants';
import { useMediaQuery } from '@/hooks';
import { useRefetchPermissions } from '@/hooks/permissions';
import { useAuthStore } from '@/stores';
import { useSidebarStore } from '@/stores/sidebar';
import { useThemeStore } from '@/stores/theme';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { ChevronRight } from 'lucide-react';
import { Fragment, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './../shared.scss';
import {
  administratorIcon,
  applicationsIcon,
  assetsIcon,
  attendanceIcon,
  calendarIcon,
  clientsIcon,
  customizationIcon,
  dashboardIcon,
  departmentIcon,
  designationIcon,
  employeeIcon,
  expensesIcon,
  jobsIcon,
  leaveBalanceIcon,
  leaveBalanceLogsIcon,
  leaveListIcon,
  leaveRulesIcon,
  leavesIcon,
  leaveTypesIcon,
  menuIcon,
  noticeBoardIcon,
  permissionIcon,
  plansIcon,
  policiesIcon,
  projectsIcon,
  ratingFactorsIcon,
  ratingIcon,
  ratingManagementIcon,
  referenceCodeIcon,
  salaryIcon,
  salaryStructureIcon,
  settingsIcon,
  templateIcon,
  timelinesIcon,
  valuesIcon,
  workShiftIcon
} from './sidebar-icons';

const SIDEBAR_ITEMS = [
  {
    path: Paths.DASHBOARD,
    title: 'Dashboard',
    extras: false,
    default: true,
    options: [],
    name: 'leaves',
    icon: dashboardIcon,
  },
  {
    path: Paths.EMPLOYEES,
    title: 'Employees',
    extras: false,
    options: [],
    default: false,
    name: 'employees',
    icon: employeeIcon,
  },
  {
    path: Paths.ATTENDANCE,
    title: 'Attendance',
    extras: false,
    options: [],
    default: false,
    name: 'attendances',
    icon: attendanceIcon,
  },

  {
    path: Paths.PROJECT_TASK,
    title: 'Project Task',
    extras: false,
    default: true,
    options: [],
    name: 'projectTask',
    icon: timelinesIcon,
  },
  {
    path: Paths.LEAVES_LIST,
    title: 'Leaves',
    extras: true,
    name: 'leaves',
    default: false,
    icon: leavesIcon,
    options: [
      {
        path: Paths.LEAVES_LIST,
        title: 'Leave List',
        extras: true,
        name: 'leaves',
        default: false,
        icon: leaveListIcon,
      },
      {
        path: Paths.LEAVE_TYPES,
        title: 'Leave Types',
        extras: true,
        name: 'leaveTypes',
        default: false,
        icon: leaveTypesIcon,
      },
      {
        path: Paths.LEAVE_BALANCE,
        title: 'Leave Balance',
        extras: true,
        options: [],
        name: 'leaveBalances',
        default: false,
        icon: leaveBalanceIcon,
      },
      {
        path: Paths.LEAVE_NOTICE_RULE,
        title: 'Leave Rules',
        extras: true,
        name: 'leaveRules',
        defalut: false,
        icon: leaveRulesIcon,
      },
      {
        path: Paths.LEAVE_BALANCE_LOGS,
        title: 'Leave Balance Logs',
        extras: true,
        name: 'leaveBalanceLogs',
        defalut: false,
        icon: leaveBalanceLogsIcon,
      },
    ],
  },

  {
    path: Paths.MY_RATING,
    title: 'Rating',
    extras: false,
    options: [],
    name: 'assignedRatings',
    icon: ratingIcon,
  },
  {
    path: Paths.SALARY,
    title: 'Salary',
    extras: false,
    options: [],
    name: 'salaries',
    default: false,
    icon: salaryIcon,
  },

  // {
  //   path: Paths.NOTICE_BOARD,
  //   title: 'Notice Board',
  //   extras: false,
  //   options: [],
  //   name: 'noticeBoard',
  //   default: true,
  //   icon: noticeBoardIcon,
  // },
  {
    path: Paths.POLICIES,
    title: 'Policies',
    extras: false,
    options: [],
    name: 'policies',
    default: false,
    icon: policiesIcon,
  },
  {
    path: Paths.PROJECTS,
    title: 'Projects',
    extras: false,
    options: [],
    name: 'projects',
    default: false,
    icon: projectsIcon,
  },
  {
    path: Paths.CALENDAR,
    title: 'Holidays',
    extras: false,
    options: [],
    name: 'holidays',
    default: false,
    icon: calendarIcon,
  },

  {
    path: Paths.WORK_SHIFT,
    title: 'Work Shift',
    extras: false,
    options: [],
    name: 'workWeekAndShifts',
    default: false,
    icon: workShiftIcon,
  },

  {
    path: Paths.JOBS,
    title: 'Jobs',
    extras: false,
    options: [],
    name: 'jobs',
    default: false,
    icon: jobsIcon,
  },
  {
    path: Paths.APPLICATIONS,
    title: 'Applications',
    extras: false,
    options: [],
    name: 'applications',
    default: false,
    icon: applicationsIcon,
  },
  {
    path: Paths.PERMISSION,
    title: 'Roles',
    extras: false,
    options: [],
    name: 'roles',
    default: false,
    icon: permissionIcon,
  },
  {
    path: Paths.ASSETS,
    title: 'Assets',
    extras: false,
    options: [],
    name: 'assetDetails',
    default: false,
    icon: assetsIcon,
  },
  {
    path: Paths.REFERENCE_CODE,
    title: 'Reference Code',
    extras: false,
    options: [],
    name: 'referenceCodes',
    default: false,
    icon: referenceCodeIcon,
  },
  {
    path: Paths.EXPENSES,
    title: 'Expenses',
    extras: false,
    options: [],
    name: 'expenses',
    default: false,
    icon: expensesIcon,
  },
  {
    path: Paths.SETTINGS,
    title: 'Settings',
    extras: false,
    options: [],
    name: 'settings',
    default: true,
    icon: settingsIcon,
  },
  {
    path: Paths.TEMPLATES,
    title: 'Templates',
    extras: false,
    options: [],
    name: 'templates',
    default: true,
    icon: templateIcon,
  },
  {
    path: Paths.ADMINISTRATOR,
    title: 'Administrator',
    extras: true,
    name: 'administrator',
    default: false,
    icon: administratorIcon,

    options: [
      {
        path: Paths.DEPARTMENT,
        title: 'Department',
        extras: false,
        default: false,
        name: 'departments',
        icon: departmentIcon,
      },
      {
        path: Paths.DESIGNATION,
        title: 'Designation',
        extras: false,
        default: false,
        name: 'designations',
        icon: designationIcon,
      },
      {
        path: Paths.RATING_FACTORS,
        title: 'Rating Factors',
        extras: false,
        default: false,
        name: 'ratingFactors',
        icon: ratingFactorsIcon,
      },
      {
        path: Paths.VALUES,
        title: 'Values',
        extras: false,
        default: false,
        name: 'ratingValues',
        icon: valuesIcon,
      },
      {
        path: Paths.RATING_MANAGEMENT,
        title: 'Rating Management',
        extras: false,
        default: false,
        name: 'departmentRatingFactors',
        icon: ratingManagementIcon,
      },
      {
        path: Paths.SALARY_STRUCTURE,
        title: 'Salary Structure',
        default: false,
        name: 'salaryStructureTypes',
        extras: false,
        icon: salaryStructureIcon,
      },
      {
        path: Paths.CUSTOMIZATION,
        title: 'Customization',
        default: false,
        name: 'customizations',
        extras: false,
        icon: customizationIcon,
      },
    ],
  },
];

const SUPER_ADMIN_TABS = [
  {
    path: Paths.CLIENTS,
    title: 'Clients',
    extras: false,
    options: [],
    name: 'clients',
    default: false,
    icon: clientsIcon,
  },
  {
    path: Paths.PERMISSION,
    title: 'Roles',
    extras: false,
    options: [],
    default: false,
    name: 'permission',
    icon: permissionIcon,
  },
  {
    path: Paths.PLANS,
    title: 'Plans',
    extras: false,
    options: [],
    default: false,
    name: 'plans',
    icon: plansIcon,
  },
  {
    path: Paths.TEMPLATES,
    title: 'Templates',
    extras: false,
    options: [],
    name: 'templates',
    default: true,
    icon: templateIcon,
  },
  {
    path: Paths.SETTINGS,
    title: 'Settings',
    extras: false,
    options: [],
    name: 'settings',
    default: true,
    icon: settingsIcon,
  },
];

const Sidebar = (): JSX.Element => {
  const { expanded, toggleExpanded, isSmallExpanded, expandedMenus, setExpandedMenus, clearExpandedMenus } =
    useSidebarStore();
  const { user } = useAuthStore();
  const { permissions } = useUserPermissionsStore();
  const { loading } = useRefetchPermissions();
  const role_type = user?.role?.code;
  const location = useLocation();

  const hasPermission = (tab: string): boolean => {
    if (!permissions) return false;
    const filteredPermissions = permissions.filter((item: any) => item.type === 'ui');
    const v = filteredPermissions.some((item: any) => item.module === tab);
    return v;
  };

  const tabs = SIDEBAR_ITEMS.filter((tab) => {
    // if (tab.name === 'settings' && role_type === 'ORGANIZATION') { 
    //   return false;
    // }

    if (tab.name === 'templates' && role_type !== 'ORGANIZATION') {
      return false;
    }

    if (tab.extras) return true;
    if (tab.default) return true;

    const hasTabPermission = hasPermission(tab.name);
    const hasOptionPermissions = tab.options?.some((option) => hasPermission(option.name));

    return hasTabPermission || hasOptionPermissions;
  })
    .map((item) => {
      if (item.options?.length) {
        const filtered_options = item.options.filter((option) => hasPermission(option.name));

        if (!filtered_options.length && !hasPermission(item.name)) return null;

        return {
          ...item,
          options: filtered_options,
        };
      }
      return item;
    })
    .filter(Boolean);

  const isAboveMediumScreens = useMediaQuery('(max-width:768px)');
  const { sideBarLogo, tabsTextColor } = useThemeStore();

  useEffect(() => {
    if (isAboveMediumScreens) {
      isSmallExpanded();
    }
  }, [isAboveMediumScreens]);

  useEffect(() => {
    const activeIndex = tabs.findIndex((item) => item?.options?.some((i) => location.pathname.includes(i.path)));
    if (activeIndex > -1) {
      setExpandedMenus(activeIndex, true);
    } else {
      clearExpandedMenus();
    }
  }, [location.pathname]);

  const { setExpanded } = useSidebarStore();
  const isSmallScreen = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    if (isSmallScreen) {
      isSmallExpanded();
    } else {
      setExpanded(true);
    }
  }, [isSmallScreen, isSmallExpanded, setExpanded]);

  const sidebar_tabs = role_type === 'SUPER_ADMIN' ? SUPER_ADMIN_TABS : tabs;

  return (
    <aside
      className={cn(
        'bg-sidebar-color h-full p-4 relative duration-500 text-primary-foreground select-none',
        expanded ? 'w-64 min-w-64' : 'min-w-20 w-20',
      )}
    >
      {/* <button
        onClick={toggleExpanded}
        className="md:flex items-center hidden px-2 py-2 absolute -right-4 top-10 border border-white rounded-xl justify-center"
        style={{
          backgroundColor: 'var(--sidebar-color)',
        }}
      >
        {menuIcon(tabsTextColor || 'currentColor')}
      </button> */}

      <button
        onClick={toggleExpanded}
        className="flex items-center px-2 py-2 absolute -right-4 top-10 border border-white rounded-xl justify-center"
        style={{ backgroundColor: 'var(--sidebar-color)' }}
      >
        {menuIcon(tabsTextColor || 'currentColor')}
      </button>

      {loading ? (
        <SidebarNavItemSkeleton />
      ) : (
        <>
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
            {sidebar_tabs.length > 0 &&
              sidebar_tabs.map((menu, index) => (
                <Fragment key={index}>
                  {menu?.extras ? (
                    <span
                      onClick={() => setExpandedMenus(index)}
                      className={cn(
                        'group bg-sidebar-tab-color flex items-center justify-between gap-3.5 font-medium  py-3 px-4 rounded-md',
                        {
                          active: expandedMenus[index],
                          'border-transparent': !expandedMenus[index],
                        },
                      )}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="h-5 w-5">{menu.icon}</div>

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
                          'ml-4 inactive block w-5 h-5 flex-shrink-0 group-hover:hidden transition-all duration-100',
                          expandedMenus[index] && 'rotate-90',
                        )}
                      />
                      <ChevronRight
                        color="currentColor"
                        className={cn(
                          'ml-4 active hidden w-4 h-4 flex-shrink-0 group-hover:block transition-all duration-100',
                          expandedMenus[index] && 'rotate-90',
                        )}
                      />
                    </span>
                  ) : (
                    <NavLink
                      to={menu?.path || ''}
                      className={({ isActive }) =>
                        cn('group bg-sidebar-tab-color flex items-center gap-3.5 font-medium  py-3 px-4 rounded-md', {
                          active: isActive,
                          'border-transparent': !isActive,
                        })
                      }
                    >
                      <div className="h-5 w-5">{menu?.icon}</div>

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
                    menu?.options &&
                    menu?.options?.length > 0 &&
                    menu?.options?.map((option) => (
                      <NavLink
                        key={option.title}
                        to={option.path}
                        className={({ isActive }) =>
                          cn(
                            'group bg-sidebar-tab-color flex items-center gap-3.5 font-medium  py-3 px-4 rounded-md',
                            {
                              active: isActive,
                              'border-transparent': !isActive,
                            },
                            expanded && 'transition-all duration-200 ml-4',
                          )
                        }
                      >
                        <div className="h-5 w-5">{option.icon}</div>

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
              ))}
          </div>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
export function SidebarNavItemSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className={cn('h-16 flex duration-500 transition-opacity justify-center px-5 pb-5 m-0')}>
        <Skeleton className="h-4"> </Skeleton>
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: 15 }).map((_, index) => (
          <Skeleton
            key={index}
            className="flex items-center gap-3.5 py-3 px-4 rounded-md bg-sidebar-tab-color  border-transparent"
          >
            <div className="w-24 h-5  rounded" />
          </Skeleton>
        ))}
      </div>
    </div>
  );
}
