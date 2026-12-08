import { type NewNote, type Note } from '@/types/note';
import { api } from './api';
import { User } from '@/types/user';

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

interface UserCredentials {
  email: string;
  password: string;
}

export const fetchNotes = async (request: SearchNotesRequest): Promise<SearchNotesResponse> => {
  const search = request.searchText?.trim().length === 0 ? null : request.searchText?.trim();
  const { data } = await api.get<SearchNotesResponse>('/notes', {
    params: {
      search: search,
      tag: request.tag,
      page: request.page ?? 1,
      perPage: request.perPage ?? 12,
      sortBy: request.sortBy,
    },
  });
  return data;
};

export const fetchNoteById = async (id: string): Promise<Note> => {
  const { data } = await api.get<Note>(`/notes/${id}`);
  return data;
};

export const createNote = async (note: NewNote): Promise<Note> => {
  const { data } = await api.post<Note>('/notes', note);
  return data;
};

export const deleteNote = async (noteId: Note['id']): Promise<Note> => {
  const { data } = await api.delete<Note>(`/notes/${noteId}`);
  return data;
};

export const register = async (payload: UserCredentials): Promise<User> => {
  const { data } = await api.post<User>('/auth/register', payload, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return data;
};

export const login = async (payload: UserCredentials): Promise<User> => {
  const { data } = await api.post<User>('/auth/login', payload, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return data;
};

export const checkSession = async (): Promise<boolean> => {
  const { data } = await api.get<{ success: boolean }>('/auth/session');
  return data.success;
};

export const getMe = async () => {
  const { data } = await api.get<User>('/users/me');
  return data;
};

export const logout = async (): Promise<void> => {
  await api.post<{ message: string }>('/auth/logout');
};

export const updateMe = async (payload: { email: string; username: string }): Promise<User> => {
  const { data } = await api.patch('/users/me', payload, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return data;
};
