import apiClient from './api';

export const sendContactMessage = async (values) => {
  await apiClient.post('/contact', values);
};
