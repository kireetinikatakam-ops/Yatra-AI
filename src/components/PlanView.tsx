import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Sliders,
  Check,
  MapPin,
  Car,
  ShieldCheck,
  RefreshCw,
  Zap,
  Volume2,
  Camera,
  CheckCircle2,
  Circle,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Copy,
  Download,
  Wallet,
  AlertCircle,
  Compass,
  RotateCcw
} from 'lucide-react';
import {
  Destination,
  TripPreferences,
  LiveEnvironmentalContext,
  Itinerary,
  TravelStyle,
  PartyType,
  BudgetTier,
  Attraction
} from '../types';
import { PlaceImage } from './PlaceImage';

interface CustomExpense {
  id: string;
  dayNumber: number;
  label: string;
  amount: number;
  category: string;
}

interface PlanViewProps {
  destination: Destination;
  preferences: TripPreferences;
  onUpdatePreferences: (prefs: Partial<TripPreferences>) => void;
  liveContext: LiveEnvironmentalContext;
  onUpdateLiveContext: (updater: (prev: LiveEnvironmentalContext) => LiveEnvironmentalContext) => void;
  onGenerateItinerary: () => Promise<void>;
  isGenerating: boolean;
  generationError?: string | null;
  activeItinerary: Itinerary | null;
  onToggleStopStatus?: (dayNumber: number, stopId: string) => void;
  onMoveStop?: (dayNumber: number, index: number, direction: 'up' | 'down') => void;
  onRemoveStop?: (dayNumber: number, stopId: string) => void;
  onAddAttractionToDay?: (attraction: Attraction, dayNumber: number) => void;
  onNavigateToTab: (tab: 'navigate' | 'adapt' | 'know') => void;
  onPlayAudio: (text: string) => void;
}

