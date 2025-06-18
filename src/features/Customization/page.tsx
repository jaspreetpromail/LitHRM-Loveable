import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { upload } from '@/http/generic-api';
import { useSidebarStore } from '@/stores';
import { useSidebarLogoStore } from '@/stores/sidebar-logo';
import cn from '@/utils/cn';
import { Fragment, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Header, { HeaderPageTitle } from '../shared/header';
import Favicon from './components/favicon';
import LoginPageLogo from './components/login-page-logo';
import SidebarLogo from './components/sidebar-logo';

const Customization = () => {
  const { expanded } = useSidebarStore();
  const { setLogoUrl } = useSidebarLogoStore();
  const [sidebarFiles, setSidebarFiles] = useState<File[]>([]);
  const [loginPageFiles, setLoginPageFiles] = useState<File[]>([]);
  const [primaryColor, setPrimaryColor] = useState('#f28e1c');
  const [sidebarColor, setSidebarColor] = useState('#222431');
  const [tabsColor, setTabsColor] = useState('#393a46');
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const faviconRef = useRef<any>(null);

  const methods = useForm({
    defaultValues: {
      color: '',
    },
  });

  const { handleSubmit } = methods;

  const updateGlobalStyles = (newPrimaryColor: string, newSidebarColor: string, newTabsColor: string) => {
    let styleSheet = document.getElementById('dynamic-colors-style') as HTMLStyleElement | null;

    if (!styleSheet) {
      styleSheet = document.createElement('style');
      styleSheet.id = 'dynamic-colors-style';
      document.head.appendChild(styleSheet);
    }

    styleSheet.innerText = `
      :root {
        --primary-color: ${newPrimaryColor};
        --sidebar-color: ${newSidebarColor};
        --tabs-color: ${newTabsColor};
      }
      .bg-primary {
        background-color: var(--primary-color);
      }
      .hover-primary:hover {
        background-color: var(--primary-color);
      }
      .text-primary {
        color: var(--primary-color);
      }
      .border-primary {
        border-color: var(--primary-color);
      }
      .bg-sidebar-color {
        background-color: var(--sidebar-color);
      }
      .bg-sidebar-tab-color {
        background-color: var(--tabs-color);
      }
    `;
  };

  const handleColorChange = (colorType: 'primary' | 'sidebar' | 'tabs', event: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = event.target.value;

    switch (colorType) {
      case 'primary':
        setPrimaryColor(newColor);
        updateGlobalStyles(newColor, sidebarColor, tabsColor);
        document.documentElement.style.setProperty('--primary-color', newColor);
        break;
      case 'sidebar':
        setSidebarColor(newColor);
        updateGlobalStyles(primaryColor, newColor, tabsColor);
        document.documentElement.style.setProperty('--sidebar-color', newColor);
        break;
      case 'tabs':
        setTabsColor(newColor);
        updateGlobalStyles(primaryColor, sidebarColor, newColor);
        document.documentElement.style.setProperty('--tabs-color', newColor);
        break;
      default:
        break;
    }
  };

  const onSubmit = async () => {
    setLoading(true);
    setTimeout(() => {
      if (sidebarFiles.length > 0) {
        setLogoUrl(URL.createObjectURL(sidebarFiles[0]));
        toast.success('Sidebar logo uploaded!');
      } else {
        setLogoUrl(null);
      }

      if (loginPageFiles.length > 0) {
        toast.success('Login page logo uploaded!');
      }
      if (selectedFiles.length > 0) {
        faviconRef.current?.commitFavicon();
      } else {
        toast.error('No favicon selected.');
      }

      console.log({
        Favicon,
        primaryColor,
        sidebarColor,
        tabsColor,
        sidebarFiles,
        loginPageFiles,
      });
      setLoading(false);
    }, 1000);

    const formData = new FormData();

    const payload = {
      primaryColor,
      sidebarColor,
      tabsColor,
    };

    selectedFiles.forEach((file) => {
      formData.append('favicon', file);
    });

    sidebarFiles.forEach((file) => {
      formData.append('sideBarLogo', file);
    });

    loginPageFiles.forEach((file) => {
      formData.append('loginPageLogo', file);
    });

    Object.entries(payload).forEach(([key, value]) => {
      formData.append(key, value);
    });

    try {
      const response = await upload('customizations', formData);

      if (response) {
        window.location.reload();
      }
      
    } catch (error) {}
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Customization</HeaderPageTitle>
      </Header>
      <SEO title="Customization | Bteam" description="Customization page for Bteam" name="Bteam" type="webapp" />

      <div
        className={cn(
          'flex-col space-y-4 justify-between bg-white rounded-lg box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] xl:h-[calc(100dvh-110px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 space-y-4 lg:mb-16 lg:gap-10 md:px-8">
          <div className="flex box-shadow mt-4 w-full xl:h-[200px] rounded-lg justify-center items-center">
            <SidebarLogo onFilesChange={setSidebarFiles} />
          </div>
          <div className="flex box-shadow mt-4 w-full xl:h-[200px] rounded-lg justify-center items-center">
            <Favicon ref={faviconRef} onFilesChange={setSelectedFiles} />
          </div>
          <div className="flex box-shadow w-full xl:h-[200px] rounded-lg justify-center items-center">
            <LoginPageLogo onFilesChange={setLoginPageFiles} />
          </div>
        </div>

        <FormProvider {...methods}>
          <Form {...methods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 md:ml-8">
              <div className="grid grid-cols-1 w-max px-8 py-6 items-center justify-center gap-10 box-shadow rounded-lg overflow-auto no-scrollbar">
                {/* Primary Color */}
                <div className="flex flex-col md:flex-row gap-4 w-full items-center justify-center">
                  <Typography variant="body-small" className="flex flex-col">
                    Change Primary Color
                  </Typography>
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="text"
                      className="border rounded px-2 py-1 w-24 text-center text-xs"
                      placeholder="#FF5C23"
                      value={primaryColor}
                      onChange={(e) => handleColorChange('primary', e)}
                    />
                    <div className="h-4 w-4 rounded-full border-2" style={{ backgroundColor: primaryColor }} />
                  </div>
                </div>

                {/* Sidebar Color */}
                <div className="flex flex-col md:flex-row gap-4 w-full items-center justify-center">
                  <Typography variant="body-small" className="flex flex-col">
                    Change Sidebar Color
                  </Typography>
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="text"
                      value={sidebarColor}
                      onChange={(e) => handleColorChange('sidebar', e)}
                      className="border rounded px-2 py-1 w-24 text-center text-xs"
                      placeholder="#FF5C23"
                    />
                    <div className="h-4 w-4 rounded-full border-2" style={{ backgroundColor: sidebarColor }} />
                  </div>
                </div>

                {/* Tabs Color */}
                <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full items-center justify-center">
                  <Typography variant="body-small" className="flex flex-col">
                    Change Tabs Color
                  </Typography>
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="text"
                      value={tabsColor}
                      onChange={(e) => handleColorChange('tabs', e)}
                      className="border rounded px-2 py-1 w-24 text-center text-xs"
                      placeholder="#FF5C23"
                    />
                    <div className="h-4 w-4 rounded-full border-2" style={{ backgroundColor: tabsColor }} />
                  </div>
                </div>
              </div>

              <div className="flex h-full items-end justify-center">
                <LoadingButton isLoading={loading} className="py-2 px-14 mt-20 font-bold">
                  Submit
                </LoadingButton>
              </div>
            </form>
          </Form>
        </FormProvider>
      </div>
    </Fragment>
  );
};

export default Customization;
