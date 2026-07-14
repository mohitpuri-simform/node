export interface ApiResponse<T = unknown> {
  success: boolean;
  status: number;
  message: string;
  data?: T;
  error?: unknown;
  meta?: {
    count?: number;
    page?: number;
    totalPages?: number;
  };
}
