import { resetStore, useAuthStore } from '@/stores';
// import { decrypt, encrypt } from '@/utils/crypto';
import { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const onRequest = (request: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  request.headers['x-access-Token'] = useAuthStore.getState().session?.accessToken;

  //  const isFormData = typeof FormData !== 'undefined' && request.data instanceof FormData;
  // request.headers['x-encrypted'] = isFormData ? 'false' : 'true';

  // if (!isFormData && request.data) {
  //   const encrypted = encrypt(JSON.stringify(request.data));
  //   request.data = {
  //     data: encrypted.data,
  //     iv: encrypted.iv,
  //   };
  // }

  return request;
};

const onRequestError = (error: AxiosError): Promise<AxiosError> => {
  return Promise.reject(error);
};

const onResponse = (response: AxiosResponse): AxiosResponse => {
  // if (response.config.headers?.['x-encrypted'] === 'true' && response.data?.data && response.data?.iv) {
  //   try {
  //     const decryptedJson = decrypt(response.data.data, response.data.iv);
  //     response.data = JSON.parse(decryptedJson);
  //   } catch (e) {
  //     console.error('Decryption failed:', e);
  //   }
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

export function setupInterceptorsTo(axiosInstance: AxiosInstance): AxiosInstance {
  axiosInstance.interceptors.request.use(onRequest, onRequestError);
  axiosInstance.interceptors.response.use(onResponse, onResponseError);
  return axiosInstance;
}
