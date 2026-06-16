import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check, X } from 'lucide-react';

interface DropdownOption {
  id: string;
  name: string;
  flag?: string; // Optional emoji flag
}

interface DropdownSearchProps {
  options: DropdownOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder: string;
  disabled?: boolean;
  label: string;
  idAttr: string;
}

export default function DropdownSearch({
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
  label,
  idAttr
}: DropdownSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click outside listener to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.id === value);

  // Filter options based on search query
  const filteredOptions = options.filter(opt =>
    opt.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (id: string) => {
    onChange(id);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  return (
    <div className="relative w-full mb-4 text-left" ref={dropdownRef} id={`dropdown-container-${idAttr}`}>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">
        {label}
      </label>
      
      <button
        id={idAttr}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-3 text-sm rounded-xl border transition-all duration-200 outline-none backdrop-blur-xs
          ${disabled 
            ? 'bg-slate-50/50 border-slate-200/50 text-slate-400 cursor-not-allowed' 
            : isOpen 
              ? 'bg-white/80 border-blue-500 shadow-[0_0_0_3px_rgba(59,130,246,0.15)] text-slate-800' 
              : 'bg-white/40 border-white/50 hover:border-slate-350 text-slate-850 active:scale-[0.99]'
          }`}
      >
        <span className="flex items-center gap-2 truncate">
          {selectedOption?.flag && <span className="text-base">{selectedOption.flag}</span>}
          <span className={selectedOption ? 'text-slate-900 font-semibold' : 'text-slate-400 font-normal'}>
            {selectedOption ? selectedOption.name : placeholder}
          </span>
        </span>
        
        <div className="flex items-center gap-1">
          {selectedOption && !disabled && (
            <span 
              onClick={handleClear}
              className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen && !disabled ? 'rotate-180 text-blue-500' : ''}`} />
        </div>
      </button>

      {/* Dropdown overlay */}
      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1.5 bg-white/75 backdrop-blur-md border border-white/60 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Internal search filter bar */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-white/40 bg-white/40">
            <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full bg-transparent border-none text-xs text-slate-700 placeholder-slate-400 outline-none py-1 focus:ring-0"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="p-0.5 text-slate-400 hover:text-slate-600">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Options List */}
          <div className="max-h-[170px] overflow-y-auto py-1 scrollbar-thin">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = opt.id === value;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelect(opt.id)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-xs text-left transition-colors
                      ${isSelected 
                        ? 'bg-blue-50/80 text-blue-700 font-semibold' 
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {opt.flag && <span className="text-sm">{opt.flag}</span>}
                      <span>{opt.name}</span>
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-3 text-xs text-slate-400 text-center font-mono">
                No matching options found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
