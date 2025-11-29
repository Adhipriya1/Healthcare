import { apiRequest, type ApiResult } from './apiClient';

export interface StockItem {
  id: string;
  pharmacy_name?: string;
  medicine_name: string;
  current_stock?: number;
  threshold?: number;
  updated_at?: string;
}

export interface PrescriptionFeed {
  data: unknown[];
  total?: number;
}

export const PharmacyService = {
  async getStockLevels(
    filters: Partial<Pick<StockItem, 'pharmacy_name'>> & {
      low_stock?: boolean;
    } = {}
  ): Promise<ApiResult<StockItem[]>> {
    const params = new URLSearchParams();
    if (filters.pharmacy_name) {
      params.append('pharmacy_name', filters.pharmacy_name);
    }
    if (filters.low_stock) {
      params.append('low_stock', 'true');
    }

    const query = params.toString();
    return apiRequest<StockItem[]>(
      `/api/pharmacy/stock${query ? `?${query}` : ''}`
    );
  },

  async getPendingReorders(): Promise<ApiResult<StockItem[]>> {
    return this.getStockLevels({ low_stock: true });
  },

  async notifyNewPrescription(): Promise<ApiResult<PrescriptionFeed>> {
    const params = new URLSearchParams({
      page: '1',
      limit: '5',
    });
    return apiRequest<PrescriptionFeed>(`/api/prescriptions?${params}`);
  },
};

export default PharmacyService;

