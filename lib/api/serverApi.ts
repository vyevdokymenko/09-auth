import { api } from '@/lib/api/api';
import type { Note } from '@/types/note';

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