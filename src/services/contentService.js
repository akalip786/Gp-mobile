import apiClient from './api';

/** Returns null when the page hasn't been published yet. */
export const fetchContentPage = async (slug) => {
  const response = await apiClient.get(`/content/${slug}`, {
    validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
  });
  return response.data.data?.page || null;
};
