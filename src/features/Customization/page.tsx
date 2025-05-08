import { Fragment, useEffect, useState } from 'react';
import { FieldValues, FormProvider, useForm } from 'react-hook-form';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { useSidebarStore } from '@/stores';
import { useSidebarLogoStore } from '@/stores/sidebar-logo';
import cn from '@/utils/cn';
import Header, { HeaderPageTitle } from '../shared/header';
import SidebarLogo from './components/sidebar-logo';
import LoginPageLogo from './components/login-page-logo';
import toast from 'react-hot-toast';

const Customization = () => {
  const { expanded } = useSidebarStore();
  const { setLogoUrl } = useSidebarLogoStore();
  const [sidebarFiles, setSidebarFiles] = useState<File[]>([]);
  const [loginPageFiles, setLoginPageFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#000000');
  const [sidebarColor, setSidebarColor] = useState('#000000');
  const [tabsColor, setTabsColor] = useState('#000000');

  const methods = useForm<FieldValues>({
    defaultValues: {
      color: '',
    },
  });

  const { control, handleSubmit, watch } = methods;

  const onSubmit = (data: FieldValues) => {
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

      console.log({
        primaryColor,
        sidebarColor,
        tabsColor,
        sidebarFiles,
        loginPageFiles,
      });
      setLoading(false);
    }, 1000);
  };
  
  const customStyles = `
    .bg-primary {
      background-color: ${primaryColor};
    }
    .text-primary {
      color: ${primaryColor};
    }
    .border-primary {
      border-color: ${primaryColor};
    }
  `;

  useEffect(() => {
    const styleSheet = document.createElement('style');
    styleSheet.innerText = customStyles;
    document.head.appendChild(styleSheet);

    return () => {
      document.head.removeChild(styleSheet);
    };
  }, [primaryColor]);
  
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Customization</HeaderPageTitle>
      </Header>
      <SEO title="Customization | Bteam" description="Customization page for Bteam" name="Bteam" type="webapp" />

      <div
        className={cn(
          'flex-col space-y-4 justify-between bg-white rounded-lg box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh* xl:h-[calc(100dvh-110px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className="grid grid-cols-1 md:ml-10 lg:grid-cols-2 space-y-4 lg:mb-16">
          <div className="flex box-shadow mt-4 w-max xl:h-[200px] xl:w-[550px] rounded-lg justify-center items-center">
            <SidebarLogo onFilesChange={setSidebarFiles} />
          </div>
          <div className="flex box-shadow w-max xl:h-[200px] xl:w-[550px] rounded-lg justify-center items-center">
            <LoginPageLogo onFilesChange={setLoginPageFiles} />
          </div>
        </div>

        <FormProvider {...methods}>
          <Form {...methods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 md:ml-10">
              <div className="flex flex-col items-center justify-center gap-10 box-shadow w-max h-[300px] xl:h-[250px] xl:w-[400px] rounded-lg overflow-auto no-scrollbar">
                {/* Primary Color */}
                <div className="flex ml-16 gap-10 w-full max-w-md">
                  <Typography variant="body-small" className="flex flex-col">
                    Change Primary Color
                  </Typography>
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="text"
                      className="border rounded px-2 py-1 w-24 text-center text-xs"
                      placeholder="#FF5C23"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      />
                    <div className="h-4 w-4 rounded-full border-2" style={{ backgroundColor: primaryColor }} />
                  </div>
                </div>

                {/* Sidebar Color */}
                <div className="flex ml-16 gap-10 w-full max-w-md">
                  <Typography variant="body-small" className="flex flex-col">
                    Change Sidebar Color
                  </Typography>
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="text"
                      value={sidebarColor}
                      onChange={(e) => setSidebarColor(e.target.value)}
                      className="border rounded px-2 py-1 w-24 text-center text-xs"
                      placeholder="#FF5C23"
                    />
                    <div className="h-4 w-4 rounded-full border-2" style={{ backgroundColor: sidebarColor }} />
                  </div>
                </div>

                {/* Tabs Color */}
                <div className="flex ml-16 gap-10 w-full max-w-md">
                  <Typography variant="body-small" className="flex flex-col">
                    Change Tabs Color
                  </Typography>
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="text"
                      value={tabsColor}
                      onChange={(e) => setTabsColor(e.target.value)}
                      className="border rounded px-2 py-1 w-24 text-center text-xs"
                      placeholder="#FF5C23"
                    />
                    <div className="h-4 w-4 rounded-full border-2" style={{ backgroundColor: tabsColor }} />
                  </div>
                </div>
              </div>

              <div className="flex h-full items-end justify-center">
                <LoadingButton isLoading={loading} className="py-2 px-14 mt-10 font-bold">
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