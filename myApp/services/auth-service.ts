import { tokenStorage } from '@/services/token-storage';

const BASE_URL = 'https://react-native-backend-production-d412.up.railway.app';

type ApiResponse<T> = {
  isSuccess: boolean;
  message: string;
  statusCode: number;
  data?: T;
};

function isApiResponse<T>(value: unknown): value is ApiResponse<T> {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.isSuccess === 'boolean' &&
    typeof v.message === 'string' &&
    typeof v.statusCode === 'number' &&
    'data' in v
  );
}

type LoginResponseData = {
  accessToken: string;
  refreshToken?: string;
  user?: {
    id: string;
    username: string;
    imageProfileURL?: string;
  };
};

type RefreshResponseData = {
  accessToken: string;
  message?: string;
};

type LogoutResponseData = {
  message?: string;
};

type DeleteAvatarResponseData = {
  imageProfileURL?: string;
  imageProfileUrl?: string;
  message?: string;
};

export type AccountProfile = {
  id: string;
  username: string;
  imageProfileUrl?: string;
  imageProfileURL?: string;
  createdAt?: string;
  isConfirmed?: boolean;
  roles?: string[];
};

async function postJson<TResponse>(path: string, body: unknown): Promise<ApiResponse<TResponse>> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const text = await res.text().catch(() => '');
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Invalid server response (${res.status}). Body: ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const maybe = json as Partial<ApiResponse<TResponse>>;
    throw new Error(maybe?.message || `HTTP error ${res.status}`);
  }

  // Backend may return either ApiResponse<T> or raw T
  if (isApiResponse<TResponse>(json)) {
    return json;
  }

  return {
    isSuccess: true,
    message: 'Success',
    statusCode: res.status,
    data: json as TResponse,
  };
}

async function postJsonAuthorized<TResponse>(path: string, body: unknown): Promise<ApiResponse<TResponse>> {
  const accessToken = await tokenStorage.getAccessToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : null),
    },
    body: JSON.stringify(body),
  });

  const text = await res.text().catch(() => '');
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Invalid server response (${res.status}). Body: ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const maybe = json as Partial<ApiResponse<TResponse>>;
    throw new Error(maybe?.message || `HTTP error ${res.status}`);
  }

  if (isApiResponse<TResponse>(json)) {
    return json;
  }

  return {
    isSuccess: true,
    message: 'Success',
    statusCode: res.status,
    data: json as TResponse,
  };
}

async function getJson<TResponse>(path: string): Promise<ApiResponse<TResponse>> {
  const accessToken = await tokenStorage.getAccessToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : null),
    },
  });

  const text = await res.text().catch(() => '');
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Invalid server response (${res.status}). Body: ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const maybe = json as Partial<ApiResponse<TResponse>>;
    throw new Error(maybe?.message || `HTTP error ${res.status}`);
  }

  // Backend may return either ApiResponse<T> or raw T
  if (isApiResponse<TResponse>(json)) {
    return json;
  }

  return {
    isSuccess: true,
    message: 'Success',
    statusCode: res.status,
    data: json as TResponse,
  };
}

async function postFormData<TResponse>(path: string, formData: FormData): Promise<ApiResponse<TResponse>> {
  const accessToken = await tokenStorage.getAccessToken();

  console.log('📤 FormData request:', path, 'token:', !!accessToken);

  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : null),
    },
    body: formData,
  });

  console.log('📥 FormData response:', path, 'status:', res.status);

  const text = await res.text().catch(() => '');
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Invalid server response (${res.status}). Body: ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const maybe = json as Partial<ApiResponse<TResponse>>;
    throw new Error(maybe.message || `HTTP error ${res.status}`);
  }

  return json as ApiResponse<TResponse>;
}

async function deleteJson<TResponse>(path: string): Promise<ApiResponse<TResponse>> {
  const accessToken = await tokenStorage.getAccessToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : null),
    },
  });

  const text = await res.text().catch(() => '');
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Invalid server response (${res.status}). Body: ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    const maybe = json as Partial<ApiResponse<TResponse>>;
    throw new Error(maybe?.message || `HTTP error ${res.status}`);
  }

  if (isApiResponse<TResponse>(json)) {
    return json;
  }

  return {
    isSuccess: true,
    message: 'Success',
    statusCode: res.status,
    data: json as TResponse,
  };
}

export const authService = {
  async register(payload: { username: string; password: string; confirmPassword: string }) {
    return postJson<unknown>('/api/Account/Register', payload);
  },

  async loginByUsername(payload: { username: string; password: string }) {
    return postJson<LoginResponseData>('/api/Auth/LoginByUsername', payload);
  },

  async refresh(payload: { refreshToken: string }) {
    return postJson<RefreshResponseData>('/api/Auth/refresh', payload);
  },

  async logout(payload: { refreshToken: string }) {
    return postJsonAuthorized<LogoutResponseData>('/api/Auth/logout', payload);
  },

  async getProfile() {
    return getJson<AccountProfile>('/api/Account/profile');
  },

  async uploadAvatar(payload: { userId: string; file: { uri: string; name: string; type: string } | File }) {
    const formData = new FormData();
    // Some backends are case-sensitive / have different param names; send both.
    formData.append('UserId', payload.userId);
    formData.append('userId', payload.userId);

    formData.append('File', payload.file as any);
    formData.append('file', payload.file as any);
    return postFormData<{ imageProfileURL?: string; imageProfileUrl?: string; avatarUrl?: string; message?: string }>(
      '/api/Account/UploadAvatar',
      formData
    );
  },

  async deleteAvatar() {
    return deleteJson<DeleteAvatarResponseData>('/api/Account/avatar');
  },
};
