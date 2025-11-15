import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translation data
const translations = {
  en: {
    // Common
    welcome: 'Welcome',
    hello: 'Hello',
    goodMorning: 'Good Morning',
    goodAfternoon: 'Good Afternoon',
    goodEvening: 'Good Evening',
    goodNight: 'Good Night',
    dashboard: 'Dashboard',
    overview: 'Overview',
    income: 'Income',
    expenses: 'Expenses',
    goals: 'Goals',
    stocks: 'Stocks',
    settings: 'Settings',
    logout: 'Logout',
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    
    // Navigation
    home: 'Home',
    profile: 'Profile',
    notifications: 'Notifications',
    
    // Financial terms
    totalIncome: 'Total Income',
    totalExpenses: 'Total Expenses',
    totalGoals: 'Total Goals',
    portfolioValue: 'Portfolio Value',
    thisMonth: 'This Month',
    lastMonth: 'Last Month',
    amount: 'Amount',
    date: 'Date',
    description: 'Description',
    category: 'Category',
    source: 'Source',
    target: 'Target',
    progress: 'Progress',
    completed: 'Completed',
    
    // Role-specific
    student: 'Student',
    professional: 'Professional',
    homemaker: 'Homemaker',
    elderly: 'Elderly',
    
    // Student specific
    opportunities: 'Opportunities',
    scholarships: 'Scholarships',
    internships: 'Internships',
    savedOpportunities: 'Saved Opportunities',
    
    // Professional specific
    taxPlanning: 'Tax Planning',
    taxCalculations: 'Tax Calculations',
    taxSavingTips: 'Tax Saving Tips',
    stockHoldings: 'Stock Holdings',
    watchlist: 'Watchlist',
    
    // Homemaker specific
    specialIncome: 'Special Income',
    familyIncome: 'Family Income',
    dwcra: 'DWCRA',
    shg: 'SHG',
    smallBusiness: 'Small Business',
    
    // Elderly specific
    healthcareSchedule: 'Healthcare Schedule',
    insuranceCoverage: 'Insurance Coverage',
    legacyPlanning: 'Legacy Planning',
    savingsSuggestions: 'Savings Suggestions',
    retirementPortfolio: 'Retirement Portfolio',
    healthcareBudget: 'Healthcare Budget',
    lifeGoals: 'Life Goals',
    
    // Time greetings
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    night: 'Night'
  },
  
  hi: {
    // Common
    welcome: 'स्वागत है',
    hello: 'नमस्ते',
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्कार',
    goodEvening: 'शुभ संध्या',
    goodNight: 'शुभ रात्रि',
    dashboard: 'डैशबोर्ड',
    overview: 'अवलोकन',
    income: 'आय',
    expenses: 'व्यय',
    goals: 'लक्ष्य',
    stocks: 'स्टॉक',
    settings: 'सेटिंग्स',
    logout: 'लॉग आउट',
    add: 'जोड़ें',
    edit: 'संपादित करें',
    delete: 'हटाएं',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    loading: 'लोड हो रहा है...',
    error: 'त्रुटि',
    success: 'सफलता',
    
    // Navigation
    home: 'होम',
    profile: 'प्रोफाइल',
    notifications: 'सूचनाएं',
    
    // Financial terms
    totalIncome: 'कुल आय',
    totalExpenses: 'कुल व्यय',
    totalGoals: 'कुल लक्ष्य',
    portfolioValue: 'पोर्टफोलियो मूल्य',
    thisMonth: 'इस महीने',
    lastMonth: 'पिछले महीने',
    amount: 'राशि',
    date: 'तारीख',
    description: 'विवरण',
    category: 'श्रेणी',
    source: 'स्रोत',
    target: 'लक्ष्य',
    progress: 'प्रगति',
    completed: 'पूर्ण',
    
    // Role-specific
    student: 'छात्र',
    professional: 'पेशेवर',
    homemaker: 'गृहिणी',
    elderly: 'वृद्ध',
    
    // Student specific
    opportunities: 'अवसर',
    scholarships: 'छात्रवृत्ति',
    internships: 'इंटर्नशिप',
    savedOpportunities: 'सहेजे गए अवसर',
    
    // Professional specific
    taxPlanning: 'कर योजना',
    taxCalculations: 'कर गणना',
    taxSavingTips: 'कर बचत सुझाव',
    stockHoldings: 'स्टॉक होल्डिंग्स',
    watchlist: 'वॉचलिस्ट',
    
    // Homemaker specific
    specialIncome: 'विशेष आय',
    familyIncome: 'पारिवारिक आय',
    dwcra: 'डीडब्ल्यूसीआरए',
    shg: 'एसएचजी',
    smallBusiness: 'छोटा व्यवसाय',
    
    // Elderly specific
    healthcareSchedule: 'स्वास्थ्य सेवा अनुसूची',
    insuranceCoverage: 'बीमा कवरेज',
    legacyPlanning: 'विरासत योजना',
    savingsSuggestions: 'बचत सुझाव',
    retirementPortfolio: 'सेवानिवृत्ति पोर्टफोलियो',
    healthcareBudget: 'स्वास्थ्य सेवा बजट',
    lifeGoals: 'जीवन लक्ष्य',
    
    // Time greetings
    morning: 'सुबह',
    afternoon: 'दोपहर',
    evening: 'शाम',
    night: 'रात'
  },
  
  es: {
    // Common
    welcome: 'Bienvenido',
    hello: 'Hola',
    goodMorning: 'Buenos Días',
    goodAfternoon: 'Buenas Tardes',
    goodEvening: 'Buenas Tardes',
    goodNight: 'Buenas Noches',
    dashboard: 'Panel',
    overview: 'Resumen',
    income: 'Ingresos',
    expenses: 'Gastos',
    goals: 'Objetivos',
    stocks: 'Acciones',
    settings: 'Configuración',
    logout: 'Cerrar Sesión',
    add: 'Agregar',
    edit: 'Editar',
    delete: 'Eliminar',
    save: 'Guardar',
    cancel: 'Cancelar',
    loading: 'Cargando...',
    error: 'Error',
    success: 'Éxito',
    
    // Navigation
    home: 'Inicio',
    profile: 'Perfil',
    notifications: 'Notificaciones',
    
    // Financial terms
    totalIncome: 'Ingresos Totales',
    totalExpenses: 'Gastos Totales',
    totalGoals: 'Objetivos Totales',
    portfolioValue: 'Valor del Portafolio',
    thisMonth: 'Este Mes',
    lastMonth: 'Mes Pasado',
    amount: 'Cantidad',
    date: 'Fecha',
    description: 'Descripción',
    category: 'Categoría',
    source: 'Fuente',
    target: 'Objetivo',
    progress: 'Progreso',
    completed: 'Completado',
    
    // Role-specific
    student: 'Estudiante',
    professional: 'Profesional',
    homemaker: 'Ama de Casa',
    elderly: 'Adulto Mayor',
    
    // Student specific
    opportunities: 'Oportunidades',
    scholarships: 'Becas',
    internships: 'Pasantías',
    savedOpportunities: 'Oportunidades Guardadas',
    
    // Professional specific
    taxPlanning: 'Planificación Fiscal',
    taxCalculations: 'Cálculos Fiscales',
    taxSavingTips: 'Consejos de Ahorro Fiscal',
    stockHoldings: 'Tenencia de Acciones',
    watchlist: 'Lista de Seguimiento',
    
    // Homemaker specific
    specialIncome: 'Ingresos Especiales',
    familyIncome: 'Ingresos Familiares',
    dwcra: 'DWCRA',
    shg: 'SHG',
    smallBusiness: 'Pequeño Negocio',
    
    // Elderly specific
    healthcareSchedule: 'Horario de Salud',
    insuranceCoverage: 'Cobertura de Seguros',
    legacyPlanning: 'Planificación de Legado',
    savingsSuggestions: 'Sugerencias de Ahorro',
    retirementPortfolio: 'Portafolio de Jubilación',
    healthcareBudget: 'Presupuesto de Salud',
    lifeGoals: 'Objetivos de Vida',
    
    // Time greetings
    morning: 'Mañana',
    afternoon: 'Tarde',
    evening: 'Noche',
    night: 'Noche'
  }
,
  /* Telugu translations - API can provide full translations */
  te: {
    welcome: 'స్వాగతం',
    hello: 'నమస్కారం',
    dashboard: 'డాష్‌బోర్డ్',
    income: 'ఆదాయం',
    expenses: 'ఖర్చులు',
    goals: 'లక్ష్యాలు',
    stocks: 'స్టాక్స్',
    settings: 'సెట్టింగ్‌లు',
    logout: 'లాగ్అవుట్',
    add: 'జోడించు',
    edit: 'సవరించు',
    delete: 'తొలగించు',
    save: 'సేవ్',
    cancel: 'రద్దు',
    loading: 'లోడ్ అవుతోంది...',
    error: 'దోషం',
    success: 'విజయం',
    home: 'హోమ్',
    profile: 'ప్రొఫైల్',
    notifications: 'నోటిఫికేషన్‌లు',
    totalIncome: 'మొత్తం ఆదాయం',
    totalExpenses: 'మొత్తం ఖర్చులు',
    opportunities: 'అవకాశాలు',
    scholarships: 'విద్యార్థివేతనాలు',
    internships: 'ఇంటర్న్‌షిప్‌లు'
  },
  kn: {
    welcome: 'ಸ್ವಾಗತ',
    hello: 'ನಮಸ್ಕಾರ',
    dashboard: 'ಡ್ಯಾಶ್ಬೋರ್ಡ್',
    income: 'ಆದಾಯ',
    expenses: 'ಖರ್ಚುಗಳು',
    goals: 'ಗುರಿಗಳು',
    stocks: 'ಸ್ಟಾಕ್‌ಗಳು',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    logout: 'ಲಾಗ್‌ಔಟ್',
    add: 'ಸೇರಿಸಿ',
    edit: 'ಸಂಪಾದಿಸಿ',
    delete: 'ಅಳಿಸಿ',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    error: 'ದೋಷ',
    success: 'ಯಶಸ್ಸು',
    home: 'ಮುಖಪುಟ',
    profile: 'ಪ್ರೊಫೈಲ್',
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',
    totalIncome: 'ಒಟ್ಟು ಆದಾಯ',
    totalExpenses: 'ಒಟ್ಟು ಖರ್ಚುಗಳು',
    opportunities: 'ಅವಕಾಶಗಳು',
    scholarships: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    internships: 'ಇಂಟರ್ನ್‌ಶಿಪ್‌ಗಳು'
  },
  ta: {
    welcome: 'வரவேற்பு',
    hello: 'வணக்கம்',
    dashboard: 'டாஷ்போர்டு',
    income: 'வருமானம்',
    expenses: 'செலவுகள்',
    goals: 'இலக்குகள்',
    stocks: 'பங்குகள்',
    settings: 'அமைப்புகள்',
    logout: 'வெளியேறு',
    add: 'சேர்',
    edit: 'திருத்து',
    delete: 'நீக்கு',
    save: 'சேமி',
    cancel: 'ரத்துசெய்',
    loading: 'ஏற்றுகிறது...',
    error: 'பிழை',
    success: 'வெற்றி',
    home: 'முகப்பு',
    profile: 'சுயவிவரம்',
    notifications: 'அறிவிப்புகள்',
    totalIncome: 'மொத்த வருமானம்',
    totalExpenses: 'மொத்த செலவுகள்',
    opportunities: 'வாய்ப்புகள்',
    scholarships: 'கல்வி உதவித்தொகை',
    internships: 'பயிற்சி'
  }
};

