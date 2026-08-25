import React from 'react';
import { ChevronDown, Code } from 'lucide-react';

export const SUPPORTED_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', extension: 'js' },
  { id: 'python', label: 'Python', extension: 'py' },
  { id: 'java', label: 'Java', extension: 'java' },
  { id: 'cpp', label: 'C++', extension: 'cpp' },
  { id: 'c', label: 'C', extension: 'c' },
];

export default function LanguageSelector({ selectedLanguage, onSelectLanguage }) {
  return (
    <div className="language-selector-wrapper">
      <label htmlFor="language-select" className="visually-hidden">
        Select Programming Language
      </label>
      <div className="select-container">
        <Code size={15} className="select-icon" />
        <select
          id="language-select"
          value={selectedLanguage}
          onChange={(e) => onSelectLanguage(e.target.value)}
          className="language-dropdown"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label} (.{lang.extension})
            </option>
          ))}
        </select>
        <ChevronDown size={14} className="dropdown-arrow" />
      </div>
    </div>
  );
}
