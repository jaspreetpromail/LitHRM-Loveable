import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useThemeStore } from '@/stores/theme';
import { get } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { Paths } from '@/constants';
import toast from 'react-hot-toast';

interface BrandingConfig {
  favicon: string;
  sideBarLogo: string;
  loginPageLogo: string;
  primaryColor: string;
  sidebarColor: string;
  sidebarTabsColor: string;
  tabsColor: string;
  organization: string;

  tabsTextColor: string;
  tabsHoverColor: string;
  tabsTextHoverColor: string;
  buttonHoverColor: string;
  buttonTextColor: string;
  buttonTextHoverColor: string;
}

const defaults = {
  primaryColor: '#8054f2',
  sidebarColor: '#222431',
  tabsColor: '#393a46',
  tabsTextColor: '#ffffff',
  buttonTextColor: '#FFFFFF',
  tabsHoverColor: '#ffffff',
  tabsTextHoverColor: '#222431',
  buttonHoverColor: '#7c4bc7',
  buttonTextHoverColor: '#FFFFFF',
  favicon: '/icons/Fav_icon.svg',
  sideBarLogo: '/icons/Logo.png',
  loginPageLogo: '/icons/login-page-logo.svg',
};

export function SetCustomTheme({ organization }: { organization: string }) {
  const { updateTheme } = useThemeStore();
  const { user } = useAuthStore();
  const location = useLocation();
  const updateGlobalStyles = (settings: BrandingConfig) => {
    const {
      primaryColor,
      sidebarColor,
      tabsColor,
      tabsHoverColor,
      tabsTextHoverColor,
      tabsTextColor,
      buttonHoverColor,
      buttonTextColor,
      buttonTextHoverColor,
    } = settings;
    let styleSheet = document.getElementById('dynamic-colors-style') as HTMLStyleElement | null;
    if (!styleSheet) {
      styleSheet = document.createElement('style');
      styleSheet.id = 'dynamic-colors-style';
      document.head.appendChild(styleSheet);
    }
    styleSheet.innerText = `
        :root {
          --primary-color: ${primaryColor};
          --sidebar-color: ${sidebarColor};
          --tabs-color: ${tabsColor};
          --tabs-hover-color: ${tabsHoverColor};
          --tabs-text-color: ${tabsTextColor};
          --tabs-text-hover-color: ${tabsTextHoverColor};
          --button-text-color: ${buttonTextColor};
          --button-hover-color: ${buttonHoverColor};
          --button-text-hover-color: ${buttonTextHoverColor};
        }
          
         .bg-primary {
           background-color: var(--primary-color);
           color: var(--button-text-color);
           &:hover {
             background-color: var(--button-hover-color);
             color: var(--button-text-hover-color);
           }
        }
        .hover-primary:hover {
          background-color: var(--primary-color);
        }
        .text-primary {
          color: var(--primary-color);
        }
        .hover-text-primary:hover {
          color: var(--primary-color);
        }
        .border-primary {
          border-color: var(--primary-color);
        }
        .focus\\:ring-primary:focus { 
          --tw-ring-color: var(--primary-color);
          box-shadow: 0 0 0 3px var(--primary-color);
        }
        .fill-primary {
          fill: var(--primary-color);
        }
        .from-primary-light {
          --tw-gradient-from: color-mix(in srgb, var(--primary-color) 60%, white);
          --tw-gradient-to: rgb(255 255 255 / 0);
          --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
        }
        .to-primary {
          --tw-gradient-to: var(--primary-color);
        }
        
        .bg-sidebar-color {
          background-color: var(--sidebar-color);
          menu-button {
            background-color: var(--sidebar-color);
          }
        }
        .bg-sidebar-tab-color {
          background-color: var(--tabs-color);
          color: var(--tabs-text-color);
          svg {
            color: var(--tabs-text-color);
            fill: var(--tabs-text-color); 
          }
          &.active, &:hover {
            background-color: var(--tabs-hover-color);
            color: var(--tabs-text-hover-color);  .bg-primary {
           background-color: var(--primary-color);
           color: var(--button-text-color);
           &:hover {
             background-color: var(--button-hover-color);
             color: var(--button-text-hover-color);
           }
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
        .fill-primary {
          fill: var(--primary-color);
        }
        .from-primary-light {
          --tw-gradient-from: color-mix(in srgb, var(--primary-color) 60%, white);
          --tw-gradient-to: rgb(255 255 255 / 0);
          --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
        }
        .to-primary {
          --tw-gradient-to: var(--primary-color);
        }
        
        .bg-sidebar-color {
          background-color: var(--sidebar-color);
          menu-button {
            background-color: var(--sidebar-color);
          }
        }
            svg {
              color: var(--tabs-text-hover-color);
              fill: var(--tabs-text-hover-color); 
            }
          }
        }
      `;
  };
  const updateFavicon = (favicon: string) => {
    document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
    const link = Object.assign(document.createElement('link'), {
      rel: 'icon',
      href: favicon,
    });
    document.head.appendChild(link);
  };

  const fetchThemeCustomization = async () => {
    try {
      const response = await get<BrandingConfig>('customizations/update/theme', {
        serverPageInput: {
          query: { organization: user?.organization?.id },
        },
      });
      const effectiveConfig = {
        ...defaults,
        ...response,
      };

      localStorage.setItem('appTheme', JSON.stringify(effectiveConfig));

      if (response?.favicon) {
        updateFavicon(response.favicon);
      }
      updateTheme(effectiveConfig);
      updateGlobalStyles(effectiveConfig);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
      updateFavicon('/favicon.ico');
    }
  };

  useEffect(() => {
    const applyStoredTheme = () => {
      try {
        const storedTheme = localStorage.getItem('appTheme');
        if (storedTheme) {
          const parsedTheme = JSON.parse(storedTheme);
          const effectiveConfig = { ...defaults, ...parsedTheme };

          if (parsedTheme.favicon) {
            updateFavicon(parsedTheme.favicon);
          }
          updateTheme(effectiveConfig);
          updateGlobalStyles(effectiveConfig);
          return true;
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : String(error));
      }
      return false;
    };

    if (user?.role?.code === 'SUPER_ADMIN') {
      updateFavicon(defaults.favicon);
      updateGlobalStyles(defaults as BrandingConfig);
      updateTheme({
        ...defaults,
        sideBarLogo: defaults.sideBarLogo,
        loginPageLogo: defaults.loginPageLogo || '',
        favicon: defaults.favicon,
      });
    } else if (
      user?.organization?.id &&
      location.pathname !== Paths.ORGANIZATION_SIGNUP &&
      location.pathname !== Paths.VERIFY_ACCOUNT
    ) {
      fetchThemeCustomization();
    } else {
      const hasStoredTheme = applyStoredTheme();
      if (!hasStoredTheme) {
        updateFavicon(defaults.favicon);
        updateGlobalStyles(defaults as BrandingConfig);
        updateTheme(defaults);
      }
    }
  }, [user, location.pathname]);

  return null;
}
