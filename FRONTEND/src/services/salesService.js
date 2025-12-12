import api from '../api/axiosConfig';

const BUCLE_SALES_SYNC = '/api/sales/sync';
const SALES_URL = '/api/sales/reports/sales';
export const bucleSalesSync = async () => {
  const response = await api.post(BUCLE_SALES_SYNC);
  return response.data;
};
//lsitar vetas totales
export const getAllSales = async () => {
  const response = await api.get(SALES_URL);
  return response.data;
};
