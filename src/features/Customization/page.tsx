import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { search, upload } from '@/http/generic-api';
import { useAuthStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment, useEffect, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Header, { HeaderPageTitle } from '../shared/header';
import Favicon from './components/favicon';
import LoginPageLogo from './components/login-page-logo';
import SidebarLogo from './components/sidebar-logo';
import LoadingButton from '@/components/common/loading-button';
import { useThemeStore } from '@/stores/theme';

interface CustomizationResponse {
  success: boolean;
  data?: {
    primaryColor?: string;
    sidebarColor?: string;
    tabsColor?: string;
    favicon?: string;
  };
}

const Customization = () => {
  const { expanded } = useSidebarStore();
  const { updateTheme, ...theme } = useThemeStore();
  const [sidebarFiles, setSidebarFiles] = useState<File[]>([]);
  const [loginPageFiles, setLoginPageFiles] = useState<File[]>([]);
  const [primaryColor, setPrimaryColor] = useState(theme.primaryColor || '#f28e1c');
  const [sidebarColor, setSidebarColor] = useState(theme.sidebarColor || '#222431');
  const [tabsColor, setTabsColor] = useState(theme.tabsColor || '#393a46');
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const faviconRef = useRef<any>(null);
  const { user } = useAuthStore();

  const methods = useForm({
    defaultValues: {
      color: '',
    },
  });

  const { handleSubmit } = methods;

  const applyColors = (primary: string, sidebar: string, tabs: string) => {
    document.documentElement.style.setProperty('--primary-color', primary);
    document.documentElement.style.setProperty('--sidebar-color', sidebar);
    document.documentElement.style.setProperty('--tabs-color', tabs);
  };

  // Fetch saved customizations on mount
  useEffect(() => {
    const fetchCustomizations = async () => {
      try {
        const response = (await search('customizations')) as CustomizationResponse;
        if (response.success && response.data) {
          const newPrimary = response.data.primaryColor || primaryColor;
          const newSidebar = response.data.sidebarColor || sidebarColor;
          const newTabs = response.data.tabsColor || tabsColor;
          setPrimaryColor(newPrimary);
          setSidebarColor(newSidebar);
          setTabsColor(newTabs);
          applyColors(newPrimary, newSidebar, newTabs);
          updateTheme({
            primaryColor: newPrimary,
            sidebarColor: newSidebar,
            tabsColor: newTabs,
            favicon: response.data.favicon,
          });
        }
      } catch (error) {
        console.error('Failed to fetch customizations:', error);
      }
    };
    fetchCustomizations();
  }, []);

  const handleColorChange = (colorType: 'primary' | 'sidebar' | 'tabs', event: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = event.target.value;

    switch (colorType) {
      case 'primary':
        setPrimaryColor(newColor);
        applyColors(newColor, sidebarColor, tabsColor);
        break;
      case 'sidebar':
        setSidebarColor(newColor);
        applyColors(primaryColor, newColor, tabsColor);
        break;
      case 'tabs':
        setTabsColor(newColor);
        applyColors(primaryColor, sidebarColor, newColor);
        break;
      default:
        break;
    }
  };

  const onSubmit = async () => {
    setLoading(true);
    try {
      if (sidebarFiles.length > 0) {
        updateTheme({ sideBarLogo: URL.createObjectURL(sidebarFiles[0]) });
        toast.success('Sidebar logo uploaded!');
      } else {
        updateTheme({ sideBarLogo: null });
      }

      if (loginPageFiles.length > 0) {
        toast.success('Login page logo uploaded!');
      }

      if (selectedFiles.length > 0) {
        faviconRef.current?.commitFavicon();
      } else {
        toast.error('No favicon selected.');
      }

      const formData = new FormData();
      formData.append('primaryColor', primaryColor);
      formData.append('sidebarColor', sidebarColor);
      formData.append('tabsColor', tabsColor);

      selectedFiles.forEach((file) => {
        formData.append('favicon', file);
      });

      sidebarFiles.forEach((file) => {
        formData.append('sideBarLogo', file);
      });

      loginPageFiles.forEach((file) => {
        formData.append('loginPageLogo', file);
      });

      const response = (await upload('customizations', formData)) as CustomizationResponse;

      if (response.success && response.data) {
        const newPrimary = response.data.primaryColor || primaryColor;
        const newSidebar = response.data.sidebarColor || sidebarColor;
        const newTabs = response.data.tabsColor || tabsColor;
        setPrimaryColor(newPrimary);
        setSidebarColor(newSidebar);
        setTabsColor(newTabs);
        applyColors(newPrimary, newSidebar, newTabs);

        // Update theme store with new colors
        updateTheme({
          primaryColor: newPrimary,
          sidebarColor: newSidebar,
          tabsColor: newTabs,
          favicon: response.data.favicon,
        });

        if (response.data.favicon) {
          document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
          const link = Object.assign(document.createElement('link'), {
            rel: 'icon',
            href: response.data.favicon,
          });
          document.head.appendChild(link);
        }

        toast.success('Customizations saved successfully!');
      } else {
        toast.error('Failed to save customizations.');
      }
    } catch (error) {
      toast.error('An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (theme.favicon) {
      document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
      const link = Object.assign(document.createElement('link'), {
        rel: 'icon',
        href: theme.favicon,
      });
      document.head.appendChild(link);
    }
  }, [theme.favicon]);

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