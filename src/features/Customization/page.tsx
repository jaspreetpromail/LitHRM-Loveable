import SEO from '@/components/common/seo';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import LoginPageLogo from './components/login-page-logo';
import SidebarLogo from './components/sidebar-logo';

const Customization = () => {
  const { expanded } = useSidebarStore();
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const combined = [...files, ...selected];

    if (combined.length > 5) {
      toast.error('You can select a maximum of 5 files.');
      return;
    }

    setFiles(combined);
    e.target.value = '';
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
  };

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file as any));
    };
  }, [files]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Customization</HeaderPageTitle>
      </Header>
      <SEO title="Customization | Bteam" description="Customization page for Bteam" name="Bteam" type="webapp" />

      <div
        className={cn(
          'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className='flex flex-col lg:flex-row'>
          <SidebarLogo />
          <LoginPageLogo />
          
        </div>
      </div>
    </Fragment>
  );
};
export default Customization;
