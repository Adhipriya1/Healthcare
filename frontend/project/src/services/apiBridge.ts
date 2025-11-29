import { apiRequest, type ApiResult } from './apiClient';

export interface DashboardStatsResponse {
  stats: {
    total_patients: number;
    total_doctors: number;
    total_prescriptions: number;
    low_stock_items: number;
  };
  recent_prescriptions: Array<{
    id: string;
    status?: string;
    patients?: { name: string; patient_identifier?: string };
    doctors?: { name: string };
    created_at?: string;
  }>;
}

export interface PatientsResponse {
  data: Patient[];
  total: number;
  page: number;
  limit: number;
}

export interface Patient {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  patient_identifier?: string;
  created_at?: string;
}

export interface PrescriptionsResponse {
  data: unknown[];
  total: number;
  page: number;
  limit: number;
}

export const ApiBridge = {
  getDashboardStats(): Promise<ApiResult<DashboardStatsResponse>> {
    return apiRequest<DashboardStatsResponse>('/api/dashboard/stats');
  },

  getPatients(params: { search?: string; page?: number; limit?: number } = {}) {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const query = searchParams.toString();
    return apiRequest<PatientsResponse>(
      `/api/patients${query ? `?${query}` : ''}`
    );
  },

  getDoctors() {
    return apiRequest('/api/doctors');
  },

  getRecentPrescriptions(limit = 5) {
    const params = new URLSearchParams({
      page: '1',
      limit: String(limit),
    });
    return apiRequest<PrescriptionsResponse>(`/api/prescriptions?${params}`);
  },
};

export default ApiBridge;

