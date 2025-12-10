import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useNotes } from "../contexts/NotesContext";
import { Category, Note } from "../types";

const categoryLabels: Record<Category, string> = {
  work: "Work",
  study: "Study",
  personal: "Personal",
};

export default function CategoryNotesScreen() {
  const { category } = useLocalSearchParams();
  const { getNotesByCategory, deleteNote, sortNotes } = useNotes();
  const router = useRouter();

  const categoryNotes = useMemo(() => {
    if (!category || typeof category !== "string") return [];
    return sortNotes(
      getNotesByCategory(category as Category),
      "dateAdded",
      "desc"
    );
  }, [category, getNotesByCategory, sortNotes]);

  const handleDeleteNote = (noteId: string) => {
    console.log(`Delete button pressed for note ID: ${noteId}`);
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          console.log(`User confirmed deletion for note ID: ${noteId}`);
          try {
            await deleteNote(noteId);
            console.log(`Note deleted successfully`);
          } catch (error) {
            console.error("Delete failed:", error);
            if (
              error instanceof Error &&
              error.message === "User not authenticated"
            ) {
              Alert.alert(
                "Error",
                "You need to be logged in to delete notes. Please log in and try again."
              );
            } else {
              Alert.alert("Error", "Failed to delete note. Please try again.");
            }
          }
        },
      },
    ]);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return (
      date.toLocaleDateString() +
      " " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  const renderNoteItem = ({ item }: { item: Note }) => (
    <TouchableOpacity
      style={styles.noteItem}
      onPress={() => router.push(`/view-note?id=${item.id}` as any)}
    >
      <View style={styles.noteHeader}>
        <Text style={styles.noteTitle} numberOfLines={1}>
          {item.title || "Untitled"}
        </Text>
        <View style={styles.noteActions}>
          <TouchableOpacity
            onPress={() => router.push(`/edit-note?id=${item.id}` as any)}
            style={styles.actionButton}
          >
            <Ionicons name="pencil" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDeleteNote(item.id)}
            style={styles.actionButton}
          >
            <Ionicons name="trash" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.noteContent} numberOfLines={2}>
        {item.content}
      </Text>
      <Text style={styles.noteDate}>Added: {formatDate(item.dateAdded)}</Text>
      {item.dateEdited && (
        <Text style={styles.noteDate}>
          Edited: {formatDate(item.dateEdited)}
        </Text>
      )}
    </TouchableOpacity>
  );

  const categoryName =
    category && typeof category === "string"
      ? categoryLabels[category as Category] || category
      : "Unknown";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName} Notes</Text>
        <TouchableOpacity
          onPress={() => router.push(`/add-note?category=${category}` as any)}
          style={styles.addButton}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {categoryNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>
            No {categoryName.toLowerCase()} notes yet
          </Text>
          <Text style={styles.emptySubtext}>
            Tap the + button to add your first note
          </Text>
        </View>
      ) : (
        <FlatList
          data={categoryNotes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    textAlign: "center",
  },
  addButton: {
    backgroundColor: "#007AFF",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#666",
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    marginTop: 10,
  },
  listContainer: {
    padding: 20,
  },
  noteItem: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  noteActions: {
    flexDirection: "row",
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  noteContent: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 12,
    color: "#999",
  },
});
