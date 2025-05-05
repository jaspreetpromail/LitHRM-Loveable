import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import LoginPageLogo from './components/login-page-logo';
import SidebarLogo from './components/sidebar-logo';

const Customization = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [primaryColor, setPrimaryColor] = useState('#000000');
  const [sidebarColor, setSidebarColor] = useState('#000000');
  const [tabsColor, setTabsColor] = useState('#000000');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Customization</HeaderPageTitle>
      </Header>
      <SEO title="Customization | Bteam" description="Customization page for Bteam" name="Bteam" type="webapp" />

      <div
        className={cn(
          'space-y-6 bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="flex justify-center items-center">
            <SidebarLogo />
          </div>
          <div className='flex justify-center items-center'>
            <LoginPageLogo />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
          <div className="relative w-full lg:w-full">
            <Typography variant="small" className="flex flex-col font-bold justify-center items-center mb-3">
              Change Primary Color
            </Typography>

            <div className="relative w-full">
              <input
                type="color"
                className="bg-white h-12 w-full rounded-2xl"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Typography variant="small" className="text-white drop-shadow-sm">
                  {primaryColor}
                </Typography>
              </div>
            </div>
          </div>

          <div className="relative w-full lg:w-full">
            <Typography variant="small" className="flex flex-col font-bold justify-center items-center mb-3">
              Change Sidebar Color
            </Typography>
            <div className="relative w-full">
              <input
                type="color"
                className="bg-white h-12 w-full rounded-2xl"
                onChange={(e) => setSidebarColor(e.target.value)}
                value={sidebarColor}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Typography variant="small" className="text-white drop-shadow-sm">
                  {sidebarColor}
                </Typography>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
          <div className="relative w-full lg:w-full">
            <Typography variant="small" className="flex flex-col font-bold justify-center items-center mb-3">
              Change Tabs Color
            </Typography>
            <div className="relative w-full">
              <input
                type="color"
                className="bg-white h-12 w-[100%] rounded-2xl"
                onChange={(e) => setTabsColor(e.target.value)}
                placeholder="change color"
                value={tabsColor}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Typography variant="small" className="text-white drop-shadow-sm">
                  {tabsColor}
                </Typography>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-[17%] h-full">
          <LoadingButton isLoading={loading} className="w-[15%] py-2 px-14 font-bold">
            Submit
          </LoadingButton>
        </div>
      </div>
    </Fragment>
  );
};
export default Customization;
