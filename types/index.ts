export interface DashboardStats {
  totalDonors: number;
  totalTests: number;
  eligibilityRate: number;
  totalCenters: number;
  totalDonations: number;
  donorsTrend: number;
  testsTrend: number;
  rateTrend: number;
  centersTrend: number;
  donationsTrend: number;
}

export interface Donor {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  groupeSanguin: string;
  region: string;
  nombreTests: number;
  statut: "eligible" | "non-eligible" | "aucun";
  dateInscription: string;
}

export interface Evaluation {
  id: string;
  donorId: string;
  donorNom: string;
  donorPrenom: string;
  donorTelephone: string;
  region: string;
  groupeSanguin: string;
  dateEvaluation: string;
  niveauRisque: "faible" | "modere" | "eleve";
  eligible: boolean;
  motifs: string[];
  recommandations: string[];
  reponses: Record<string, string | boolean | number>;
  centreId?: string;
  centreNom?: string;
}

export interface Center {
  id: string;
  nom: string;
  region: string;
  adresse: string;
  telephone: string;
  responsable: string;
  actif: boolean;
  nombreDons: number;
  capacite: number;
}

export interface MonthlyData {
  mois: string;
  evaluations: number;
  eligibles: number;
  nonEligibles: number;
}

export interface RiskData {
  name: string;
  value: number;
  color: string;
}

export interface RegionData {
  region: string;
  donneurs: number;
  dons: number;
}

export interface BloodTypeData {
  type: string;
  count: number;
  percentage: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface Booking {
  id: number | string;
  userId: string;
  userName: string;
  userPhone?: string;
  userEmail?: string;
  centerId: string;
  centerName: string;
  region: string;
  city: string;
  date: string;
  slot: string;
  testResult?: { eligible: boolean; risk: string };
  createdAt: string;
  status: "pending" | "confirmed" | "cancelled" | "done";
}

export interface FilterOptions {
  region?: string;
  groupeSanguin?: string;
  statut?: string;
  status?: string;
  centerId?: string;
  niveauRisque?: string;
  eligible?: string;
  dateDebut?: string;
  dateFin?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}
