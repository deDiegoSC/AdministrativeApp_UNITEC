import api from '../api/axiosConfig';

const INVOCE_URL = '/api/invoices';

export const createInvoice = async (invoceData) => {
  const response = await api.post(INVOCE_URL,invoceData);
  return response.data;
};
