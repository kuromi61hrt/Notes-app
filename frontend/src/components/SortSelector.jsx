/**
 * Dropdown to sort notes by newest or oldest.
 */
export default function SortSelector({ value, onChange }) {
  return (
    <div className="sort-selector">
      <label htmlFor="sort-select">Sort by:</label>
      <select
        id="sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="sort-select"
      >
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
      </select>
    </div>
  );
}
