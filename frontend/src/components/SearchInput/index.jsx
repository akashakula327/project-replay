import "./index.css";

const SearchInput = ({ placeholder = "Search...", value = "", onChange, className = "" }) => {
  return (
    <input
      type="search"
      className={`field ${className}`}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  );
};

export default SearchInput;