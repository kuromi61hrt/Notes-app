/**
 * Custom hook for notes CRUD operations, search, and sorting.
 *
 * Returns:
 *   notes, isLoading, error
 *   fetchNotes(search, sort)     — load notes from API
 *   createNote(title, content)   — POST a new note
 *   updateNote(id, title, content) — PUT an existing note
 *   deleteNote(id)               — DELETE a note
 */
import { useState, useCallback } from "react";
import api from "../api/axios";

export function useNotes() {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Fetch notes with optional search & sort ──────────────────────────
  const fetchNotes = useCallback(async (search = "", sort = "newest") => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get("/notes", {
        params: { search: search || undefined, sort },
      });
      setNotes(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load notes");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Create a new note ────────────────────────────────────────────────
  const createNote = useCallback(async (title, content) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post("/notes", { title, content });
      setNotes((prev) => [response.data, ...prev]); // Prepend to list
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create note");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Update an existing note ──────────────────────────────────────────
  const updateNote = useCallback(async (id, title, content) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.put(`/notes/${id}`, { title, content });
      setNotes((prev) =>
        prev.map((note) => (note.id === id ? response.data : note))
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update note");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Delete a note ────────────────────────────────────────────────────
  const deleteNote = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((note) => note.id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete note");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { notes, isLoading, error, fetchNotes, createNote, updateNote, deleteNote };
}
