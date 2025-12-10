import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useNotes } from "../contexts/NotesContext";

export default function ViewNoteScreen() {
  const { id } = useLocalSearchParams();
  const { notes, deleteNote } = useNotes();
  const { user } = useAuth();
  const router = useRouter();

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
            console.log(`Note deleted, navigating back`);
            router.back();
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

  useEffect(() => {
    if (!user) {
      router.replace("/login" as any);
    }
  }, [user, router]);

  const note = notes.find((n) => n.id === id);

  if (!note) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Note Not Found</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.errorText}>Note not found</Text>
        </View>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return (
      date.toLocaleDateString() +
      " at " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {note.title || "Untitled"}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => router.push(`/edit-note?id=${note.id}` as any)}
            style={styles.editButton}
          >
            <Ionicons name="pencil" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDeleteNote(note.id)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.noteMeta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{note.category}</Text>
          </View>
          <Text style={styles.dateText}>
            Created: {formatDate(note.dateAdded)}
          </Text>
          {note.dateEdited && (
            <Text style={styles.dateText}>
              Edited: {formatDate(note.dateEdited)}
            </Text>
          )}
        </View>

        <Text style={styles.noteContent}>{note.content}</Text>
      </ScrollView>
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
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    textAlign: "center",
  },
  editButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#666",
    marginTop: 20,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  noteMeta: {
    marginBottom: 20,
  },
  categoryBadge: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  categoryText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  dateText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  noteContent: {
    fontSize: 16,
    color: "#333",
    lineHeight: 24,
  },
});
