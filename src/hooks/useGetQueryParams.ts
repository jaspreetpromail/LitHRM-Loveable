import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Custom hook to get query parameters from the URL.
 * @returns {Record<string, string>} An object with key-value pairs of query parameters.
 */
const useGetQueryParams = (): Record<string, string> => {
    const { search } = useLocation();

    return useMemo(() => {
        const params = new URLSearchParams(search);
        const queryParams: Record<string, string> = {};

        params.forEach((value, key) => {
            queryParams[key] = value;
        });

        return queryParams;
    }, [search]);
};

export default useGetQueryParams;
