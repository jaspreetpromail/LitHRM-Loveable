import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { upload } from '@/http/generic-api';
import { useAuthStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment, useEffect, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Header, { HeaderPageTitle } from '../shared/header';
import Favicon from './components/favicon';
import LoginPageLogo from './components/login-page-logo';
import SidebarLogo from './components/sidebar-logo';
import { useThemeStore } from '@/stores/theme';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface CustomizationResponse {
  primaryColor: string;
  sidebarColor: string;
  tabsColor: string;
  favicon: string;
  tabsTextColor: string;
  tabsHoverColor: string;
  tabsTextHoverColor: string;
  buttonHoverColor: string;
  buttonTextColor: string;
  buttonTextHoverColor: string;
} 

const Customization = () => {
  const { expanded } = useSidebarStore();
  const { updateTheme, ...theme } = useThemeStore();
  const [sidebarFiles, setSidebarFiles] = useState<File[]>([]);
  const [loginPageFiles, setLoginPageFiles] = useState<File[]>([]);
  const [primaryColor, setPrimaryColor] = useState('#FF5C23');
  const [sidebarColor, setSidebarColor] = useState('#222431');
  const [tabsColor, setTabsColor] = useState('#393A46');
  const [tabsTextColor, setTabsTextColor] = useState('#FFFFFF');
  const [buttonTextColor, setButtonTextColor] = useState('#FFFFFF');
  const [tabsHoverColor, setTabsHoverColor] = useState('#4A4B57');
  const [tabsTextHoverColor, setTabsTextHoverColor] = useState('#FFFFFF');
  const [buttonHoverColor, setButtonHoverColor] = useState('#4A4B57');
  const [buttonTextHoverColor, setButtonTextHoverColor] = useState('#FFFFFF');
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const faviconRef = useRef<any>(null);
  const { user } = useAuthStore();
  const { hasPermission } = useUserPermissionsStore();

  const methods = useForm({
    defaultValues: {
      primaryColor: '#FF5C23',
      sidebarColor: '#222431',
      tabsColor: '#393A46',
      tabsTextColor: '#FFFFFF',
      buttonTextColor: '#FFFFFF',
      tabsHoverColor: '#4A4B57',
      tabsTextHoverColor: '#FFFFFF',
      buttonHoverColor: '#4A4B57',
      buttonTextHoverColor: '#FFFFFF',
    },
  });

  const { handleSubmit, setValue, reset } = methods;

  const applyColors = (
    primary: string,
    sidebar: string,
    tabs: string,
    tabsText: string,
    buttonText: string,
    tabsHover: string,
    tabsTextHover: string,
    buttonHover: string,
    buttonTextHover: string,
  ) => {
    console.log('Applying tabsTextColor:', tabsText);
    document.documentElement.style.setProperty('--primary-color', primary);
    document.documentElement.style.setProperty('--sidebar-color', sidebar);
    document.documentElement.style.setProperty('--tabs-color', tabs);
    document.documentElement.style.setProperty('--tabs-text-color', tabsText);
    document.documentElement.style.setProperty('--button-text-color', buttonText);
    document.documentElement.style.setProperty('--tabs-hover-color', tabsHover);
    document.documentElement.style.setProperty('--tabs-text-hover-color', tabsTextHover);
    document.documentElement.style.setProperty('--button-hover-color', buttonHover);
    document.documentElement.style.setProperty('--button-text-hover-color', buttonTextHover);
    document.documentElement.style.setProperty('--text-basic', tabsText);
  };

  const handleColorChange = (
    colorType:
      | 'primaryColor'
      | 'sidebarColor'
      | 'tabsColor'
      | 'tabsTextColor'
      | 'buttonTextColor'
      | 'tabsHoverColor'
      | 'tabsTextHoverColor'
      | 'buttonHoverColor'
      | 'buttonTextHoverColor',
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newColor = event.target.value;
    console.log(`Color change for ${colorType}:`, newColor);

    setValue(colorType, newColor);

    switch (colorType) {
      case 'primaryColor':
        setPrimaryColor(newColor);
        applyColors(
          newColor,
          sidebarColor,
          tabsColor,
          tabsTextColor,
          buttonTextColor,
          tabsHoverColor,
          tabsTextHoverColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'sidebarColor':
        setSidebarColor(newColor);
        applyColors(
          primaryColor,
          newColor,
          tabsColor,
          tabsTextColor,
          buttonTextColor,
          tabsHoverColor,
          tabsTextHoverColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'tabsColor':
        setTabsColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          newColor,
          tabsTextColor,
          buttonTextColor,
          tabsHoverColor,
          tabsTextHoverColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'tabsTextColor':
        setTabsTextColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          tabsColor,
          newColor,
          buttonTextColor,
          tabsHoverColor,
          tabsTextHoverColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'buttonTextColor':
        setButtonTextColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          tabsColor,
          tabsTextColor,
          newColor,
          tabsHoverColor,
          tabsTextHoverColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'tabsHoverColor':
        setTabsHoverColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          tabsColor,
          tabsTextColor,
          buttonTextColor,
          newColor,
          tabsTextHoverColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'tabsTextHoverColor':
        setTabsTextHoverColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          tabsColor,
          tabsTextColor,
          buttonTextColor,
          tabsHoverColor,
          newColor,
          buttonHoverColor,
          buttonTextHoverColor,
        );
        break;
      case 'buttonHoverColor':
        setButtonHoverColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          tabsColor,
          tabsTextColor,
          buttonTextColor,
          tabsHoverColor,
          tabsTextHoverColor,
          newColor,
          buttonTextHoverColor,
        );
        break;
      case 'buttonTextHoverColor':
        setButtonTextHoverColor(newColor);
        applyColors(
          primaryColor,
          sidebarColor,
          tabsColor,
          tabsTextColor,
          buttonTextColor,
          tabsHoverColor,
          tabsTextHoverColor,
          buttonHoverColor,
          newColor,
        );
        break;
    }
  };

  const onSubmit = async () => {
    try {
       if (!hasPermission('customizations', 'upload')) {
        return;
      }
      setLoading(true);

      if (sidebarFiles.length > 0) {
        updateTheme({ sideBarLogo: URL.createObjectURL(sidebarFiles[0]) });
        toast.success('Sidebar logo uploaded!');
      }
      if (loginPageFiles.length > 0) {
        toast.success('Login page logo uploaded!');
      }
      if (selectedFiles.length > 0) {
        faviconRef.current?.commitFavicon();
      }

      const formData = new FormData();
      formData.append('primaryColor', primaryColor);
      formData.append('sidebarColor', sidebarColor);
      formData.append('tabsColor', tabsColor);
      formData.append('tabsTextColor', tabsTextColor);
      formData.append('tabsHoverColor', tabsHoverColor);
      formData.append('tabsTextHoverColor', tabsTextHoverColor);
      formData.append('buttonHoverColor', buttonHoverColor);
      formData.append('buttonTextColor', buttonTextColor);
      formData.append('buttonTextHoverColor', buttonTextHoverColor);

      selectedFiles.forEach((file) => formData.append('favicon', file));
      sidebarFiles.forEach((file) => formData.append('sideBarLogo', file));
      loginPageFiles.forEach((file) => formData.append('loginPageLogo', file));

      console.log('Submitting FormData:', { tabsTextColor });

      const response = await upload<any, CustomizationResponse>('customizations', formData);
      if (response) {
        const newPrimary = response.primaryColor || primaryColor;
        const newSidebar = response.sidebarColor || sidebarColor;
        const newTabs = response.tabsColor || tabsColor;
        const newTabsText = response.tabsTextColor || tabsTextColor;
        const newTabsHover = response.tabsHoverColor || tabsHoverColor;
        const newTabsTextHover = response.tabsTextHoverColor || tabsTextHoverColor;
        const newButtonHover = response.buttonHoverColor || buttonHoverColor;
        const newButtonText = response.buttonTextColor || buttonTextColor;
        const newButtonTextHover = response.buttonTextHoverColor || buttonTextHoverColor;

        setPrimaryColor(newPrimary);
        setSidebarColor(newSidebar);
        setTabsColor(newTabs);
        setTabsTextColor(newTabsText);
        setTabsHoverColor(newTabsHover);
        setTabsTextHoverColor(newTabsTextHover);
        setButtonHoverColor(newButtonHover);
        setButtonTextColor(newButtonText);
        setButtonTextHoverColor(newButtonTextHover);

        applyColors(
          newPrimary,
          newSidebar,
          newTabs,
          newTabsText,
          newButtonText,
          newTabsHover,
          newTabsTextHover,
          newButtonHover,
          newButtonTextHover,
        );

        updateTheme({
          primaryColor: newPrimary,
          sidebarColor: newSidebar,
          tabsColor: newTabs,
          tabsTextColor: newTabsText,
          tabsHoverColor: newTabsHover,
          tabsTextHoverColor: newTabsTextHover,
          buttonHoverColor: newButtonHover,
          buttonTextColor: newButtonText,
          buttonTextHoverColor: newButtonTextHover,
          favicon: response.favicon,
        });

        console.log('Theme Updated:', { tabsTextColor: newTabsText }); // Debug theme update

        reset({
          primaryColor: newPrimary,
          sidebarColor: newSidebar,
          tabsColor: newTabs,
          tabsTextColor: newTabsText,
          buttonTextColor: newButtonText,
          tabsHoverColor: newTabsHover,
          tabsTextHoverColor: newTabsTextHover,
          buttonHoverColor: newButtonHover,
          buttonTextHoverColor: newButtonTextHover,
        });

        if (response.favicon) {
          document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
          const link = Object.assign(document.createElement('link'), {
            rel: 'icon',
            href: response.favicon,
          });
          document.head.appendChild(link);
        }

        toast.success('Customizations saved successfully!');
      } else {
        toast.error('No response from server. Changes may not have saved.');
      }
    } catch (error: any) {
      console.error('Submit Error:', error);
      toast.error(error.message || 'Failed to save customizations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const defaults = {
      primaryColor: '#FF5C23',
      sidebarColor: '#222431',
      tabsColor: '#393A46',
      tabsTextColor: '#FFFFFF',
      buttonTextColor: '#FFFFFF',
      tabsHoverColor: '#4A4B57',
      tabsTextHoverColor: '#FFFFFF',
      buttonHoverColor: '#4A4B57',
      buttonTextHoverColor: '#FFFFFF',
    };

    const newPrimary = theme.primaryColor || defaults.primaryColor;
    const newSidebar = theme.sidebarColor || defaults.sidebarColor;
    const newTabs = theme.tabsColor || defaults.tabsColor;
    const newTabsText = theme.tabsTextColor || defaults.tabsTextColor;
    const newButtonText = theme.buttonTextColor || defaults.buttonTextColor;
    const newTabsHover = theme.tabsHoverColor || defaults.tabsHoverColor;
    const newTabsTextHover = theme.tabsTextHoverColor || defaults.tabsTextHoverColor;
    const newButtonHover = theme.buttonHoverColor || defaults.buttonHoverColor;
    const newButtonTextHover = theme.buttonTextHoverColor || defaults.buttonTextHoverColor;

    setPrimaryColor(newPrimary);
    setSidebarColor(newSidebar);
    setTabsColor(newTabs);
    setTabsTextColor(newTabsText);
    setButtonTextColor(newButtonText);
    setTabsHoverColor(newTabsHover);
    setTabsTextHoverColor(newTabsTextHover);
    setButtonHoverColor(newButtonHover);
    setButtonTextHoverColor(newButtonTextHover);

    setValue('primaryColor', newPrimary);
    setValue('sidebarColor', newSidebar);
    setValue('tabsColor', newTabs);
    setValue('tabsTextColor', newTabsText);
    setValue('buttonTextColor', newButtonText);
    setValue('tabsHoverColor', newTabsHover);
    setValue('tabsTextHoverColor', newTabsTextHover);
    setValue('buttonHoverColor', newButtonHover);
    setValue('buttonTextHoverColor', newButtonTextHover);

    console.log('Setting form value for tabsTextColor:', newTabsText);
    applyColors(
      newPrimary,
      newSidebar,
      newTabs,
      newTabsText,
      newButtonText,
      newTabsHover,
      newTabsTextHover,
      newButtonHover,
      newButtonTextHover,
    );

    console.log('Theme State on Mount:', {
      primaryColor: newPrimary,
      sidebarColor: newSidebar,
      tabsColor: newTabs,
      tabsTextColor: newTabsText,
      buttonTextColor: newButtonText,
      tabsHoverColor: newTabsHover,
      tabsTextHoverColor: newTabsTextHover,
      buttonHoverColor: newButtonHover,
      buttonTextHoverColor: newButtonTextHover,
      favicon: theme.favicon,
    });

    if (theme.favicon) {
      document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
      const link = Object.assign(document.createElement('link'), {
        rel: 'icon',
        href: theme.favicon,
      });
      document.head.appendChild(link);
    }
  }, [
    theme.primaryColor,
    theme.sidebarColor,
    theme.tabsColor,
    theme.tabsTextColor,
    theme.buttonTextColor,
    theme.tabsHoverColor,
    theme.tabsTextHoverColor,
    theme.buttonHoverColor,
    theme.buttonTextHoverColor,
    theme.favicon,
    setValue,
  ]);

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
            <form onSubmit={handleSubmit(onSubmit)} className="md:ml-8">
              <div className="flex flex-col md:flex-row space-x-6 justify-center gap-4 mr-8">
                <div className="grid grid-cols-1 w-max px-8 py-6 items-start justify-start gap-10 box-shadow rounded-lg overflow-auto no-scrollbar">
                  {/* Primary Color */}
                  <div className="flex flex-col md:flex-row gap-4 w-full">
                    <Typography variant="body-small">Change Primary Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('primaryColor')}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#FF5C23"
                        value={primaryColor}
                        onChange={(e) => handleColorChange('primaryColor', e)}
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={(e) => handleColorChange('primaryColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border cursor-pointer"
                          style={{ backgroundColor: primaryColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Sidebar Color */}
                  <div className="flex flex-col md:flex-row gap-4 w-full">
                    <Typography variant="body-small">Change Sidebar Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('sidebarColor')}
                        value={sidebarColor}
                        onChange={(e) => handleColorChange('sidebarColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#222431"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={sidebarColor}
                          onChange={(e) => handleColorChange('sidebarColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: sidebarColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Tabs Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Tabs Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('tabsColor')}
                        value={tabsColor}
                        onChange={(e) => handleColorChange('tabsColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#393A46"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={tabsColor}
                          onChange={(e) => handleColorChange('tabsColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: tabsColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Tabs Text Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Tabs Text Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('tabsTextColor')}
                        value={tabsTextColor}
                        onChange={(e) => handleColorChange('tabsTextColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#FFFFFF"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={tabsTextColor}
                          onChange={(e) => handleColorChange('tabsTextColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: tabsTextColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Button Text Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Button Text Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('buttonTextColor')}
                        value={buttonTextColor}
                        onChange={(e) => handleColorChange('buttonTextColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#FFFFFF"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={buttonTextColor}
                          onChange={(e) => handleColorChange('buttonTextColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: buttonTextColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 w-max px-6 py-6 items-start justify-start gap-10 box-shadow rounded-lg overflow-auto no-scrollbar">
                  {/* Tabs Hover Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Tabs Hover Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('tabsHoverColor')}
                        value={tabsHoverColor}
                        onChange={(e) => handleColorChange('tabsHoverColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#4A4B57"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={tabsHoverColor}
                          onChange={(e) => handleColorChange('tabsHoverColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: tabsHoverColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Tabs Text Hover Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Tabs Text Hover Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('tabsTextHoverColor')}
                        value={tabsTextHoverColor}
                        onChange={(e) => handleColorChange('tabsTextHoverColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#FFFFFF"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={tabsTextHoverColor}
                          onChange={(e) => handleColorChange('tabsTextHoverColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: tabsTextHoverColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Button Hover Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Button Hover Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('buttonHoverColor')}
                        value={buttonHoverColor}
                        onChange={(e) => handleColorChange('buttonHoverColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#4A4B57"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={buttonHoverColor}
                          onChange={(e) => handleColorChange('buttonHoverColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: buttonHoverColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Button Text Hover Color */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-9 w-full">
                    <Typography variant="body-small">Change Button Text Hover Color</Typography>
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="text"
                        {...methods.register('buttonTextHoverColor')}
                        value={buttonTextHoverColor}
                        onChange={(e) => handleColorChange('buttonTextHoverColor', e)}
                        className="border rounded px-2 py-1 w-24 text-center text-xs"
                        placeholder="#FFFFFF"
                      />
                      <label className="relative">
                        <input
                          type="color"
                          value={buttonTextHoverColor}
                          onChange={(e) => handleColorChange('buttonTextHoverColor', e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-4 w-4 rounded-full border-2"
                          style={{ backgroundColor: buttonTextHoverColor }}
                          title="Pick color"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex h-full items-end justify-center">
                <LoadingButton isLoading={loading} className="py-2 px-14 mt-20 font-bold hover:bg-primary">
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
