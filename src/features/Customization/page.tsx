import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import LoginPageLogo from './components/login-page-logo';
import SidebarLogo from './components/sidebar-logo';
import { any } from 'zod';

const Customization = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [primaryColor, setPrimaryColor] = useState('');
  const [sidebarColor, setSidebarColor] = useState('');
  const [tabsColor, setTabsColor] = useState('#000000');

  const customStyles = `
  
  .text-primary {
    color: var(--primary-color);
  }
  .border-primary {
    border-color: var(--primary-color);
  }
    .bg-primary {
        background-color: var(--primary-color);
    }
`

const SidebarColor = `
 .text-primary {
      color: var(--primary-color);
    }
    .border-primary {
      border-color: var(--primary-color);
    }
    .bg-primary {
      background-color: var(--primary-color);
    }
  .bg-theme-basic {
    background-color: var(--bg-theme-basic);
  }
`;



  const styleSheet = document.createElement('style');
  if (primaryColor !== '') {
    styleSheet.innerText = customStyles;
    document.head.appendChild(styleSheet);
  }

 
 const sheet = document.createElement('sheet');
  if (primaryColor !== '') {
    sheet.innerText = customStyles;
    document.head.appendChild(sheet);
  }

  useEffect(() => {
    if (primaryColor !== '') {
      document.documentElement.style.setProperty('--bg-theme-basic', primaryColor);
    }
  }, [primaryColor]);

  useEffect(() => {
    if (primaryColor !== '') {
      document.documentElement.style.setProperty('--primary-color', primaryColor);
    }
  }, [primaryColor]);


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
          <div className="flex justify-center items-center">
            <LoginPageLogo />
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-center items-center gap-6 px-4">
          <div className="w-[80%]">
            <Typography variant="small" className="mb-3 flex flex-col items-center justify-center font-bold">
              Change Primary Color
            </Typography>
            <div className="flex flex-col lg:flex-row relative w-full">
              <input
                type="color"
                className="h-12 w-full rounded-2xl"
                value={primaryColor}
                defaultValue='#000000'
                onChange={(e) => setPrimaryColor(e.target.value)}
              />
              <div className="flex items-center justify-center pointer-events-none">
              <Typography variant="small" className="text-black drop-shadow-sm">
                {primaryColor || '#000000'}
              </Typography>
            </div>
            </div>
            
          </div>

          <div className="relative w-[80%]">
            <Typography variant="small" className="flex flex-col font-bold justify-center items-center mb-3">
              Change Sidebar Color
            </Typography>
            <div className="flex relative w-full">
              <input
                type="color"
                className="h-12 w-full rounded-2xl"
                onChange={(e) => setSidebarColor(e.target.value)}
                value={sidebarColor}
                defaultValue='#000000'
                
              />
              <div className="flex items-center justify-center pointer-events-none">
                <Typography variant="small" className="text-white drop-shadow-sm">
                  {sidebarColor || '#000000'}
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
