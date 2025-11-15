import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ThemedButton } from './ThemeProvider';

const LanguageToggle = ({ className = '' }) => {
  const { currentLanguage, changeLanguage, getAvailableLanguages, getCurrentLanguageInfo, isLoading } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const languages = getAvailableLanguages();
  const currentLangInfo = getCurrentLanguageInfo();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLanguageChange = async (languageCode) => {
    if (languageCode !== currentLanguage) {
      await changeLanguage(languageCode);
    }
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <ThemedButton
        onClick={() => setIsOpen(!isOpen)}
        variant="ghost"
        size="sm"
        className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-primary-50 transition-colors duration-200"
        disabled={isLoading}
      >
        <Globe className="h-4 w-4 text-primary-600" />
        <span className="text-sm font-medium text-text-primary">
          {currentLangInfo.flag} {currentLangInfo.name}
        </span>
        <ChevronDown 
          className={`h-4 w-4 text-text-tertiary transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`} 
        />
      </ThemedButton>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-border-primary py-2 z-50"
          >
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageChange(language.code)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-primary-50 transition-colors duration-200"
                disabled={isLoading}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{language.flag}</span>
                  <span className="text-sm font-medium text-text-primary">
                    {language.name}
                  </span>
                </div>
                {language.code === currentLanguage && (
                  <Check className="h-4 w-4 text-primary-600" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-lg">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-200 border-t-primary-600"></div>
        </div>
      )}
    </div>
  );
};

export default LanguageToggle;