export const PlanView: React.FC<PlanViewProps> = ({
  destination,
  preferences,
  onUpdatePreferences,
  liveContext,
  onUpdateLiveContext,
  onGenerateItinerary,
  isGenerating,
  generationError,
  activeItinerary,
  onToggleStopStatus,
  onMoveStop,
  onRemoveStop,
  onAddAttractionToDay,
  onNavigateToTab,
  onPlayAudio,
}) => {
  const [selectedDayTab, setSelectedDayTab] = useState<number>(1);
  const [selectedAddAttractionId, setSelectedAddAttractionId] = useState<string>('');
  const [copiedItinerary, setCopiedItinerary] = useState(false);

  // Persistent Budget Tracker custom expenses per destination
  const storageKey = `yatra-budget-expenses-${destination.id}`;
  const [customExpenses, setCustomExpenses] = useState<CustomExpense[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [expenseLabel, setExpenseLabel] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');

  useEffect(() => {
    setSelectedDayTab(1);
    setSelectedAddAttractionId(destination.attractions?.[0]?.id || '');
    try {
      const saved = localStorage.getItem(`yatra-budget-expenses-${destination.id}`);
      setCustomExpenses(saved ? JSON.parse(saved) : []);
    } catch {
      setCustomExpenses([]);
    }
  }, [destination.id, destination.attractions]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(customExpenses));
    } catch {
      // ignore storage quota errors
    }
  }, [customExpenses, storageKey]);

  // Keep selectedDayTab valid when itinerary days change
  useEffect(() => {
    if (activeItinerary && activeItinerary.days.length > 0) {
      const exists = activeItinerary.days.some((d) => d.dayNumber === selectedDayTab);
      if (!exists) {
        setSelectedDayTab(activeItinerary.days[0].dayNumber);
      }
    }
  }, [activeItinerary, selectedDayTab]);

  const travelStyles: { style: TravelStyle; desc: string; icon: string }[] = [
    { style: 'Cultural & Heritage', desc: 'Deep historic immersion & monuments', icon: '🏛️' },
    { style: 'Foodie Trail', desc: 'Bazaars, street delicacies & tea rooms', icon: '🍲' },
    { style: 'Relaxed Explorer', desc: 'Generous breaks, scenic walks & cafes', icon: '☕' },
    { style: 'Fast-Paced Sightseer', desc: 'Maximized sights with efficient hops', icon: '⚡' },
    { style: 'Nature & Serenity', desc: 'Gardens, sunrise lakes & quiet spots', icon: '🌿' },
    { style: 'Adventure & Active', desc: 'Fort hikes, sunset ridges & cycling', icon: '🧗' },
  ];

  const partyTypes: { type: PartyType; icon: string }[] = [
    { type: 'Solo', icon: '🎒' },
    { type: 'Couple', icon: '💑' },
    { type: 'Family with Kids', icon: '👨‍👩‍👧' },
    { type: 'Group of Friends', icon: '👥' },
  ];

  const availableInterests = [
    'Architecture',
    'Street Photography',
    'Local Crafts & Textiles',
    'Royal Palaces',
    'Spiritual Rituals',
    'Hidden Gems',
    'Rooftop Sunsets',
    'Night Bazaars',
  ];

  const dietaryOptions = ['Vegetarian', 'Vegan', 'Halal', 'Gluten-Free', 'Low Spice', 'Local Street Food Lover'];

  const toggleInterest = (interest: string) => {
    const current = preferences.interests || [];
    if (current.includes(interest)) {
      onUpdatePreferences({ interests: current.filter((i) => i !== interest) });
    } else {
      onUpdatePreferences({ interests: [...current, interest] });
    }
  };

  const toggleDietary = (diet: string) => {
    const current = preferences.dietaryNeeds || [];
    if (current.includes(diet)) {
      onUpdatePreferences({ dietaryNeeds: current.filter((d) => d !== diet) });
    } else {
      onUpdatePreferences({ dietaryNeeds: [...current, diet] });
    }
  };

  const handleDaysCountChange = (newDays: number) => {
    const dailyRate = preferences.budgetTier.includes('Backpacker')
      ? 45
      : preferences.budgetTier.includes('Luxury')
      ? 220
      : destination.avgDailyCost || 95;
    onUpdatePreferences({
      daysCount: newDays,
      budgetAmount: dailyRate * newDays,
    });
  };

  const handleAddCustomExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(expenseAmount);
    if (!expenseLabel.trim() || isNaN(numeric) || numeric <= 0) return;

    setCustomExpenses((prev) => [
      {
        id: `exp-${Date.now()}`,
        dayNumber: selectedDayTab,
        label: expenseLabel.trim(),
        amount: Math.round(numeric * 100) / 100,
        category: 'Daily Spend',
      },
      ...prev,
    ]);
    setExpenseLabel('');
    setExpenseAmount('');
  };

  const handleRemoveExpense = (id: string) => {
    setCustomExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  // Compute live Budget Tracker statistics synced to completed itinerary stops + custom expenses
  const budgetMetrics = useMemo(() => {
    const days = activeItinerary?.days || [];
    const perDayBreakdown = days.map((day) => {
      const completedStopsSpend = day.stops
        .filter((s) => s.status === 'completed')
        .reduce((sum, s) => sum + (s.costEstimate || 0), 0);
      const customDaySpend = customExpenses
        .filter((e) => e.dayNumber === day.dayNumber)
        .reduce((sum, e) => sum + e.amount, 0);
      const completedCount = day.stops.filter((s) => s.status === 'completed').length;
      const estimatedDailyBudget = day.dailyEstCost || Math.round((preferences.budgetAmount || 120) / Math.max(days.length, 1));
      return {
        dayNumber: day.dayNumber,
        completedCount,
        totalStops: day.stops.length,
        spent: Math.round((completedStopsSpend + customDaySpend) * 100) / 100,
        estimated: estimatedDailyBudget,
      };
    });

    const totalBudget = preferences.budgetAmount || activeItinerary?.totalEstCost || 150;
    const totalSpent = Math.round(
      perDayBreakdown.reduce((sum, d) => sum + d.spent, 0) * 100
    ) / 100;
    const percentUsed = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

    return {
      totalBudget,
      totalSpent,
      remaining: Math.round((totalBudget - totalSpent) * 100) / 100,
      percentUsed,
      perDayBreakdown,
    };
  }, [activeItinerary, customExpenses, preferences.budgetAmount]);

  const formatItineraryAsText = () => {
    if (!activeItinerary) return '';
    const lines: string[] = [
      `${activeItinerary.title} (${destination.name}, ${destination.country})`,
      `Summary: ${activeItinerary.summary}`,
      `Total Est. Cost: ${activeItinerary.totalEstCost} ${activeItinerary.currency}`,
      '',
    ];
    activeItinerary.days.forEach((day) => {
      lines.push(`=== Day ${day.dayNumber}: ${day.theme} ===`);
      day.stops.forEach((s, idx) => {
        lines.push(
          `${idx + 1}. ${s.name} [${s.arrivalTime} - ${s.departureTime}] (${s.category} • ${s.indoorOutdoor})`
        );
        lines.push(`   Why: ${s.whyRecommended}`);
        lines.push(`   Tip: ${s.localProTip}`);
      });
      lines.push('');
    });
    return lines.join('\n');
  };

  const handleCopyItinerary = () => {
    const text = formatItineraryAsText();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedItinerary(true);
    setTimeout(() => setCopiedItinerary(false), 2000);
  };

  const handleDownloadItinerary = () => {
    const text = formatItineraryAsText();
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${destination.name.toLowerCase().replace(/\s+/g, '-')}-itinerary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Context-Aware Travel Engine Formula Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white border border-slate-700 shadow-md">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Continuous Contextual Intelligence</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading">
          Plan Your {destination.name} Trip with Real-World Context
        </h2>
        <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
          <b>Yatra AI</b> factors in your unique travel style alongside live weather, road traffic, attraction queue times, and a persistent daily budget tracker as you complete each stop.
        </p>

        {/* The Equation Visualized */}
        <div className="mt-6 p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300">
          <span className="px-2 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-semibold">PREFERENCES</span>
          <span className="text-slate-500 font-bold">+</span>
          <span className="px-2 py-1 rounded bg-blue-950 text-blue-300 border border-blue-800/60 font-semibold">LOCATION</span>
          <span className="text-slate-500 font-bold">+</span>
          <span className="px-2 py-1 rounded bg-amber-950 text-amber-300 border border-amber-800/60 font-semibold">BUDGET & TIME</span>
          <span className="text-slate-500 font-bold">+</span>
          <span className="px-2 py-1 rounded bg-purple-950 text-purple-300 border border-purple-800/60 font-semibold">WEATHER & TRAFFIC</span>
          <span className="text-slate-500 font-bold">+</span>
          <span className="px-2 py-1 rounded bg-rose-950 text-rose-300 border border-rose-800/60 font-semibold">QUEUE & CROWDS</span>
          <span className="text-emerald-400 font-bold">→</span>
          <span className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold shadow-xs">AI ITINERARY</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Planning Configuration Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-600" />
              <span>1. Travel Style & Party</span>
            </h3>

            {/* Travel Style Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Select Style</label>
              <div className="grid grid-cols-2 gap-2.5">
                {travelStyles.map((item) => (
                  <button
                    key={item.style}
                    type="button"
                    onClick={() => onUpdatePreferences({ travelStyle: item.style })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      preferences.travelStyle === item.style
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600 text-slate-900'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="text-base">{item.icon}</div>
                    <div className="text-xs font-bold mt-1 text-slate-900">{item.style}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Party Type Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Travel Party</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {partyTypes.map((p) => (
                  <button
                    key={p.type}
                    type="button"
                    onClick={() => onUpdatePreferences({ partyType: p.type })}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      preferences.partyType === p.type
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{p.icon}</span>
                    <span>{p.type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration & Daily Timing */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  Trip Duration: <span className="text-emerald-700 font-extrabold">{preferences.daysCount} {preferences.daysCount === 1 ? 'Day' : 'Days'}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="4"
                  value={preferences.daysCount}
                  onChange={(e) => handleDaysCountChange(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>1 Day</span>
                  <span>2 Days</span>
                  <span>3 Days</span>
                  <span>4 Days</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  Daily Hours
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={preferences.startTime || '08:30'}
                    onChange={(e) => onUpdatePreferences({ startTime: e.target.value })}
                    className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg p-2 font-medium w-full"
                  />
                  <span className="text-slate-400 text-xs">to</span>
                  <input
                    type="time"
                    value={preferences.endTime || '20:30'}
                    onChange={(e) => onUpdatePreferences({ endTime: e.target.value })}
                    className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg p-2 font-medium w-full"
                  />
                </div>
              </div>
            </div>

            {/* Budget Tier */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Budget Level ({preferences.budgetAmount} {preferences.currency} Total Est.)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Backpacker ($)', 'Moderate ($$)', 'Luxury ($$$)'] as BudgetTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      const dailyRate = tier.includes('Backpacker') ? 45 : tier.includes('Moderate') ? (destination.avgDailyCost || 95) : 220;
                      onUpdatePreferences({ budgetTier: tier, budgetAmount: dailyRate * preferences.daysCount });
                    }}
                    className={`py-2 px-2.5 rounded-lg border text-xs font-semibold text-center transition-all cursor-pointer ${
                      preferences.budgetTier === tier
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Interests checklist */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Specific Interests</label>
              <div className="flex flex-wrap gap-1.5">
                {availableInterests.map((interest) => {
                  const isChecked = (preferences.interests || []).includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 text-emerald-700" />}
                      <span>{interest}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dietary & Accommodations */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Dietary Preferences</label>
              <div className="flex flex-wrap gap-1.5">
                {dietaryOptions.map((diet) => {
                  const isChecked = (preferences.dietaryNeeds || []).includes(diet);
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => toggleDietary(diet)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-slate-900 text-white font-semibold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {diet}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Environmental Toggles (Real-Time Inputs) */}
            <div className="pt-4 border-t border-slate-100 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <Zap className="w-4 h-4" />
                  <span>2. Live Environmental Context</span>
                </span>
                <span className="text-[10px] text-slate-500 font-normal">Adjust to simulate conditions</span>
              </div>

              {/* Weather selector */}
              <div>
                <div className="text-[11px] font-semibold text-slate-600 mb-1">Weather Forecast:</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { condition: 'Sunny', temp: 27, rain: 5 },
                    { condition: 'Rainy / Storm', temp: 22, rain: 85 },
                    { condition: 'Extreme Heat', temp: 39, rain: 0 },
                  ].map((w) => (
                    <button
                      key={w.condition}
                      type="button"
                      onClick={() =>
                        onUpdateLiveContext((prev) => ({
                          ...prev,
                          weather: {
                            condition: w.condition as any,
                            temp: w.temp,
                            rainProb: w.rain,
                          },
                        }))
                      }
                      className={`py-1.5 px-2 rounded-md text-[11px] font-semibold text-center border transition-all cursor-pointer ${
                        liveContext?.weather?.condition === w.condition
                          ? 'bg-white border-emerald-600 text-emerald-800 shadow-xs ring-1 ring-emerald-600'
                          : 'bg-white/60 border-slate-200 text-slate-600'
                      }`}
                    >
                      {w.condition === 'Sunny' ? '☀️ Sunny' : w.condition.includes('Rain') ? '🌧️ Rainy' : '🔥 39°C Heat'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Traffic selector */}
              <div>
                <div className="text-[11px] font-semibold text-slate-600 mb-1">Traffic Congestion:</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {['Light', 'Moderate', 'Heavy Gridlock'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        onUpdateLiveContext((prev) => ({
                          ...prev,
                          traffic: {
                            level: lvl as any,
                            delayMinutes: lvl === 'Heavy Gridlock' ? 45 : lvl === 'Moderate' ? 15 : 0,
                          },
                        }))
                      }
                      className={`py-1.5 px-2 rounded-md text-[11px] font-semibold text-center border transition-all cursor-pointer ${
                        liveContext.traffic.level === lvl
                          ? 'bg-white border-emerald-600 text-emerald-800 shadow-xs ring-1 ring-emerald-600'
                          : 'bg-white/60 border-slate-200 text-slate-600'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {generationError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{generationError}</span>
              </div>
            )}

            {/* Big Action Button */}
            <button
              id="generate-itinerary-btn"
              type="button"
              disabled={isGenerating}
              onClick={onGenerateItinerary}
              className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 shadow-md transition-all active:scale-98 cursor-pointer ${
                isGenerating
                  ? 'bg-emerald-700 text-white opacity-80 cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Yatra AI is Synthesizing Contextual Itinerary...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>Generate Context-Aware Itinerary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Generated Itinerary Preview + Persistent Budget Tracker */}
        <div className="lg:col-span-6 space-y-6">
          {activeItinerary ? (
            <>
              {/* Persistent Budget Tracker Module */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Persistent Budget Tracker
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Automatically updates as you mark stops completed + custom expenses
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-900">
                      {budgetMetrics.totalSpent} <span className="text-slate-400 font-semibold">/ {budgetMetrics.totalBudget} {preferences.currency}</span>
                    </div>
                    <div className={`text-[11px] font-bold ${budgetMetrics.remaining < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {budgetMetrics.remaining >= 0
                        ? `${budgetMetrics.remaining} ${preferences.currency} remaining`
                        : `${Math.abs(budgetMetrics.remaining)} ${preferences.currency} over budget`}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        budgetMetrics.percentUsed > 90 ? 'bg-rose-500' : budgetMetrics.percentUsed > 70 ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${budgetMetrics.percentUsed}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {budgetMetrics.perDayBreakdown.map((d) => (
                      <div key={d.dayNumber} className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                        <div className="font-bold text-slate-800 flex items-center justify-between">
                          <span>Day {d.dayNumber}</span>
                          <span className="text-[10px] text-emerald-700">{d.completedCount}/{d.totalStops} done</span>
                        </div>
                        <div className="text-slate-600 mt-0.5 font-mono">
                          {d.spent} / {d.estimated} {preferences.currency}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Log Custom Daily Expense */}
                <form onSubmit={handleAddCustomExpense} className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={expenseLabel}
                    onChange={(e) => setExpenseLabel(e.target.value)}
                    placeholder={`Day ${selectedDayTab} expense (e.g. Chai, Taxi)`}
                    className="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    placeholder={preferences.currency}
                    className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log</span>
                  </button>
                </form>

                {customExpenses.length > 0 && (
                  <div className="space-y-1 max-h-28 overflow-y-auto pr-1 border-t border-slate-100 pt-2">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                      <span>Logged Extra Expenses</span>
                      <button
                        type="button"
                        onClick={() => setCustomExpenses([])}
                        className="text-slate-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>Clear</span>
                      </button>
                    </div>
                    {customExpenses.map((exp) => (
                      <div key={exp.id} className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-50">
                        <span className="text-slate-700">
                          <span className="font-semibold text-emerald-700 mr-1.5">Day {exp.dayNumber}:</span>
                          {exp.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{exp.amount} {preferences.currency}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveExpense(exp.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete expense"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Itinerary Timeline Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 mb-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Active Contextual Itinerary</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 font-heading">
                      {activeItinerary.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={handleCopyItinerary}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedItinerary ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedItinerary ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadItinerary}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {activeItinerary.summary}
                </p>

                {/* Day Tabs */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {activeItinerary.days.map((d) => (
                      <button
                        key={d.dayNumber}
                        type="button"
                        onClick={() => setSelectedDayTab(d.dayNumber)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                          selectedDayTab === d.dayNumber
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Day {d.dayNumber} ({d.stops.length})
                      </button>
                    ))}
                  </div>
                  <div className="text-xs font-bold text-emerald-700 shrink-0">
                    Est. {activeItinerary.totalEstCost} {activeItinerary.currency}
                  </div>
                </div>

                {/* Quick Add Attraction to Selected Day */}
                {onAddAttractionToDay && destination.attractions && destination.attractions.length > 0 && (
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <select
                      value={selectedAddAttractionId}
                      onChange={(e) => setSelectedAddAttractionId(e.target.value)}
                      className="flex-1 min-w-[160px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-medium"
                    >
                      {destination.attractions.map((attr) => (
                        <option key={attr.id} value={attr.id}>
                          {attr.name} ({attr.category})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const attr = destination.attractions.find((a) => a.id === selectedAddAttractionId);
                        if (attr) onAddAttractionToDay(attr, selectedDayTab);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Day {selectedDayTab}</span>
                    </button>
                  </div>
                )}

                {/* Day Stops Timeline */}
                {(() => {
                  const currentDay =
                    activeItinerary.days.find((d) => d.dayNumber === selectedDayTab) ||
                    activeItinerary.days[0];
                  if (!currentDay) return null;

                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs text-slate-500 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                        <span className="font-semibold text-emerald-900">{currentDay.theme}</span>
                        <span>~{currentDay.walkingDistanceKm} km walk</span>
                      </div>

                      {currentDay.stops.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                          No stops scheduled for Day {currentDay.dayNumber}. Use the selector above to add an attraction!
                        </div>
                      ) : (
                        <div className="relative border-l-2 border-emerald-200 pl-4 space-y-6 ml-2">
                          {currentDay.stops.map((stop, index) => {
                            const stopPhoto =
                              stop.image ||
                              destination.attractions.find(
                                (a) =>
                                  a.id === stop.attractionId ||
                                  a.name.toLowerCase() === stop.name.toLowerCase() ||
                                  stop.name.toLowerCase().includes(a.name.toLowerCase())
                              )?.image;
                            const isCompleted = stop.status === 'completed';

                            return (
                              <div key={stop.id} className="relative group">
                                {/* Number Badge */}
                                <div
                                  className={`absolute -left-[25px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shadow-xs ${
                                    isCompleted
                                      ? 'bg-emerald-600 text-white ring-2 ring-emerald-200'
                                      : 'bg-slate-900 text-white'
                                  }`}
                                >
                                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : index + 1}
                                </div>

                                <div
                                  className={`p-4 rounded-xl border transition-all shadow-xs ${
                                    isCompleted
                                      ? 'bg-emerald-50/40 border-emerald-200'
                                      : 'bg-slate-50 group-hover:bg-white border-slate-200'
                                  }`}
                                >
                                  {/* Real Verified Place Photo */}
                                  <div className="relative h-32 w-full mb-3 rounded-lg overflow-hidden bg-slate-200">
                                    <PlaceImage
                                      placeName={stop.name}
                                      cityName={destination.name}
                                      preferredUrl={stopPhoto}
                                      coordinates={stop.coordinates}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute top-2 left-2 bg-black/65 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                                      <Camera className="w-2.5 h-2.5 text-emerald-400" />
                                      <span>Real Place Photo</span>
                                    </div>
                                    {stop.costEstimate > 0 && (
                                      <div className="absolute bottom-2 right-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                                        Est. {stop.costEstimate} {activeItinerary.currency}
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                        {stop.category} • {stop.indoorOutdoor}
                                      </span>
                                      <h4 className={`font-bold text-sm ${isCompleted ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                                        {stop.name}
                                      </h4>
                                    </div>
                                    <div className="text-right shrink-0">
                                      <div className="text-xs font-bold text-slate-900">{stop.arrivalTime}</div>
                                      <div className="text-[10px] text-slate-500">{stop.durationMinutes} mins</div>
                                    </div>
                                  </div>

                                  <div className="mt-2 text-xs text-slate-600 leading-relaxed">
                                    {stop.whyRecommended}
                                  </div>

                                  <div className="mt-2 text-[11px] text-emerald-900 bg-emerald-100/70 p-2 rounded-lg font-medium">
                                    💡 <b>Pro Tip:</b> {stop.localProTip}
                                  </div>

                                  {stop.transitFromPrevious && (
                                    <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center gap-2 text-[11px] text-slate-500">
                                      <Car className="w-3.5 h-3.5 text-slate-400" />
                                      <span>{stop.transitFromPrevious.mode}: {stop.transitFromPrevious.durationMinutes} mins ({stop.transitFromPrevious.distanceKm} km)</span>
                                    </div>
                                  )}

                                  {/* Action Bar: Complete, Reorder, Remove, Audio */}
                                  <div className="mt-3 pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                      {onToggleStopStatus && (
                                        <button
                                          type="button"
                                          onClick={() => onToggleStopStatus(currentDay.dayNumber, stop.id)}
                                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                            isCompleted
                                              ? 'bg-emerald-600 text-white'
                                              : 'bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300'
                                          }`}
                                        >
                                          {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : <Circle className="w-3 h-3" />}
                                          <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
                                        </button>
                                      )}

                                      {onMoveStop && (
                                        <>
                                          <button
                                            type="button"
                                            disabled={index === 0}
                                            onClick={() => onMoveStop(currentDay.dayNumber, index, 'up')}
                                            className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                            title="Move up"
                                          >
                                            <ArrowUp className="w-3 h-3" />
                                          </button>
                                          <button
                                            type="button"
                                            disabled={index === currentDay.stops.length - 1}
                                            onClick={() => onMoveStop(currentDay.dayNumber, index, 'down')}
                                            className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                            title="Move down"
                                          >
                                            <ArrowDown className="w-3 h-3" />
                                          </button>
                                        </>
                                      )}

                                      {onRemoveStop && (
                                        <button
                                          type="button"
                                          onClick={() => onRemoveStop(currentDay.dayNumber, stop.id)}
                                          className="p-1 rounded bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 cursor-pointer"
                                          title="Remove stop"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        onPlayAudio(stop.audioGuideScript || `${stop.name}. ${stop.whyRecommended}`)
                                      }
                                      className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                                    >
                                      <Volume2 className="w-3.5 h-3.5" />
                                      <span>Audio Guide</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Navigation and Adapt Action CTA */}
                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('navigate')}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Open Interactive Live Navigation</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateToTab('adapt')}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Test Dynamic Disruption Engine</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs text-center space-y-4 flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Compass className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Ready to Personalize Your Trip
              </h3>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                Adjust your travel style, party type, and live weather/traffic conditions on the left, then click <b>Generate Context-Aware Itinerary</b>.
              </p>
              <button
                type="button"
                onClick={onGenerateItinerary}
                disabled={isGenerating}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Generate Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
