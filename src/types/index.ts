// Core data types for the biotech platform

export interface Recipe {
  id: string;
  name: string;
  description: string;
  category: RecipeCategory;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  metadata: RecipeMetadata;
  createdAt: Date;
  updatedAt: Date;
  status: RecipeStatus;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: Unit;
  concentration?: number;
  purity?: number;
  supplier?: string;
  lotNumber?: string;
  expiryDate?: Date;
}

export interface RecipeStep {
  id: string;
  order: number;
  description: string;
  duration?: number; // in minutes
  temperature?: number; // in Celsius
  pressure?: number; // in bar
  pH?: number;
  notes?: string;
}

export interface RecipeMetadata {
  version: string;
  author: string;
  department: string;
  protocol: string;
  safetyLevel: SafetyLevel;
  tags: string[];
  estimatedDuration: number; // in minutes
}

export interface AnalyticsData {
  id: string;
  timestamp: Date;
  recipeId: string;
  metrics: Record<string, number>;
  quality: QualityMetrics;
  efficiency: EfficiencyMetrics;
}

export interface QualityMetrics {
  purity: number;
  yield: number;
  consistency: number;
  contamination: number;
}

export interface EfficiencyMetrics {
  timeToComplete: number;
  resourceUtilization: number;
  costPerUnit: number;
  wastePercentage: number;
}

export interface DashboardData {
  totalRecipes: number;
  activeRecipes: number;
  completedToday: number;
  qualityScore: number;
  efficiencyScore: number;
  recentAnalytics: AnalyticsData[];
  chartData: ChartDataPoint[];
}

export interface ChartDataPoint {
  date: string;
  value: number;
  category?: string;
  recipeId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  permissions: Permission[];
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, any>;
}

// Enums
export enum RecipeCategory {
  SYNTHESIS = 'synthesis',
  PURIFICATION = 'purification',
  ANALYSIS = 'analysis',
  FORMULATION = 'formulation',
  TESTING = 'testing',
}

export enum RecipeStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  DEPRECATED = 'deprecated',
}

export enum Unit {
  GRAM = 'g',
  MILLIGRAM = 'mg',
  MICROGRAM = 'μg',
  LITER = 'L',
  MILLILITER = 'mL',
  MICROLITER = 'μL',
  MOLAR = 'M',
  MILLIMOLAR = 'mM',
  MICROMOLAR = 'μM',
  PERCENT = '%',
  PPM = 'ppm',
  UNIT = 'unit',
}

export enum SafetyLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum UserRole {
  RESEARCHER = 'researcher',
  TECHNICIAN = 'technician',
  SUPERVISOR = 'supervisor',
  ADMIN = 'admin',
}

export enum Permission {
  READ_RECIPES = 'read:recipes',
  WRITE_RECIPES = 'write:recipes',
  DELETE_RECIPES = 'delete:recipes',
  READ_ANALYTICS = 'read:analytics',
  WRITE_ANALYTICS = 'write:analytics',
  MANAGE_USERS = 'manage:users',
  MANAGE_SYSTEM = 'manage:system',
}

// UI State types
export interface UIState {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  loading: boolean;
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}