export const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const [translationCache, setTranslationCache] = useState({});

  // Load language preference from localStorage first (for immediate UI update)
  // Then try to load from user profile if authenticated
  useEffect(() => {
    const savedLanguage = localStorage.getItem('wealthsage-language');
    if (savedLanguage && translations[savedLanguage]) {
      setCurrentLanguage(savedLanguage);
    }
    
    // Try to load from user profile if user is authenticated
    loadLanguageFromProfile();
  }, []);

  // Load language from user profile
  const loadLanguageFromProfile = async () => {
    try {
      const sessionToken = localStorage.getItem('session_token');
      if (!sessionToken) return; // User not authenticated
      
      const response = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${sessionToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user && data.user.language) {
          const profileLanguage = data.user.language;
          if (translations[profileLanguage]) {
            setCurrentLanguage(profileLanguage);
            localStorage.setItem('wealthsage-language', profileLanguage);
          }
        }
      }
    } catch (error) {
      console.error('Error loading language from profile:', error);
      // Continue with localStorage value
    }
  };

  // Save language preference to localStorage and database
  const changeLanguage = async (languageCode) => {
    // Check if language is supported (either in local translations or we can fetch from API)
    const supportedLanguages = ['en', 'hi', 'te', 'kn', 'ta'];
    if (!supportedLanguages.includes(languageCode)) {
      console.error(`Language ${languageCode} not supported`);
      return;
    }

    setIsLoading(true);
    try {
      // Update language immediately for UI responsiveness
      setCurrentLanguage(languageCode);
      localStorage.setItem('wealthsage-language', languageCode);
      
      // Fetch translations from API if not available locally (for te, kn, ta)
      if (['te', 'kn', 'ta'].includes(languageCode)) {
        await fetchTranslationsFromAPI(languageCode);
      }
      
      // Also save to user profile in database
      const sessionToken = localStorage.getItem('session_token');
      if (sessionToken) {
        try {
          await fetch('/api/user/profile', {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${sessionToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ language: languageCode })
          });
        } catch (error) {
          console.error('Error saving language to profile:', error);
          // Continue even if save fails - localStorage is already updated
        }
      }
    } catch (error) {
      console.error('Error changing language:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch translations from API if not available locally
  const fetchTranslationsFromAPI = async (languageCode) => {
    try {
      const response = await fetch(`/api/translations/${languageCode}`);
      if (response.ok) {
        const data = await response.json();
        if (data.translations) {
          setTranslationCache(prev => ({
            ...prev,
            [languageCode]: data.translations
          }));
          return data.translations;
        }
      }
    } catch (error) {
      console.error(`Error fetching translations for ${languageCode}:`, error);
    }
    return null;
  };

  // Get translation for a key
  const t = (key, fallback = key) => {
    // First check local translations
    let translation = translations[currentLanguage]?.[key];
    
    // If not found, check cache
    if (!translation && translationCache[currentLanguage]) {
      translation = translationCache[currentLanguage][key];
    }
    
    // If still not found, use English fallback
    if (!translation) {
      translation = translations['en']?.[key];
    }
    
    // Final fallback
    return translation || fallback;
  };

  // Get available languages
  const getAvailableLanguages = () => {
    return [
      { code: 'en', name: 'English', flag: '��' },
      { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
      { code: 'te', name: 'Telugu', flag: '🇮🇳' },
      { code: 'kn', name: 'Kannada', flag: '🇮🇳' },
      { code: 'ta', name: 'Tamil', flag: '🇮🇳' }
    ];
  };

  // Get current language info
  const getCurrentLanguageInfo = () => {
    const languages = getAvailableLanguages();
    return languages.find(lang => lang.code === currentLanguage) || languages[0];
  };

  // Force re-render when language changes by including currentLanguage in value
  const value = {
    currentLanguage,
    changeLanguage,
    t,
    isLoading,
    getAvailableLanguages,
    getCurrentLanguageInfo,
    isRTL: currentLanguage === 'ar', // For future RTL support
    translationCache // Include cache to trigger updates
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
