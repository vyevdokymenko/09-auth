import { api } from '@/lib/api/api';
import { cookies } from 'next/headers';
import type { Note } from '@/types/note';
import type { User } from '@/types/user';

interface SearchNotesRequest {
  searchText?: string;
  tag?: string;
  page?: number;
  perPage?: number;
  sortBy?: 'created' | 'updated';
}

interface SearchNotesResponse {
  notes: Note[];
  totalPages: number;
}

interface SessionResponse {
  success: boolean;
}

interface SessionCheckResult {
  isAuthenticated: boolean;
  setCookieHeaders: string[];
}

async function getCookieHeader(cookieHeader?: string) {
  if (cookieHeader !== undefined) {
    return cookieHeader;
  }

  const cookieStore = await cookies();
  return cookieStore.toString();
}

export const fetchNotes = async (
  request: SearchNotesRequest,
  cookieHeader?: string,
): Promise<SearchNotesResponse> => {
  const search = request.searchText?.trim().length === 0 ? null : request.searchText?.trim();
  const Cookie = await getCookieHeader(cookieHeader);

  const { data } = await api.get<SearchNotesResponse>('/notes', {
    params: {
      search: search,
      tag: request.tag,
      page: request.page ?? 1,
      perPage: request.perPage ?? 12,
      sortBy: request.sortBy,
    },
    headers: { Cookie },
  });
  return data;
};

export const fetchNoteById = async (id: string, cookieHeader?: string): Promise<Note> => {
  const Cookie = await getCookieHeader(cookieHeader);
  const { data } = await api.get<Note>(`/notes/${id}`, { headers: { Cookie } });
  return data;
};

export const getMe = async (cookieHeader?: string): Promise<User> => {
  const Cookie = await getCookieHeader(cookieHeader);
  const { data } = await api.get<User>('/users/me', { headers: { Cookie } });
  return data;
};

export const checkSession = async (cookieHeader?: string): Promise<SessionCheckResult> => {
  const Cookie = await getCookieHeader(cookieHeader);
  const { data, headers } = await api.get<SessionResponse>('/auth/session', {
    headers: { Cookie },
  });
  const responseCookies = headers['set-cookie'];
  const setCookieHeaders = Array.isArray(responseCookies)
    ? responseCookies
    : responseCookies
      ? [responseCookies]
      : [];

  return {
    isAuthenticated: data.success,
    setCookieHeaders,
  };
};
