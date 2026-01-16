import { AxiosInstance, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import instance from './api/instance';
import { ServerDataModel, ServerPageInput, ServerPageModel, IGetParams } from './contracts';

const buildUrl = (key: string, input?: { id?: string; path?: string }): string => {
  let url = `${key}`;
  if (input) {
    if (input.path) url = `${url}/${input.path}`;
    if (input.id) url = `${url}/${input.id}`;
  }
  return url;
};

const getQueryParams = (input: ServerPageInput | null = null): any => {
  const params: any = {};
  if (input) {
    Object.keys(input).forEach((key) => {
      const value = (input as any)[key];
      if (key === 'query' && value) {
        Object.keys(value).forEach((queryKey) => {
          const queryValue = value[queryKey];
          if (queryValue) {
            params[queryKey] = queryValue;
          }
        });
      } else if (value !== undefined && value !== null) {
        params[key] = value;
      }
    });
  }
  return params;
};

const handleResponse = (response: AxiosResponse<any>): any => {
  if (!response.data.isSuccess) {
    throw new Error(response.data.error || response.data.message || response.data.code || 'failed');
  }
  // if (response.data?.message) {
  //   toast.success(response.data?.message);
  // }
  return response.data?.items ? response.data.data || response.data : response.data?.data || response.data;
};

const handleError = (error: any,isToast:boolean=true): Promise<any> => {
  if(isToast){
    toast.error(error?.response?.data?.message || error?.response?.statusText || 'An unknown error occurred');
  }
  return Promise.reject<string>(error.response?.data);
};

// Create function
export const create = async <TModel, RModel>(
  key: string,
  model: TModel,
  path?: string,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { path });
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.post(url, model);
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

export const updateForm = async <TModel, RModel>(
  key: string,
  model: TModel,
  path?: string,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { path });
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.put(url, model, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};
export const upload = async <TModel, RModel>(
  key: string,
  model: TModel,
  path?: string,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { path });
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.post(url, model, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Update function
export const update = async <TModel, RModel>(
  key: string,
  id: string,
  model: TModel,
  path?: string,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { id, path });
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.put(url, model);
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Get functionkey
export const get = async <RModel>(
  key: string,
  input?: IGetParams,
  axiosInstance: AxiosInstance = instance,
  isToast: boolean = true
): Promise<RModel> => {
  try {
    const url = buildUrl(key, input);
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.get(url, {
      params: getQueryParams(input?.serverPageInput),
    });
    return handleResponse(response);
  } catch (error) {
     
      return handleError(error,isToast);
     
  }
};

export const getById = async <RModel>(
  key: string,
  id: string,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { id });
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.get(url);
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Search function
export const search = async <RModel>(
  key: string,
  input: ServerPageInput,
  path?: string,
  axiosInstance: AxiosInstance = instance,
): Promise<ServerPageModel<RModel>> => {
  try {
    const url = buildUrl(key, { path });
    const response: AxiosResponse<ServerPageModel<RModel>> = await axiosInstance.get(url, {
      params: getQueryParams(input),
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Remove function
export const remove = async <RModel>(
  key: string,
  id: string,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { id });
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.delete(url);
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// selectAll delete function
export const removeBulk = async <RModel>(
  key: string,
  body: { ids: string[] },
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key,);
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.delete(url, {
      data: body,
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// selectAll update function
export const updateBulk = async <RModel>(
  key: string,
  body: Record<string, any>,
  axiosInstance: AxiosInstance = instance,
): Promise<RModel> => {
  try {
    const url = buildUrl(key,);
    const response: AxiosResponse<ServerDataModel<RModel>> = await axiosInstance.put(url, {
      ...body,
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};


export const uploadImages = async <TModel, RModel>(
  key: string,
  model: TModel,
  setUploadProgress: (progress: number) => void,
  axiosInstance: AxiosInstance = instance,
  path?: string,
): Promise<RModel> => {
  try {
    const url = buildUrl(key, { path });

    const response: AxiosResponse<any> = await axiosInstance.post(url, model, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      },
    });

    if (!response.data.isSuccess) {
      throw new Error(response.data.error || response.data.message || response.data.code || 'failed');
    }

    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Export File function
export const exportFile = async (
  key: string,
  path?: string,
  reportName: string = 'downloaded_file',
  axiosInstance: AxiosInstance = instance,
): Promise<void> => {
  try {
    const url = buildUrl(key, { path });
    const response = await axiosInstance.get(url, {
      responseType: 'blob', // Expecting file response
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const blob = response.data;
    const objectUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = reportName;
    a.click();
    window.URL.revokeObjectURL(objectUrl);
  } catch (error) {
    return handleError(error);
  }
};
