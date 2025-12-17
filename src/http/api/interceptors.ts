import { resetStore, useAuthStore, useSignupStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// let publicIp: string | null = '223.178.209.4';

// fetch('https://api.ipify.org?format=json')
//   .then(res => res.json())
//   .then(data => { publicIp = data.ip; })
//   .catch(err => console.warn('Failed to fetch public IP', err));

const onRequest = (request: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  const state = useAuthStore.getState();
  const signUpStore = useSignupStore.getState();
  request.headers['x-access-Token'] = signUpStore?.accessToken || state?.session?.accessToken;
  
  
  // Add timezone to headers
  // let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  // if (timezone === "Asia/Calcutta") {
  //   timezone = "Asia/Kolkata";
  // }
  // request.headers['timezone'] = timezone;
  
  
  const isAdminView = useUserPermissionsStore?.getState()?.isAdminView;
  request.headers['view'] = state?.user?.role?.code === 'EMPLOYEE' ? 'EMPLOYEE' : isAdminView ? 'ADMIN' : 'EMPLOYEE';


  // console.log(import.meta.env.MODE);

  // // if (import.meta.env.MODE !== 'development') {
  //   const isFormData = typeof FormData !== 'undefined' && request.data instanceof FormData;

  //   if (!request.data || isFormData || Object.keys(request.data).length === 0) {
  //     request.headers['x-encrypted'] = 'false';
  //     return request;
  //   }

  //   request.headers['x-encrypted'] = 'true';

  //   const encrypted = encrypt(JSON.stringify(request.data));

  //   request.data = {
  //     data: encrypted.data,
  //     iv: encrypted.iv,
  //   };

  //   return request;
  // }

  // if (publicIp) {
  //   request.headers['ip'] = publicIp;
  // }
  
  const tzMap: Record<string, string> = {
    'Asia/Calcutta': 'Asia/Kolkata',
  };
  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timezone: string = tzMap[detectedTz] ?? detectedTz;

  request.headers['timezone'] = timezone;

  const tzMap: Record<string, string> = {
    'Asia/Calcutta': 'Asia/Kolkata',
  };
  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timezone: string = tzMap[detectedTz] ?? detectedTz;

  request.headers['timezone'] = timezone;

  return request;
};

const onRequestError = (error: AxiosError): Promise<AxiosError> => {
  return Promise.reject(error);
};

const onResponse = (response: AxiosResponse): AxiosResponse => {
  // if (import.meta.env.MODE !== 'development') {
  //   if (response.config.headers?.['x-encrypted'] && response.data?.data && response.data?.iv) {
  //     try {
  //       const decryptedJson = decrypt(response.data.data, response.data.iv);
  //       response.data = JSON.parse(decryptedJson);
  //     } catch (e) {
  //       console.error('Decryption failed:', e);
  //     }
  //   }

  //   return response;
  // }

  return response;
};

const onResponseError = (error: AxiosError): Promise<AxiosError> => {
  if (error.response!.status === 401) {
    useAuthStore.getState().logout();
    resetStore();
  }

  if ((error.response?.data as any)?.message === 'Session expired') {
    useAuthStore.getState().logout();
    resetStore();
  }

  return Promise.reject(error);
};

// const onResponseError = (error: AxiosError): Promise<AxiosError> => {
//   const status = error.response?.status;
//   const headers = error.config?.headers;
//   let message = (error.response?.data as { message?: string; data?: string; iv?: string })?.message;

//   if (
//     headers?.['x-encrypted'] === 'true' &&
//     (error.response?.data as { data?: string; iv?: string })?.data &&
//     (error.response?.data as { data?: string; iv?: string })?.iv
//   ) {
//     try {
//       if (error.response && typeof error.response.data === 'object' && error.response.data !== null) {
//         const decrypted = decrypt(
//           (error.response.data as { data: string; iv: string }).data,
//           (error.response.data as { data: string; iv: string }).iv,
//         );
//         const parsed = JSON.parse(decrypted);
//         error.response.data = parsed;
//         message = parsed.message;
//       }
//     } catch (e) {
//       console.error('Error response decryption failed:', e);
//     }
//   }

//   if (status === 401 || message === 'Session expired') {
//     useAuthStore.getState().logout();
//     resetStore();
//   }

//   return Promise.reject(message);
// };

export function setupInterceptorsTo(axiosInstance: AxiosInstance): AxiosInstance {
  axiosInstance.interceptors.request.use(onRequest, onRequestError);
  axiosInstance.interceptors.response.use(onResponse, onResponseError);
  return axiosInstance;
}
