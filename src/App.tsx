import { useEffect } from 'react';

import { ErrorBoundary as ReactErrorBoundry } from 'react-error-boundary';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import Routing from './routes';
import { fallbackRender } from './features/errors/error-boundary.page';
import { get } from '@/http/generic-api';
import { CloudCog } from 'lucide-react';
import { useSidebarLogoStore } from './stores/sidebar-logo';



function App() {

//  const { setLogoUrl } = useSidebarLogoStore();
//   const updateGlobalStyles = (newPrimaryColor: string, newSidebarColor: string, newTabsColor: string) => {
//     let styleSheet = document.getElementById('dynamic-colors-style') as HTMLStyleElement | null;

//     if (!styleSheet) {
//       styleSheet = document.createElement('style');
//       styleSheet.id = 'dynamic-colors-style';
//       document.head.appendChild(styleSheet);
//     }

//     styleSheet.innerText = `
//       :root {
//         --primary-color: ${newPrimaryColor};
//         --sidebar-color: ${newSidebarColor};
//         --tabs-color: ${newTabsColor};
//       }
//       .bg-primary {
//         background-color: var(--primary-color);
//       }
//       .hover-primary:hover {
//         background-color: var(--primary-color);
//       }
//       .text-primary {
//         color: var(--primary-color);
//       }
//       .border-primary {
//         border-color: var(--primary-color);
//       }
//       .bg-sidebar-color {
//         background-color: var(--sidebar-color);
//       }
//       .bg-sidebar-tab-color {
//         background-color: var(--tabs-color);
//       }
//     `;
//   };

//     const fetchThemeCustomization = async () => {
//       try {
//         const response = await get<BrandingConfig>('customizations/update/theme', {});
//         console.log(response)
//         if (response) {
//           const root = document.getElementById('root')?.style;

//           const { primaryColor, sidebarColor, tabsColor,sideBarLogo } = response;
     
//           updateGlobalStyles(primaryColor,tabsColor,sidebarColor)
//           setLogoUrl(sideBarLogo)

//           console.log('Theme customization loaded:', response);
//         }
//       } catch (error) {
//         console.error('Failed to load theme customization:', error);
//       }
//     };

//  useEffect(() => {
  
//     fetchThemeCustomization();
//   }, []);
  return (
    <ReactErrorBoundry fallbackRender={fallbackRender}>
      <HelmetProvider>
        <Routing />
        <Toaster
          toastOptions={{
            duration: 2000,
            position: 'bottom-right',
            style: { fontSize: '13px', fontWeight: 'normal' },
          }}
        />
      </HelmetProvider>
    </ReactErrorBoundry>
  );
}

export default App;
