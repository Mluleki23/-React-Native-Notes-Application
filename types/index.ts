export interface User {
  id: string;
  email: string;
  username: string;
  password: string; // In a real app, this would be hashed
}

export interface Note {
  id: string;
  title?: string;
  content: string;
  category: string;
  dateAdded: string;
  dateEdited?: string;
  userId: string;
}

export type Category = "work" | "study" | "personal";

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    username: string,
    password: string
  ) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  isLoading: boolean;
}

export interface NotesContextType {
  notes: Note[];
  addNote: (note: Omit<Note, "id" | "dateAdded" | "userId">) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  getNotesByCategory: (category: string) => Note[];
  searchNotes: (query: string) => Note[];
  sortNotes: (
    notes: Note[],
    sortBy: "dateAdded",
    order: "asc" | "desc"
  ) => Note[];
}
