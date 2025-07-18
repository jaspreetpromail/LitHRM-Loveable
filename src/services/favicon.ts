import { toast } from 'react-hot-toast';

export const faviconService = {
  async updateFavicon(file: File): Promise<string | null> {
    try {
      const img = new Image();
      const objectURL = URL.createObjectURL(file);

      const isValid = await new Promise<boolean>((resolve) => {
        img.onload = () => {
          URL.revokeObjectURL(objectURL);
          resolve([32, 16, 180].includes(img.width) && img.width === img.height);
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectURL);
          resolve(false);
        };
        img.src = objectURL;
      });

      if (!isValid) {
        toast.error('Favicon must be 16x16, 32x32, or 180x180');
        return null;
      }

      document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((el) => el.remove());

      const configs = [
        { rel: 'icon', sizes: '32x32', type: 'image/png' },
        { rel: 'icon', sizes: '16x16', type: 'image/png' },
        { rel: 'apple-touch-icon', sizes: '180x180' },
      ];

      configs.forEach((config) => {
        const link = Object.assign(document.createElement('link'), {
          rel: config.rel,
          href: objectURL,
          ...(config.sizes && { sizes: config.sizes }),
          ...(config.type && { type: config.type }),
        });
        document.head.appendChild(link);
      });

      toast.success('Favicon updated');
      return objectURL;
    } catch (error) {
      toast.error('Failed to update favicon');
      return null;
    }
  },

  removeFavicon(): void {
    try {
      document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((el) => el.remove());
      toast.success('Favicon removed');
    } catch (error) {
      toast.error('Failed to remove favicon');
    }
  },
};