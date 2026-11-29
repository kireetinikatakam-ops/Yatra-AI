import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  Users,
  DollarSign,
  Compass,
  Sliders,
  Check,
  MapPin,
  Car,
  CloudSun,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  Zap,
  Volume2,
  Camera
} from 'lucide-react';
import {
  Destination,
  TripPreferences,
  LiveEnvironmentalContext,
  Itinerary,
  TravelStyle,
  PartyType,
  BudgetTier
} from '../types';

interface PlanViewProps {
  destination: Destination;
  preferences: TripPreferences;
  onUpdatePreferences: (prefs: Partial<TripPreferences>) => void;
  liveContext: LiveEnvironmentalContext;
  onUpdateLiveContext: (updater: (prev: LiveEnvironmentalContext) => LiveEnvironmentalContext) => void;
  onGenerateItinerary: () => Promise<void>;
  isGenerating: boolean;
  activeItinerary: Itinerary | null;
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
  activeItinerary,
  onNavigateToTab,
  onPlayAudio,
}) => {
  const [selectedDayTab, setSelectedDayTab] = useState<number>(1);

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

  return (
    <div className="space-y-8 pb-16">
      {/* Context-Aware Travel Engine Formula Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white border border-slate-700 shadow-md">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Continuous Contextual Intelligence</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading">
          Plan Your Trip with Dynamic Real-World Context
        </h2>
        <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
          Standard travel apps plan for an imaginary perfect day. <b>Yatra AI</b> factors in your unique travel style alongside live weather forecast, road traffic, real-time attraction queue times, and crowd surge alerts.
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
                  Trip Duration: <span className="text-emerald-700 font-extrabold">{preferences.daysCount} Days</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="4"
                  value={preferences.daysCount}
                  onChange={(e) => onUpdatePreferences({ daysCount: parseInt(e.target.value, 10) })}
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
                Budget Level (${preferences.budgetAmount} {preferences.currency} Total)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Backpacker ($)', 'Moderate ($$)', 'Luxury ($$$)'] as BudgetTier[]).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => {
                      const amount = tier.includes('Backpacker') ? 40 : tier.includes('Moderate') ? 95 : 220;
                      onUpdatePreferences({ budgetTier: tier, budgetAmount: amount });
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
                <div className="text-[11px] font-semibold text-slate-600 mb-1">Simulated Weather:</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { condition: 'Sunny', temp: 27, rain: 5 },
                    { condition: 'Rainy / Storm', temp: 22, rain: 85 },
                    { condition: 'Extreme Heat', temp: 39, rain: 0 },
                  ].map((w) => (
                    <button
                      key={w.condition}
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

            {/* Big Action Button */}
            <button
              id="generate-itinerary-btn"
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
                  <span>Gemini AI is Synthesizing Contextual Itinerary...</span>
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

        {/* Right: Generated Itinerary Preview */}
        <div className="lg:col-span-6 space-y-6">
          {activeItinerary ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Personalized Itinerary Generated</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-heading">
                    {activeItinerary.title}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Total Est. Cost</div>
                  <div className="text-lg font-black text-emerald-600">
                    ${activeItinerary.totalEstCost} {activeItinerary.currency}
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                {activeItinerary.summary}
              </p>

              {/* Day Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-1 overflow-x-auto no-scrollbar">
                {activeItinerary.days.map((d) => (
                  <button
                    key={d.dayNumber}
                    onClick={() => setSelectedDayTab(d.dayNumber)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      selectedDayTab === d.dayNumber
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Day {d.dayNumber}
                  </button>
                ))}
              </div>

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

                        return (
                          <div key={stop.id} className="relative group">
                            {/* Number Badge */}
                            <div className="absolute -left-[25px] top-0 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-bold shadow-xs">
                              {index + 1}
                            </div>

                            <div className="bg-slate-50 group-hover:bg-white p-4 rounded-xl border border-slate-200 transition-all shadow-xs">
                              {stopPhoto && (
                                <div className="relative h-28 w-full mb-3 rounded-lg overflow-hidden bg-slate-200">
                                  <img
                                    src={stopPhoto}
                                    alt={stop.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    onError={(e) => {
                                      const el = (e.target as HTMLElement).parentElement;
                                      if (el) el.style.display = 'none';
                                    }}
                                  />
                                  <div className="absolute top-2 left-2 bg-black/65 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                                    <Camera className="w-2.5 h-2.5 text-emerald-400" />
                                    <span>Original Place Photo</span>
                                  </div>
                                </div>
                              )}
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                    {stop.category} • {stop.indoorOutdoor}
                                  </span>
                                  <h4 className="font-bold text-slate-900 text-sm">{stop.name}</h4>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-xs font-bold text-slate-900">{stop.arrivalTime}</div>
                                  <div className="text-[10px] text-slate-500">{stop.durationMinutes} mins</div>
                                </div>
                              </div>

                            {/* Why Recommended Context Reasoning */}
                            <div className="mt-2 text-xs text-slate-600 leading-relaxed">
                              {stop.whyRecommended}
                            </div>

                            {/* Pro Tip Callout */}
                            <div className="mt-2 text-[11px] text-emerald-900 bg-emerald-100/70 p-2 rounded-lg font-medium">
                              💡 <b>Pro Tip:</b> {stop.localProTip}
                            </div>

                            {/* Transit notes if present */}
                            {stop.transitFromPrevious && (
                              <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center gap-2 text-[11px] text-slate-500">
                                <Car className="w-3.5 h-3.5 text-slate-400" />
                                <span>{stop.transitFromPrevious.mode}: {stop.transitFromPrevious.durationMinutes} mins ({stop.transitFromPrevious.distanceKm} km)</span>
                              </div>
                            )}

                            {/* Audio guide trigger */}
                            <div className="mt-2 flex justify-end">
                              <button
                                onClick={() =>
                                  onPlayAudio(stop.audioGuideScript || `${stop.name}. ${stop.whyRecommended}`)
                                }
                                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Audio Guide Script</span>
                              </button>
                            </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Navigation and Adapt Action CTA */}
              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => onNavigateToTab('navigate')}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Open Interactive Live Navigation</span>
                </button>

                <button
                  onClick={() => onNavigateToTab('adapt')}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Test Dynamic Disruption Engine</span>
                </button>
              </div>
            </div>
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
