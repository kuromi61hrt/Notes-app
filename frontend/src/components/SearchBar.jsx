/**
 * Search bar with debounced input.
 * Calls onSearch with the current value after a 300ms delay.
 */
import { useState, useEffect, useRef } from "react";

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState("");
  const debounceRef = useRef(null);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);

    // Debounce: wait 300ms after the user stops typing
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch(newValue);
    }, 300);
  };

  return (
    <div className="search-bar">
      <span className="search-icon">🔍</span>
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="Search notes by title or content..."
        className="search-input"
      />
      {value && (
        <button
          className="search-clear"
          onClick={() => {
            setValue("");
            onSearch("");
          }}
          title="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
