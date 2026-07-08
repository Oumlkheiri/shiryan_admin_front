import type {
  DashboardStats,
  Donor,
  Evaluation,
  Center,
  Booking,
  MonthlyData,
  RiskData,
  RegionData,
  BloodTypeData,
  FilterOptions,
  PaginatedResponse,
} from "@/types";

const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? "Erreur API");
  }
  return res.json();
}

function buildQuery(filters: FilterOptions): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== "") params.set(k, String(v));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  // Dashboard
  getStats: () => request<DashboardStats>("/dashboard/stats"),
  getMonthlyChartData: () => request<MonthlyData[]>("/dashboard/charts/monthly"),
  getRisksChartData: () => request<RiskData[]>("/dashboard/charts/risks"),
  getRegionsChartData: () => request<RegionData[]>("/dashboard/charts/regions"),
  getBloodTypesChartData: () =>
    request<BloodTypeData[]>("/dashboard/charts/blood-types"),

  // Donors
  getDonors: (filters: FilterOptions = {}) =>
    request<PaginatedResponse<Donor>>(
      `/dashboard/donors${buildQuery(filters)}`
    ),
  getDonorById: (id: string) => request<Donor>(`/dashboard/donors/${id}`),

  // Evaluations
  getEvaluations: (filters: FilterOptions = {}) =>
    request<PaginatedResponse<Evaluation>>(
      `/dashboard/evaluations${buildQuery(filters)}`
    ),
  getEvaluationById: (id: string) =>
    request<Evaluation>(`/dashboard/evaluations/${id}`),
  getRecentEvaluations: () =>
    request<PaginatedResponse<Evaluation>>(
      "/dashboard/evaluations?limit=10&recent=true"
    ).then((res) => res.data),

  // Centers
  getCenters: () => request<Center[]>("/dashboard/centers"),
  getCenterById: (id: string) => request<Center>(`/dashboard/centers/${id}`),
  createCenter: (data: Partial<Center>) =>
    request<Center>("/dashboard/centers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCenter: (id: string, data: Partial<Center>) =>
    request<Center>(`/dashboard/centers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  toggleCenter: (id: string, actif: boolean) =>
    request<Center>(`/dashboard/centers/${id}/toggle`, {
      method: "PATCH",
      body: JSON.stringify({ actif }),
    }),
  deleteCenter: (id: string) =>
    request<void>(`/dashboard/centers/${id}`, { method: "DELETE" }),
  deleteDonor: (id: string) =>
    request<void>(`/dashboard/donors/${id}`, { method: "DELETE" }),

  // Bookings
  getBookings: (filters: FilterOptions = {}) =>
    request<PaginatedResponse<Booking>>(`/bookings/admin${buildQuery(filters)}`),
  updateBookingStatus: (id: string, status: Booking["status"]) =>
    request<{ ok: boolean }>(`/bookings/admin/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Auth
  login: (email: string, password: string) =>
    request<{ message: string; email: string }>(
      "/admin/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    ),
  verifyOtp: (email: string, otp: string) =>
    request<{ token: string; user: { name: string; email: string; role: string } }>(
      "/admin/auth/verify-otp",
      { method: "POST", body: JSON.stringify({ email, otp }) }
    ),
};
