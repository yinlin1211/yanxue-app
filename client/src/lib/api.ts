import axios from "axios";

// 使用服务端代理避免 CORS 问题
const BASE_URL = "/api/kidai";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// 请求拦截器：自动附加 token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("aikada_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：只有真实 401（非 mock token）才跳转登录
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const token = localStorage.getItem("aikada_token");
      // mock token 不触发跳转
      if (token && token.startsWith("mock_token_")) {
        return Promise.reject(err);
      }
      localStorage.removeItem("aikada_token");
      localStorage.removeItem("aikada_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ========== Auth API ==========
export const authApi = {
  sendSms: (phone: string) =>
    apiClient.post("/auth/send-sms", { phone }),
  loginBySms: (phone: string, code: string) =>
    apiClient.post<{ token: string; user: User }>("/auth/login/sms", { phone, code }),
  register: (phone: string, code: string, nickname: string) =>
    apiClient.post<{ token: string; user: User }>("/auth/register", { phone, code, nickname }),
  getMe: () => apiClient.get<User>("/auth/me"),
};

// ========== CheckIn API ==========
export const checkInApi = {
  getList: (page = 1, pageSize = 20, activityType?: string) =>
    apiClient.get<PaginatedResponse<CheckIn>>("/checkins", { params: { page, pageSize, activityType } }),
  getDetail: (id: string) => apiClient.get<CheckIn>(`/checkins/${id}`),
  create: (data: CreateCheckInRequest) => apiClient.post<CheckIn>("/checkins", data),
  getTodayStats: () => apiClient.get<CheckInStats>("/checkins/stats/today"),
  getStats: (period?: string, startDate?: string, endDate?: string) =>
    apiClient.get<CheckInStats>("/checkins/stats", { params: { period, startDate, endDate } }),
  uploadImage: (formData: FormData) =>
    apiClient.post<{ url: string }>("/checkins/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// ========== Task API ==========
export const taskApi = {
  getList: (page = 1, pageSize = 20, difficulty?: string, status?: string) =>
    apiClient.get<PaginatedResponse<Task>>("/tasks", { params: { page, pageSize, difficulty, status } }),
  getDetail: (id: string) => apiClient.get<Task>(`/tasks/${id}`),
  accept: (id: string) => apiClient.post(`/tasks/${id}/accept`),
  submit: (id: string, data: FormData) =>
    apiClient.post(`/tasks/${id}/submit`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  getMyTasks: (page = 1) => apiClient.get<PaginatedResponse<UserTask>>("/tasks/my", { params: { page } }),
};

// ========== Square API ==========
export const squareApi = {
  getPosts: (page = 1, sort = "latest") =>
    apiClient.get<PaginatedResponse<SquarePost>>("/square/posts", { params: { page, sort } }),
  getDetail: (id: string) => apiClient.get<SquarePost>(`/square/posts/${id}`),
  like: (id: string) => apiClient.post(`/square/posts/${id}/like`),
  unlike: (id: string) => apiClient.delete(`/square/posts/${id}/like`),
  getComments: (id: string, page = 1) =>
    apiClient.get<PaginatedResponse<Comment>>(`/square/posts/${id}/comments`, { params: { page } }),
  addComment: (id: string, content: string) =>
    apiClient.post(`/square/posts/${id}/comments`, { content }),
};

// ========== Shop API ==========
export const shopApi = {
  getProducts: (page = 1, category?: string) =>
    apiClient.get<PaginatedResponse<ShopProduct>>("/shop/products", { params: { page, category } }),
  getDetail: (id: string) => apiClient.get<ShopProduct>(`/shop/products/${id}`),
  redeem: (id: string) => apiClient.post(`/shop/products/${id}/redeem`),
  getOrders: (page = 1) => apiClient.get<PaginatedResponse<ShopOrder>>("/shop/orders", { params: { page } }),
};

// ========== Profile API ==========
export const profileApi = {
  getProfile: (userId?: string) =>
    apiClient.get<UserProfile>(userId ? `/users/${userId}` : "/users/me"),
  getBadges: () => apiClient.get<Badge[]>("/users/me/badges"),
  getStats: () => apiClient.get<CheckInStats>("/users/me/stats"),
  updateProfile: (data: { nickname?: string; avatarUrl?: string }) =>
    apiClient.put<User>("/users/me", data),
};

// ========== Types ==========
export interface User {
  id: string;
  phone: string;
  nickname: string;
  avatarUrl?: string;
  role: string;
  isAdmin: boolean;
  createdAt: string;
}

export interface UserProfile extends User {
  level: number;
  points: number;
  totalCheckIns: number;
  currentStreak: number;
}

export interface CheckIn {
  id: string;
  userId: string;
  activityType: string;
  title: string;
  description?: string;
  photos: string[];
  locationName?: string;
  latitude?: number;
  longitude?: number;
  mood?: string;
  weather?: string;
  isPublic: boolean;
  createdAt: string;
  user?: User;
}

export interface CheckInStats {
  today: number;
  thisMonth: number;
  thisYear: number;
  total: number;
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  totalDistance: number;
  totalDuration: number;
  activityStats: Record<string, number>;
}

export interface CreateCheckInRequest {
  activityType: string;
  title: string;
  description?: string;
  photos?: string[];
  locationName?: string;
  latitude?: number;
  longitude?: number;
  mood?: string;
  weather?: string;
  isPublic: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  pointsReward: number;
  coverImage?: string;
  minAge?: number;
  maxAge?: number;
  duration?: number;
  deadline?: string;
  status: string;
  reviewStatus: string;
  createdAt: string;
}

export interface UserTask {
  id: string;
  task: Task;
  status: string;
  acceptedAt: string;
  completedAt?: string;
}

export interface SquarePost {
  id: string;
  userId: string;
  content: string;
  photos: string[];
  likeCount: number;
  commentCount: number;
  isLiked?: boolean;
  isPinned: boolean;
  postType: string;
  createdAt: string;
  user: {
    id: string;
    nickname: string;
    avatarUrl?: string;
  };
  checkInId?: string;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    nickname: string;
    avatarUrl?: string;
  };
}

export interface ShopProduct {
  id: string;
  name: string;
  description: string;
  images: string[];
  pointsCost: number;
  originalPrice?: number;
  category: string;
  stock: number;
  isActive: boolean;
  isLimited: boolean;
  weeklyRedeemLimit?: number;
}

export interface ShopOrder {
  id: string;
  product: ShopProduct;
  pointsCost: number;
  status: string;
  createdAt: string;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  iconUrl?: string;
  earnedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
