import { Fragment } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import cn from '@/utils/cn';
import { useSidebarStore } from '@/stores/sidebar';
import { Paths } from '@/constants';
import { useAuthStore } from '@/stores';
import './../shared.scss';

const SIDEBAR_ITEMS = [
  {
    path: Paths.DASHBOARD,
    title: 'Dashboard',
    extras: false,
    options: [],
    roles: ['SUPER_ADMIN', 'SUB_ADMIN', 'CUSTOMER'],
    account: 'both',
  },

];

const Sidebar = (): JSX.Element => {
  const { expanded, toggleExpanded, expandedMenus, setExpandedMenus } = useSidebarStore();

  const tabs = SIDEBAR_ITEMS;

  return (
    <aside
      className={cn(
        'bg-[#222431] relative min-h-screen duration-500 text-primary-foreground overflow-y-scroll no-scrollbar select-none space-y-4',
        expanded ? 'w-80' : 'w-16',
      )}
    >
      <button
        onClick={toggleExpanded}
        className="px-[7px] py-1 absolute right-[-20px] z-10 top-10 border border-white rounded-2xl bg-[#222431] flex justify-center"
      >
        <Menu />
      </button>
      <div className="relative ">
        <img src="/images/bCoderLogo2.png" className="w-[100%] p-10" alt="" />
      </div>
      {tabs.length > 0 &&
        tabs.map((menu, index) => (
          <Fragment key={index}>
            {menu.extras ? (
              <span
                onClick={() => setExpandedMenus(index)}
                className={cn(
                  'cursor-pointer group flex items-center gap-3.5 font-medium py-4 px-5 border-l-2 border-transparent',
                  {
                    'bg-gray-200/20 active': expandedMenus[index],
                    'hover:bg-gray-100/5': !expandedMenus[index],
                  },
                )}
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
                    'text-sm whitespace-pre duration-500 transition-opacity text-gray-400 group-hover:hidden',
                    !expanded && 'opacity-0 overflow-hidden',
                  )}
                >
                  {menu?.title}
                </h2>
                <h2
                  className={cn(
                    'text-sm hidden whitespace-pre duration-500 transition-opacity text-white group-hover:block',
                    !expanded && 'opacity-0 overflow-hidden',
                  )}
                >
                  {menu?.title}
                </h2>
                <img
                  src="/images/sidebar-inactive/Chevron Right.svg"
                  className={cn(
                    'ml-4 inactive block w-2 flex-shrink-0 group-hover:hidden transition-all duration-100',
                    expandedMenus[index] && 'rotate-90',
                  )}
                  alt="Chevron Right"
                />
                <img
                  src="/images/sidebar-active/Chevron Right.svg"
                  className={cn(
                    'ml-4 active hidden w-2 flex-shrink-0 group-hover:block transition-all duration-100',
                    expandedMenus[index] && 'rotate-90',
                  )}
                  alt="Chevron Right"
                />
              </span>
            ) : (
              <NavLink
                to={menu.path}
                className={({ isActive }) =>
                  cn('group flex items-center gap-3.5 font-medium border-l-2 py-4 px-5', {
                    'border-yellow-300 bg-gray-200/20 active': isActive,
                    'border-transparent hover:bg-gray-100/5': !isActive,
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
                    'text-sm whitespace-pre duration-500 transition-opacity text-gray-400 group-hover:hidden',
                    !expanded && 'opacity-0 overflow-hidden',
                  )}
                >
                  {menu?.title}
                </h2>
                <h2
                  className={cn(
                    'text-sm hidden whitespace-pre duration-500 transition-opacity text-white group-hover:block',
                    !expanded && 'opacity-0 overflow-hidden',
                  )}
                >
                  {menu?.title}
                </h2>
              </NavLink>
            )}
          </Fragment>
        ))}
      <div className="text-[#c9c9c7] text-center border-white">
        <p>Powered by BTeams</p>
      </div>
    </aside>
  );
};

export default Sidebar;
