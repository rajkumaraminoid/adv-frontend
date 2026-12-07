import { Search } from "lucide-react";
export default function SearchInput({ value, onChange, placeholder = "Search" }) {
  return (
    <label className="search">
      <Search size={16} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}
