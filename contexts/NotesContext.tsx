import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Note, NotesContextType } from "../types";
import { useAuth } from "./AuthContext";

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error("useNotes must be used within a NotesProvider");
  }
  return context;
};

export const NotesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadNotes();
    } else {
      setNotes([]);
    }
  }, [user]);

  const loadNotes = async () => {
    if (!user) return;

    try {
      const notesData = await AsyncStorage.getItem(`notes_${user.id}`);
      if (notesData) {
        setNotes(JSON.parse(notesData));
      }
    } catch (error) {
      console.error("Error loading notes:", error);
    }
  };

  const saveNotes = async (updatedNotes: Note[]) => {
    if (!user) {
      console.error("Cannot save notes: no user authenticated");
      return;
    }

    try {
      console.log(`Saving ${updatedNotes.length} notes for user ${user.id}`);
      await AsyncStorage.setItem(
        `notes_${user.id}`,
        JSON.stringify(updatedNotes)
      );
      console.log("Notes saved to AsyncStorage successfully");
      setNotes(updatedNotes);
    } catch (error) {
      console.error("Error saving notes:", error);
      throw error;
    }
  };

  const addNote = async (
    noteData: Omit<Note, "id" | "dateAdded" | "userId">
  ) => {
    if (!user) return;

    const newNote: Note = {
      ...noteData,
      id: Date.now().toString(),
      dateAdded: new Date().toISOString(),
      userId: user.id,
    };

    const updatedNotes = [...notes, newNote];
    await saveNotes(updatedNotes);
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    const updatedNotes = notes.map((note) =>
      note.id === id
        ? { ...note, ...updates, dateEdited: new Date().toISOString() }
        : note
    );
    await saveNotes(updatedNotes);
  };

  const deleteNote = async (id: string) => {
    console.log(`Attempting to delete note with ID: ${id}`);
    console.log(`Current notes:`, notes);
    console.log(`Current user:`, user);

    if (!user) {
      console.error("Cannot delete note: no authenticated user");
      throw new Error("User not authenticated");
    }

    try {
      const updatedNotes = notes.filter((note) => note.id !== id);
      console.log(`Notes after filtering:`, updatedNotes);
      await saveNotes(updatedNotes);
      console.log(`Note deleted successfully`);
    } catch (error) {
      console.error("Error deleting note:", error);
      throw error;
    }
  };

  const getNotesByCategory = (category: string) => {
    return notes.filter((note) => note.category === category);
  };

  const searchNotes = (query: string) => {
    if (!query.trim()) return notes;

    const lowerQuery = query.toLowerCase();
    return notes.filter(
      (note) =>
        note.content.toLowerCase().includes(lowerQuery) ||
        (note.title && note.title.toLowerCase().includes(lowerQuery))
    );
  };

  const sortNotes = (
    notesToSort: Note[],
    sortBy: "dateAdded",
    order: "asc" | "desc"
  ) => {
    return [...notesToSort].sort((a, b) => {
      const dateA = new Date(a.dateAdded).getTime();
      const dateB = new Date(b.dateAdded).getTime();

      if (order === "asc") {
        return dateA - dateB;
      } else {
        return dateB - dateA;
      }
    });
  };

  const value: NotesContextType = {
    notes,
    addNote,
    updateNote,
    deleteNote,
    getNotesByCategory,
    searchNotes,
    sortNotes,
  };

  return (
    <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
  );
};
