import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useNotes } from "../../contexts/NotesContext";
import { Category } from "../../types";

const categories: {
  key: Category;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: "work", label: "Work", icon: "briefcase" },
  { key: "study", label: "Study", icon: "school" },
  { key: "personal", label: "Personal", icon: "person" },
];

export default function CategoriesScreen() {
  const { getNotesByCategory } = useNotes();
  const router = useRouter();

  const getCategoryStats = (category: Category) => {
    const notes = getNotesByCategory(category);
    return {
      count: notes.length,
      recent:
        notes.length > 0
          ? Math.max(...notes.map((n) => new Date(n.dateAdded).getTime()))
          : 0,
    };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((category) => {
          const stats = getCategoryStats(category.key);
          return (
            <TouchableOpacity
              key={category.key}
              style={styles.categoryCard}
              onPress={() =>
                router.push(`/category-notes?category=${category.key}` as any)
              }
            >
              <View style={styles.categoryIcon}>
                <Ionicons name={category.icon} size={32} color="#007AFF" />
              </View>

              <View style={styles.categoryInfo}>
                <Text style={styles.categoryTitle}>{category.label}</Text>
                <Text style={styles.categoryCount}>
                  {stats.count} {stats.count === 1 ? "note" : "notes"}
                </Text>
                {stats.count > 0 && (
                  <Text style={styles.categoryRecent}>
                    Last updated: {new Date(stats.recent).toLocaleDateString()}
                  </Text>
                )}
              </View>

              <Ionicons name="chevron-forward" size={24} color="#ccc" />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/add-note" as any)}
      >
        <Ionicons name="add" size={24} color="white" />
        <Text style={styles.addButtonText}>Add Note</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  categoryCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#f0f8ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  categoryRecent: {
    fontSize: 12,
    color: "#999",
  },
  addButton: {
    position: "absolute",
    bottom: 30,
    right: 30,
    backgroundColor: "#007AFF",
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
});
