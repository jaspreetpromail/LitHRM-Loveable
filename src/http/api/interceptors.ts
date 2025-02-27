import { resetStore, useAuthStore } from '@/stores';
import { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const onRequest = (request: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  request.headers['x-access-Token'] = useAuthStore.getState().session?.accessToken;
  return request;
};

const onRequestError = (error: AxiosError): Promise<AxiosError> => {
  return Promise.reject(error);
};

const onResponse = (response: AxiosResponse): AxiosResponse => {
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
