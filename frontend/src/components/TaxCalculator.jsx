import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calculator, 
  DollarSign, 
  TrendingUp, 
  FileText, 
  AlertCircle, 
  CheckCircle,
  Info,
  Scale,
  ArrowRight
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from './ThemeProvider';
import { useLanguage } from '../context/LanguageContext';

const TaxCalculator = ({ onSave, onExport, className = '' }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    // Basic Information
    financialYear: '2024-25',
    age: 30,
    residentialStatus: 'Resident',
    
    // Income Details
    salary: 0,
    businessIncome: 0,
    capitalGains: 0,
    otherIncome: 0,
    
    // Deductions
    standardDeduction: 50000,
    hra: 0,
    lta: 0,
    medicalInsurance: 0,
    homeLoanInterest: 0,
    homeLoanPrincipal: 0,
    educationLoanInterest: 0,
    donations: 0,
    otherDeductions: 0,
    
    // 80C Deductions
    elss: 0,
    ppf: 0,
    nsc: 0,
    fd: 0,
    lifeInsurance: 0,
    epf: 0,
    sukanyaSamriddhi: 0,
    other80C: 0,
    
    // Other Chapter VI-A Deductions
    nps: 0,
    healthInsurance: 0,
    educationExpenses: 0,
    medicalExpenses: 0,
    otherDeductions80: 0
  });

  const [calculations, setCalculations] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // New Tax Regime slabs for FY 2024-25
  const newRegimeSlabs = {
    '2024-25': [
      { min: 0, max: 300000, rate: 0 },
      { min: 300000, max: 700000, rate: 5 },
      { min: 700000, max: 1000000, rate: 10 },
      { min: 1000000, max: 1200000, rate: 15 },
      { min: 1200000, max: 1500000, rate: 20 },
      { min: 1500000, max: Infinity, rate: 30 }
    ]
  };

  // Old Tax Regime slabs for FY 2024-25
  const oldRegimeSlabs = {
    '2024-25': [
      { min: 0, max: 250000, rate: 0 },
      { min: 250000, max: 500000, rate: 5 },
      { min: 500000, max: 1000000, rate: 20 },
      { min: 1000000, max: Infinity, rate: 30 }
    ]
  };

  const handleInputChange = (field, value) => {
    // Sanitize to allow only digits and a single decimal point
    const sanitized = String(value)
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*)\./g, '$1');

    setFormData(prev => ({
      ...prev,
      [field]: sanitized === '' ? 0 : parseFloat(sanitized) || 0
    }));
  };

  // Calculate tax based on regime
  const calculateTaxByRegime = (regime, financialYear) => {
    const {
      salary, businessIncome, capitalGains, otherIncome,
      standardDeduction, hra, lta, medicalInsurance, homeLoanInterest,
      homeLoanPrincipal, educationLoanInterest, donations, otherDeductions,
      elss, ppf, nsc, fd, lifeInsurance, epf, sukanyaSamriddhi, other80C,
      nps, healthInsurance, educationExpenses, medicalExpenses, otherDeductions80
    } = formData;

    // Calculate Gross Total Income
    const grossTotalIncome = salary + businessIncome + capitalGains + otherIncome;

    let totalDeductions = 0;
    let taxableIncome = 0;

    if (regime === 'old') {
      // Old Regime: All deductions allowed
      const totalStandardDeductions = standardDeduction + hra + lta + medicalInsurance;
      const total80C = Math.min(
        elss + ppf + nsc + fd + lifeInsurance + epf + sukanyaSamriddhi + other80C + homeLoanPrincipal,
        150000
      );
      const total80D = Math.min(healthInsurance, 25000);
      const total80E = educationLoanInterest;
      const total80G = Math.min(donations, grossTotalIncome * 0.1);
      const total80TTA = Math.min(25000, salary);
      const totalNPS = Math.min(nps, 50000);

      totalDeductions = totalStandardDeductions + total80C + total80D + 
                       total80E + total80G + total80TTA + totalNPS + 
                       homeLoanInterest + educationExpenses + medicalExpenses + otherDeductions80;
      
      taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);
    } else {
      // New Regime: Only standard deduction (₹50,000)
      totalDeductions = 50000; // Standard deduction only
      taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);
    }

    // Calculate Tax as per slabs
    const slabs = regime === 'old' 
      ? (oldRegimeSlabs[financialYear] || oldRegimeSlabs['2024-25'])
      : (newRegimeSlabs[financialYear] || newRegimeSlabs['2024-25']);
    
    let tax = 0;
    let remainingIncome = taxableIncome;

    for (const slab of slabs) {
      if (remainingIncome <= 0) break;
      
      const taxableInThisSlab = Math.min(remainingIncome, slab.max - slab.min);
      tax += (taxableInThisSlab * slab.rate) / 100;
      remainingIncome -= taxableInThisSlab;
    }

    // Add Cess (4%)
    const cess = tax * 0.04;
    const totalTax = tax + cess;

    return {
      grossTotalIncome,
      totalDeductions,
      taxableIncome,
      tax,
      cess,
      totalTax,
      effectiveTaxRate: grossTotalIncome > 0 ? (totalTax / grossTotalIncome) * 100 : 0
    };
  };

  const calculateTax = () => {
    setIsCalculating(true);
    const { financialYear } = formData;

    // Calculate for both regimes
    const oldRegimeCalc = calculateTaxByRegime('old', financialYear);
    const newRegimeCalc = calculateTaxByRegime('new', financialYear);

    // Determine which is better
    const savings = oldRegimeCalc.totalTax - newRegimeCalc.totalTax;
    const betterRegime = savings > 0 ? 'new' : 'old';
    const savingsAmount = Math.abs(savings);

    // Calculate deductions breakdown for old regime
    const {
      salary, businessIncome, capitalGains, otherIncome,
      standardDeduction, hra, lta, medicalInsurance, homeLoanInterest,
      homeLoanPrincipal, educationLoanInterest, donations, otherDeductions,
      elss, ppf, nsc, fd, lifeInsurance, epf, sukanyaSamriddhi, other80C,
      nps, healthInsurance, educationExpenses, medicalExpenses, otherDeductions80
    } = formData;

    const grossTotalIncome = salary + businessIncome + capitalGains + otherIncome;
    const totalStandardDeductions = standardDeduction + hra + lta + medicalInsurance;
    const total80C = Math.min(
      elss + ppf + nsc + fd + lifeInsurance + epf + sukanyaSamriddhi + other80C + homeLoanPrincipal,
      150000
    );
    const total80D = Math.min(healthInsurance, 25000);
    const total80E = educationLoanInterest;
    const total80G = Math.min(donations, grossTotalIncome * 0.1);
    const total80TTA = Math.min(25000, salary);
    const totalNPS = Math.min(nps, 50000);

    // Create calculations object with comparison
    const calculations = {
      oldRegime: oldRegimeCalc,
      newRegime: newRegimeCalc,
      comparison: {
        betterRegime,
        savingsAmount,
        savingsPercentage: grossTotalIncome > 0 ? (savingsAmount / grossTotalIncome) * 100 : 0
      },
      deductions: {
        standardDeductions: totalStandardDeductions,
        '80C': total80C,
        '80D': total80D,
        '80E': total80E,
        '80G': total80G,
        '80TTA': total80TTA,
        'NPS': totalNPS,
        other: homeLoanInterest + educationExpenses + medicalExpenses + otherDeductions80
      }
    };

    // Add recommendations
    calculations.recommendations = generateRecommendations(formData, calculations);

    setCalculations(calculations);
    setIsCalculating(false);
  };

  const generateRecommendations = (data, calc) => {
    const recommendations = [];

    // Regime recommendation
    if (calc.comparison.betterRegime === 'new') {
      recommendations.push({
        type: 'regime',
        title: 'New Regime is Better for You',
        description: `You can save ₹${calc.comparison.savingsAmount.toLocaleString()} by choosing the New Tax Regime`,
        priority: 'high',
        potentialSavings: calc.comparison.savingsAmount
      });
    } else if (calc.comparison.betterRegime === 'old') {
      recommendations.push({
        type: 'regime',
        title: 'Old Regime is Better for You',
        description: `You can save ₹${calc.comparison.savingsAmount.toLocaleString()} by choosing the Old Tax Regime`,
        priority: 'high',
        potentialSavings: calc.comparison.savingsAmount
      });
    }

    // Check 80C utilization (only for old regime)
    const current80C = calc.deductions['80C'];
    if (current80C < 150000 && calc.oldRegime.totalTax > calc.newRegime.totalTax) {
      const potential80CSavings = (150000 - current80C) * 0.3; // Assuming 30% tax rate
      recommendations.push({
        type: '80C',
        title: 'Maximize 80C Deductions',
        description: `You can save more by investing ₹${(150000 - current80C).toLocaleString()} in 80C instruments`,
        priority: 'high',
        potentialSavings: potential80CSavings
      });
    }

    // Check 80D utilization
    const current80D = calc.deductions['80D'];
    if (current80D < 25000 && calc.oldRegime.totalTax > calc.newRegime.totalTax) {
      const potential80DSavings = (25000 - current80D) * 0.3;
      recommendations.push({
        type: '80D',
        title: 'Increase Health Insurance',
        description: `Increase health insurance premium to save more`,
        priority: 'medium',
        potentialSavings: potential80DSavings
      });
    }

    // Check HRA optimization
    if (data.hra === 0 && data.salary > 500000 && calc.oldRegime.totalTax > calc.newRegime.totalTax) {
      recommendations.push({
        type: 'HRA',
        title: 'Optimize HRA',
        description: 'Consider HRA if you pay rent to reduce taxable income',
        priority: 'low',
        potentialSavings: 0
      });
    }

    return recommendations;
  };

  // Calculate tax on mount and when formData changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      calculateTax();
    }, 300);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tax Calculator Form */}
      <ThemedCard className="p-6">
        <div className="mb-6">
          <ThemedText variant="h3" className="font-bold text-text-primary">
            Tax Calculator
          </ThemedText>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Income Section */}
          <div className="space-y-6">
            <div>
              <ThemedText variant="h4" className="font-semibold text-text-primary mb-4">
                Income Details
              </ThemedText>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Salary Income
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.salary}
                      onChange={(e) => handleInputChange('salary', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Business Income
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.businessIncome}
                    onChange={(e) => handleInputChange('businessIncome', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Capital Gains
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.capitalGains}
                    onChange={(e) => handleInputChange('capitalGains', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Other Income
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.otherIncome}
                    onChange={(e) => handleInputChange('otherIncome', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* 80C Deductions */}
            <div>
              <ThemedText variant="h4" className="font-semibold text-text-primary mb-4">
                80C Deductions (Max ₹1.5 Lakh)
              </ThemedText>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">
                      ELSS
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.elss}
                      onChange={(e) => handleInputChange('elss', e.target.value)}
                      className="w-full px-3 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">
                      PPF
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.ppf}
                      onChange={(e) => handleInputChange('ppf', e.target.value)}
                      className="w-full px-3 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">
                      Life Insurance
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.lifeInsurance}
                      onChange={(e) => handleInputChange('lifeInsurance', e.target.value)}
                      className="w-full px-3 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">
                      EPF
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.epf}
                      onChange={(e) => handleInputChange('epf', e.target.value)}
                      className="w-full px-3 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1">
                    Home Loan Principal
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.homeLoanPrincipal}
                    onChange={(e) => handleInputChange('homeLoanPrincipal', e.target.value)}
                    className="w-full px-3 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Deductions Section */}
          <div className="space-y-6">
            <div>
              <ThemedText variant="h4" className="font-semibold text-text-primary mb-4">
                Other Deductions
              </ThemedText>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Standard Deduction
                  </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                    value={formData.standardDeduction}
                    onChange={(e) => handleInputChange('standardDeduction', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="50000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    HRA
                  </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                    value={formData.hra}
                    onChange={(e) => handleInputChange('hra', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Health Insurance (80D)
                  </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                    value={formData.healthInsurance}
                    onChange={(e) => handleInputChange('healthInsurance', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    NPS (80CCD)
                  </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                    value={formData.nps}
                    onChange={(e) => handleInputChange('nps', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Home Loan Interest
                  </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                    value={formData.homeLoanInterest}
                    onChange={(e) => handleInputChange('homeLoanInterest', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Donations (80G)
                  </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                    value={formData.donations}
                    onChange={(e) => handleInputChange('donations', e.target.value)}
                    className="w-full px-4 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </ThemedCard>

      {/* Tax Calculation Results */}
      {calculations && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Regime Comparison Header */}
          <ThemedCard className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Scale className="h-6 w-6 text-blue-600" />
                <ThemedText variant="h3" className="font-bold text-text-primary">
                  Old vs New Regime Comparison
                </ThemedText>
              </div>
              {calculations.comparison.betterRegime === 'new' ? (
                <div className="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-semibold flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>New Regime Saves ₹{calculations.comparison.savingsAmount.toLocaleString()}</span>
                </div>
              ) : (
                <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg font-semibold flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Old Regime Saves ₹{calculations.comparison.savingsAmount.toLocaleString()}</span>
                </div>
              )}
            </div>
            <ThemedText variant="body" className="text-text-secondary">
              Compare both tax regimes to see which one saves you more money
            </ThemedText>
          </ThemedCard>

          {/* Side by Side Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Old Regime */}
            <ThemedCard className={`p-6 ${calculations.comparison.betterRegime === 'old' ? 'ring-2 ring-blue-500' : ''}`}>
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-semibold text-text-primary">
                  Old Tax Regime
                </ThemedText>
                {calculations.comparison.betterRegime === 'old' && (
                  <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    Better Choice
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Gross Total Income</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.oldRegime.grossTotalIncome.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Total Deductions</ThemedText>
                  <ThemedText variant="body" className="font-semibold text-green-600">
                    ₹{calculations.oldRegime.totalDeductions.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Taxable Income</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.oldRegime.taxableIncome.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Tax</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.oldRegime.tax.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Cess (4%)</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.oldRegime.cess.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-3 bg-blue-50 rounded-lg px-4 mt-4">
                  <ThemedText variant="h5" className="font-bold text-text-primary">Total Tax</ThemedText>
                  <ThemedText variant="h5" className="font-bold text-blue-600">
                    ₹{calculations.oldRegime.totalTax.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="text-center pt-2">
                  <ThemedText variant="small" className="text-text-secondary">
                    Effective Tax Rate: {calculations.oldRegime.effectiveTaxRate.toFixed(2)}%
                  </ThemedText>
                </div>
              </div>
            </ThemedCard>

            {/* New Regime */}
            <ThemedCard className={`p-6 ${calculations.comparison.betterRegime === 'new' ? 'ring-2 ring-green-500' : ''}`}>
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-semibold text-text-primary">
                  New Tax Regime
                </ThemedText>
                {calculations.comparison.betterRegime === 'new' && (
                  <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    Better Choice
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Gross Total Income</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.newRegime.grossTotalIncome.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="py-2 border-b border-border-primary">
                  <div className="flex justify-between items-center">
                    <ThemedText variant="body" className="text-text-secondary">Total Deductions</ThemedText>
                    <ThemedText variant="body" className="font-semibold text-green-600">
                      ₹{calculations.newRegime.totalDeductions.toLocaleString()}
                    </ThemedText>
                  </div>
                  <ThemedText variant="small" className="text-text-tertiary italic mt-1">
                    (Standard deduction only)
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Taxable Income</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.newRegime.taxableIncome.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Tax</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.newRegime.tax.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border-primary">
                  <ThemedText variant="body" className="text-text-secondary">Cess (4%)</ThemedText>
                  <ThemedText variant="body" className="font-semibold">
                    ₹{calculations.newRegime.cess.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="flex justify-between items-center py-3 bg-green-50 rounded-lg px-4 mt-4">
                  <ThemedText variant="h5" className="font-bold text-text-primary">Total Tax</ThemedText>
                  <ThemedText variant="h5" className="font-bold text-green-600">
                    ₹{calculations.newRegime.totalTax.toLocaleString()}
                  </ThemedText>
                </div>
                
                <div className="text-center pt-2">
                  <ThemedText variant="small" className="text-text-secondary">
                    Effective Tax Rate: {calculations.newRegime.effectiveTaxRate.toFixed(2)}%
                  </ThemedText>
                </div>
              </div>
            </ThemedCard>
          </div>

          {/* Recommendations */}
          <ThemedCard className="p-6">
            <ThemedText variant="h4" className="font-semibold text-text-primary mb-4">
              Tax Saving Recommendations
            </ThemedText>
            
            <div className="space-y-3">
              {calculations.recommendations.map((rec, index) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  rec.priority === 'high' ? 'border-red-200 bg-red-50' :
                  rec.priority === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
                }`}>
                  <div className="flex items-start space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      rec.priority === 'high' ? 'bg-red-100' :
                      rec.priority === 'medium' ? 'bg-yellow-100' :
                      'bg-blue-100'
                    }`}>
                      <Info className={`w-3 h-3 ${
                        rec.priority === 'high' ? 'text-red-600' :
                        rec.priority === 'medium' ? 'text-yellow-600' :
                        'text-blue-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <ThemedText variant="body" className="font-semibold text-text-primary mb-1">
                        {rec.title}
                      </ThemedText>
                      <ThemedText variant="small" className="text-text-secondary mb-2">
                        {rec.description}
                      </ThemedText>
                      {rec.potentialSavings > 0 && (
                        <ThemedText variant="small" className="text-green-600 font-medium">
                          Potential Savings: ₹{rec.potentialSavings.toLocaleString()}
                        </ThemedText>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {calculations.recommendations.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <ThemedText variant="body" className="text-text-secondary">
                    Great! You're maximizing your tax savings.
                  </ThemedText>
                </div>
              )}
            </div>
          </ThemedCard>
        </motion.div>
      )}
    </div>
  );
};

export default TaxCalculator;
