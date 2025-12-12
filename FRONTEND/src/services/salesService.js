import api from '../api/axiosConfig';

const BUCLE_SALES_SYNC = '/api/sales/sync';
const SALES_URL = '/api/sales/reports/sales/all';
const SALES_TOTAL = '/api/sales/dashboard/total-sales?period=day';
const SALES_DAY_TOTAL = '/api/sales/dashboard/current-week-totals';
export const bucleSalesSync = async () => {
  const response = await api.post(BUCLE_SALES_SYNC);
  return response.data;
};
//lsitar vetas totales
export const getAllSales = async () => {
  const response = await api.get(SALES_URL);
  return response.data;
};
//el total de ventas del dia
export const getTotalSales = async () => {
  const response = await api.get(SALES_TOTAL);
  return response.data;
};
//el total de ventas del dia por cada dia
export const getAllDaySales = async () => {
  const response = await api.get(SALES_DAY_TOTAL);
  return response.data;
};
