import { create } from 'zustand';

interface SidebarLogoState {
  logoUrl: string | null;
  setLogoUrl: (url: string | null) => void;
}

export const useSidebarLogoStore = create<SidebarLogoState>((set) => ({
  logoUrl: null,
  setLogoUrl: (url) => set({ logoUrl: url }),
})); 

// interface LoginPageLogoState {
//   loginPageLogoUrl: string | null;
//   setLoginPageLogoUrl: (url: string | null) => void;
// }

// export const useLoginPageLogoStore = create<LoginPageLogoState>((set) => ({
//   loginPageLogoUrl: null,
//   setLoginPageLogoUrl: (url) => set({ loginPageLogoUrl: url }),
// }));


// interface FaviconState {
//   faviconUrl: string | null;
//   setFaviconUrl: (url: string | null) => void;
// }

// export const useFaviconStore = create<FaviconState>((set) => ({
//   faviconUrl: null,
//   setFaviconUrl: (url) => {
//     set({ faviconUrl: url });

//     // Dynamically update the favicon tag in <head>
//     if (typeof document !== 'undefined') {
//       let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
//       if (!link) {
//         link = document.createElement('link');
//         link.rel = 'icon';
//         document.head.appendChild(link);
//       }
//       if (url) link.href = url;
//     }
//   },
// }));