import { useEffect, useRef, useState } from "react";
import { AiFillCaretDown, AiFillCaretUp } from "react-icons/ai";

interface Option {
  value: string;
  label: string;
}

interface DropdownProps {
  options: Option[];
  selectedValue: string;
  onSelect: (value: string) => void;
  width: string;
  placeholder: string;
}

const CustomDropdown: React.FC<DropdownProps> = ({
  options,
  selectedValue,
  onSelect,
  width,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [filteredOptions, setFilteredOptions] = useState<Option[]>();

  const selectedLabel =
    options.find((opt) => opt.value === selectedValue)?.label || "";

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const handleOptionClick = (value: string) => {
    setIsOpen(false);
    onSelect(value);
    setFilteredOptions(options);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setFilteredOptions(options);
  }, [options]);

  const handleFilter = (value: string) => {
    const filtered = options.filter((single: Option) =>
      single.label.toLowerCase().includes(value.toLowerCase()),
    );
    setFilteredOptions(filtered);
  };

  return (
    <div className="relative w-full min-w-0" ref={dropdownRef}>
      <button
        className="flex h-10 w-full items-center justify-between gap-1 rounded-full bg-[#fbf4f5] px-3.5 text-[#200f13] max-[359px]:px-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8a1538]"
        onClick={toggleDropdown}
      >
        <span className="truncate text-sm font-medium max-[359px]:text-xs">
          {(selectedValue && selectedLabel) || placeholder}
        </span>
        {isOpen ? (
          <AiFillCaretUp
            className="h-4 w-4 shrink-0 text-gray-400 max-[359px]:h-3 max-[359px]:w-3"
            onClick={toggleDropdown}
          />
        ) : (
          <AiFillCaretDown
            className="h-4 w-4 shrink-0 text-gray-400 max-[359px]:h-3 max-[359px]:w-3"
            onClick={toggleDropdown}
          />
        )}
      </button>
      {isOpen && (
        <div
          className="absolute right-0 z-10 mt-2 max-h-[400px] overflow-y-auto rounded-lg border-2 border-gray-300 bg-white shadow-lg"
          style={{ width }}
        >
          <input
            type="text"
            onChange={(e) => handleFilter(e.target.value)}
            className="w-full rounded border border-black p-2 text-xs font-normal"
            placeholder="Search"
          />
          {filteredOptions?.map((option) => (
            <button
              key={option.value}
              className="block w-full px-4 py-2 text-left text-sm font-normal hover:bg-[#f3b6c6] "
              onClick={() => handleOptionClick(option.value)}
              style={{
                background:
                  selectedValue.length && selectedValue === option.value
                    ? "#8a1538"
                    : "",
                color:
                  selectedValue.length && selectedValue === option.value
                    ? "white"
                    : "",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
