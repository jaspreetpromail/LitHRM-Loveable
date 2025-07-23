import React, { useEffect } from 'react';
import { useThemeStore } from '@/stores/theme';
import { get } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
interface BrandingConfig {
  favicon: string;
  sideBarLogo: string;
  loginPageLogo: string;
  primaryColor: string;
  sidebarColor: string;
  sidebarTabsColor: string;
  tabsColor: string;
  organization: string;
}
export function SetCustomTheme({ organization }: { organization: string }) {
  const { updateTheme } = useThemeStore();
  const { user } = useAuthStore();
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
      const defaults = {
        primaryColor: '#F28E1C',
        sidebarColor: '#222431',
        tabsColor: '#393A46',
        favicon: '',
        sideBarLogo: '',
        loginPageLogo: '',
      };
      const effectiveConfig = {
        ...defaults,
        ...response,
        primaryColor: response.primaryColor || defaults.primaryColor,
        sidebarColor: response.sidebarColor || defaults.sidebarColor,
        tabsColor: response.tabsColor || defaults.tabsColor,
        favicon: response.favicon || defaults.favicon,
      };
      updateTheme(effectiveConfig);
      updateGlobalStyles(effectiveConfig.primaryColor, effectiveConfig.sidebarColor, effectiveConfig.tabsColor);
    } catch (error) {
      console.error('Failed to load theme customization:', error);
      updateGlobalStyles('#F28E1C', '#222431', '#393A46');
      updateFavicon('/favicon.ico');
    }
  };
  useEffect(() => {
    if (user?.role?.code !== 'SUPER_ADMIN' && user?.organization?.id) {
      fetchThemeCustomization();
    }
  }, [user]);
  return null;
}