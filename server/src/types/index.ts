import { Request } from 'express';
import { Document, Model } from 'mongoose';

/**
 * Standard Environment Configuration Interface
 */
export interface IEnvConfig {
  env: 'development' | 'production' | 'test';
  port: number;
  apiPrefix: string;
  corsOrigin: string;
  db: {
    uri: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  bcrypt: {
    saltRounds: number;
  };
  logging: {
    format: string;
  };
  weather: {
    apiKey: string;
  };
  mlService: {
    url: string;
    timeoutMs: number;
  };
  auth: {
    enableDemoAuth: boolean;
  };
}

/**
 * Permitted User Roles in AgriTech360
 */
export type UserRole = 'farmer' | 'expert' | 'buyer' | 'admin';

/**
 * Permitted User Account Lifecycle Statuses
 */
export type UserStatus = 'active' | 'suspended';

/**
 * Core User Attributes
 */
export interface IUser {
  name: string;
  email: string;
  phone: string;
  password: string;
  district: string;
  state: string;
  landHolding?: number;
  soilType?: string;
  irrigationType?: string;
  businessName?: string;
  businessType?: string;
  role: UserRole;
  status?: UserStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * User without sensitive fields (safe for client responses)
 */
export interface ISafeUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  district: string;
  state: string;
  landHolding?: number;
  soilType?: string;
  irrigationType?: string;
  businessName?: string;
  businessType?: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Admin System Overview Metrics DTO
 */
export interface AdminOverviewDto {
  totalUsers: number;
  totalFarmers: number;
  totalBuyers: number;
  totalAdmins: number;
  activeUsers: number;
  suspendedUsers: number;
  totalParcels: number;
  activeCultivationParcels: number;
  totalLandAcres: number;
  totalSchemes: number;
  totalMandiRecords: number;
  databaseStatus: 'connected' | 'disconnected' | 'degraded';
  systemUptimeSeconds: number;
  nodeVersion: string;
  memoryUsageMb: number;
}

/**
 * Admin User Query Filters DTO
 */
export interface AdminUserFilterQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | 'all';
  status?: UserStatus | 'all';
}

/**
 * Update User Status DTO
 */
export interface UpdateUserStatusDto {
  status: UserStatus;
  reason?: string;
}

/**
 * Platform Audit Log Entity
 */
export interface IAuditLog {
  id: string;
  action: string;
  performedBy: string;
  performedByEmail: string;
  targetId?: string;
  targetType?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  timestamp: string;
}

/**
 * Mongoose User Document with instance methods
 */
export interface IUserDocument extends Document, Omit<IUser, 'password'> {
  password: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
  toSafeObject(): ISafeUser;
}

/**
 * Mongoose User Model type
 */
export type IUserModel = Model<IUserDocument>;

/**
 * Register Request Payload DTO
 */
export interface RegisterDto {
  name: string;
  email: string;
  phone: string;
  password: string;
  district: string;
  state: string;
  landHolding?: number;
  soilType?: string;
  irrigationType?: string;
  businessName?: string;
  businessType?: string;
  role?: UserRole;
}

/**
 * Login Request Payload DTO
 */
export interface LoginDto {
  email: string;
  password: string;
}

/**
 * Update Profile Payload DTO (Allowed editable fields for farmers)
 */
export interface UpdateProfileDto {
  name?: string;
  phone?: string;
  district?: string;
  state?: string;
  landHolding?: number;
  soilType?: string;
  irrigationType?: string;
  businessName?: string;
  businessType?: string;
}

/**
 * Profile Response Envelope
 */
export interface ProfileResponse {
  success: boolean;
  message?: string;
  user: ISafeUser;
}

/**
 * Trend direction for farm analytics metrics
 */
export type MetricTrend = 'up' | 'down' | 'stable';

/**
 * Farm Metric item interface for dashboard analytics
 */
export interface FarmMetric {
  id?: string;
  title: string;
  value: number;
  unit: string;
  trend: MetricTrend;
  change?: string;
  isPositive?: boolean;
  description?: string;
  iconName?: string;
}

/**
 * Dashboard Metrics API response payload
 */
export interface DashboardMetricsResponse {
  success: boolean;
  metrics: FarmMetric[];
  data?: FarmMetric[];
}

/**
 * Spray suitability rating for agricultural applications
 */
export type SpraySuitability = 'Excellent' | 'Good' | 'Fair' | 'Poor';

/**
 * Hourly weather forecast data point
 */
export interface WeatherHour {
  time: string;
  temp: number;
  condition: string;
  icon: string;
  pop: number; // Probability of precipitation (%)
  windSpeed: number;
}

/**
 * Daily 7-day weather forecast data point
 */
export interface WeatherDay {
  date: string;
  dayName: string;
  maxTemp: number;
  minTemp: number;
  condition: string;
  icon: string;
  rainfallMm: number;
  humidity: number;
  spraySuitability: SpraySuitability;
}

/**
 * Agricultural weather advisory item
 */
export interface AgriculturalAdvisory {
  title: string;
  level: 'Safe' | 'Caution' | 'Alert';
  message: string;
  irrigationRecommendation: string;
  pestRiskLevel: 'Low' | 'Moderate' | 'High';
}

/**
 * Complete Weather Intelligence entity
 */
export interface WeatherIntelligence {
  location: string;
  state?: string;
  coordinates?: { lat: number; lng: number };
  temperature: number;
  humidity: number;
  windSpeed: number;
  rainfallProbability: number;
  soilTemperature: number;
  evapotranspiration: number;
  spraySuitability: SpraySuitability;
  advisory: string;
  forecast24h: WeatherHour[];
  forecast7d: WeatherDay[];
  current?: {
    temp: number;
    feelsLike: number;
    condition: string;
    description: string;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    pressure: number;
    uvIndex: number;
    rainfallPast24h: number;
    soilTemperature: number;
    evapotranspiration: number;
  };
  agriculturalAdvisory?: AgriculturalAdvisory;
  hourly?: WeatherHour[];
  forecast?: WeatherDay[];
}

/**
 * Weather API Response Envelope
 */
export interface WeatherResponse {
  success: boolean;
  weather: WeatherIntelligence;
  data?: WeatherIntelligence;
}

/**
 * Permitted Mandi Agricultural Commodity Categories
 */
export type MandiCategory =
  | 'Grains'
  | 'Pulses'
  | 'Oilseeds'
  | 'Commercial'
  | 'Spices'
  | 'Vegetables'
  | 'Fruits';

/**
 * Mandi Price Item interface
 */
export interface IMandiPrice {
  id?: string;
  commodity: string;
  hindiName?: string;
  variety: string;
  market: string;
  district: string;
  state: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  msp: number;
  priceChange: number;
  volumeTradedTons: number;
  trend: 'up' | 'down' | 'stable';
  category: MandiCategory;
  lastUpdated: string;
  mspDifference?: number;
  isAboveMsp?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Mongoose Document interface for MandiPrice
 */
export interface IMandiPriceDocument extends Document, Omit<IMandiPrice, 'id'> {
  toSafeObject(): IMandiPrice;
}

/**
 * Query filter parameters for Mandi prices
 */
export interface MandiPriceQueryParams {
  q?: string;
  category?: string;
  state?: string;
  page?: string | number;
  limit?: string | number;
}

/**
 * Revenue estimation calculation result
 */
export interface RevenueEstimationResult {
  commodity: string;
  quantityQtl: number;
  modalPricePerQtl: number;
  estimatedGrossRevenue: number;
  mspPerQtl: number;
  mspGrossRevenue: number;
  netGainOverMsp: number;
  market: string;
  district: string;
  state: string;
}

/**
 * Mandi Prices API Response envelope
 */
export interface MandiPricesResponse {
  success: boolean;
  prices: IMandiPrice[];
  data?: IMandiPrice[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Permitted Government Scheme Categories
 */
export type SchemeCategory =
  | 'Financial Assistance'
  | 'Crop Insurance'
  | 'Irrigation & Machinery'
  | 'Soil & Fertilizers'
  | 'Organic Farming'
  | 'Solar Energy'
  | 'Credit & Loans'
  | 'Infrastructure'
  | 'General Agriculture';

/**
 * Scheme Eligibility Rules criteria metadata
 */
export interface SchemeEligibilityRules {
  targetStates?: string[];
  minLandHolding?: number;
  maxLandHolding?: number;
  targetIrrigationTypes?: string[];
  targetSoilTypes?: string[];
}

/**
 * Government Scheme Model / DTO interface
 */
export interface IGovernmentScheme {
  id?: string;
  title: string;
  shortCode?: string;
  department?: string;
  category: SchemeCategory;
  subsidyAmount?: string;
  targetBeneficiaries?: string;
  description: string;
  benefits: string[];
  keyBenefits?: string[];
  eligibility: string[];
  eligibilityCriteria?: string[];
  requiredDocuments: string[];
  documentsRequired?: string[];
  officialWebsite: string;
  officialPortalUrl?: string;
  applicationProcess: string;
  deadline?: string;
  status?: 'Open' | 'Upcoming' | 'Active Enrollment';
  isPopular?: boolean;
  bookmarkCount: number;
  bookmarkedBy?: string[];
  isBookmarked?: boolean;
  eligibilityRules?: SchemeEligibilityRules;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Mongoose Document interface for GovernmentScheme
 */
export interface IGovernmentSchemeDocument extends Document, Omit<IGovernmentScheme, 'id'> {
  toSafeObject(userId?: string): IGovernmentScheme;
}

/**
 * Schemes query filter parameters
 */
export interface SchemeQueryParams {
  category?: string;
  search?: string;
  q?: string;
  page?: string | number;
  limit?: string | number;
}

/**
 * Scheme Eligibility Evaluation Output
 */
export interface EligibilityCheckResult {
  schemeId: string;
  schemeTitle: string;
  shortCode?: string;
  eligible: boolean;
  status: 'eligible' | 'not eligible';
  reasons: string[];
  farmerProfile: {
    state: string;
    landHolding: number;
    irrigationType: string;
    soilType: string;
  };
}

/**
 * Bookmark toggle response
 */
export interface BookmarkResult {
  success: boolean;
  bookmarked: boolean;
  bookmarkCount: number;
  message: string;
}

/**
 * Schemes API response envelope
 */
export interface SchemesResponse {
  success: boolean;
  schemes: IGovernmentScheme[];
  data?: IGovernmentScheme[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Auth Result returned by services
 */
export interface AuthResult {
  token: string;
  user: ISafeUser;
}

/**
 * JWT Payload structure for authenticated users
 */
export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

/**
 * Express Request extension with authenticated user payload
 */
export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

/**
 * Standard API Response envelope
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
  timestamp: string;
}

/**
 * Standard API Error Response envelope
 */
export interface ApiErrorResponse {
  success: false;
  message: string;
  statusCode: number;
  errors?: unknown[];
  stack?: string;
  timestamp: string;
}

/**
 * Paginated API Response Envelope
 */
export interface PaginatedResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  timestamp: string;
}

/**
 * Health check status payload
 */
export interface HealthCheckData {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  timestamp: string;
  environment: string;
  nodeVersion: string;
  memoryUsage: {
    rss: string;
    heapTotal: string;
    heapUsed: string;
    external: string;
  };
  database: {
    status: 'connected' | 'connecting' | 'disconnecting' | 'disconnected' | 'unknown';
    host?: string;
    name?: string;
  };
}

// Farm & Field Parcel Management Module
export * from './farmTypes';

/**
 * Crop Recommendation Input parameters supporting standard and alias names
 */
export interface CropRecommendationInput {
  N?: number;
  P?: number;
  K?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  temperature: number;
  humidity?: number;
  moisture?: number;
  ph?: number;
  phLevel?: number;
  rainfall: number;
  soilType?: string;
}

/**
 * Normalized Crop Input features strictly ordered for ML inference
 */
export interface NormalizedCropInput {
  N: number;
  P: number;
  K: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  soilType?: string;
}

/**
 * Individual Crop Recommendation conforming to frontend CropRecommendation interface
 */
export interface CropRecommendationItem {
  id: string;
  cropName: string;
  hindiName?: string;
  category: 'Cereal' | 'Pulse' | 'Cash Crop' | 'Horticulture' | 'Oilseed' | 'Vegetable' | string;
  suitabilityScore: number;
  season: 'Kharif' | 'Rabi' | 'Zaid' | string;
  expectedYield: string;
  estimatedRevenuePerAcre: number;
  costOfCultivationPerAcre: number;
  netProfitPerAcre: number;
  waterRequirement: 'Low' | 'Medium' | 'High' | string;
  durationDays: number;
  matchReasons: string[];
  climateRisk: 'Low' | 'Moderate' | 'High' | string;
  bestSowingWindow: string;
  recommendedFertilizers: Array<{
    name: string;
    dosage: string;
  }>;
  imageUrl?: string;
}

/**
 * Crop Recommendation Response structure
 */
export interface CropRecommendationResponse {
  success: boolean;
  message: string;
  crop: string;
  confidence: number;
  recommendation: CropRecommendationItem;
  data: CropRecommendationItem[];
  input_features: Record<string, number>;
}

/**
 * Farm Alert & Advisory entity for real-time notifications
 */
export interface FarmAlert {
  id: string;
  title: string;
  category: 'weather' | 'pest' | 'price' | 'scheme' | 'system';
  type: 'danger' | 'warning' | 'info' | 'success';
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  sourceType: 'live_telemetry' | 'simulated_fallback' | 'official_advisory';
}

/**
 * Alerts API response envelope
 */
export interface AlertsResponse {
  success: boolean;
  count: number;
  data: FarmAlert[];
}


