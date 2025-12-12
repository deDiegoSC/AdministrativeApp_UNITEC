import api from '../api/axiosConfig';

const BUCLE_SALES_SYNC = '/api/sales/sync';

export const bucleSalesSync = async () => {
  const response = await api.post(BUCLE_SALES_SYNC);
  return response.data;
};