import React from 'react';
import {
  Compass,
  Sparkles,
  CloudSun,
  Users,
  Car,
  Bot,
  Map,
  Calendar,
  AlertCircle,
  BookOpen,
  Shuffle,
  ChevronDown,
  Languages,
  Leaf,
  Navigation,
  Loader2,
  Radio
} from 'lucide-react';
import { Destination, LiveEnvironmentalContext } from '../types';

export type NavTabType = 'discover' | 'plan' | 'know' | 'navigate' | 'adapt' | 'language' | 'responsible';

interface NavbarProps {
  activeTab: NavTabType;
  onTabChange?: (tab: NavTabType) => void;
  onSelectTab?: (tab: NavTabType) => void;
  destinations: Destination[];
  selectedDestination: Destination;
  onSelectDestination: (dest: Destination) => void;
  liveContext?: LiveEnvironmentalContext;
  onOpenChat: () => void;
  isAdapted?: boolean;
  onRequestDeviceLocation?: () => void;
  onDetectDeviceLocation?: () => void;
  isLocatingDevice?: boolean;
  locationStatus?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onSelectTab,
  destinations,
  selectedDestination,
  onSelectDestination,
  liveContext,
  onOpenChat,
  isAdapted = false,
  onRequestDeviceLocation,
  onDetectDeviceLocation,
  isLocatingDevice = false,
  locationStatus,
}) => {
  const handleTab = (tab: NavTabType) => {
    if (onTabChange) onTabChange(tab);
    else if (onSelectTab) onSelectTab(tab);
  };
  const handleDeviceLocation = onDetectDeviceLocation || onRequestDeviceLocation;
  const currentTemp = liveContext?.weather?.temp ?? selectedDestination?.liveConditions?.weather?.temp ?? 26;
  const currentTraffic = liveContext?.traffic?.level ?? selectedDestination?.liveConditions?.trafficIndex ?? 'Moderate';
  const crowdPct = selectedDestination?.liveConditions?.crowdPercentage || 50;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          {/* Brand & City Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => handleTab('discover')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm shadow-emerald-500/20">
                <Compass className="w-6 h-6 animate-[spin_12s_linear_infinite]" />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-bold tracking-tight text-slate-900 font-heading">
                    Yatra<span className="text-emerald-600">AI</span>
                  </span>
                  <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Smart Guide
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden lg:block">
                  Context-Aware Dynamic Tourism
                </p>
              </div>
            </div>

            {/* Destination Selector Pill */}
            <div className="relative">
              <select
                id="destination-selector"
                value={selectedDestination.id}
                onChange={(e) => {
                  const found = destinations.find((d) => d.id === e.target.value);
                  if (found) onSelectDestination(found);
                }}
                className={`appearance-none text-xs font-semibold py-1.5 pl-3 pr-8 rounded-lg border focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-colors max-w-[160px] sm:max-w-[210px] truncate ${
                  selectedDestination.isDeviceLocation
                    ? 'bg-blue-50/90 text-blue-900 border-blue-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.isDeviceLocation ? `📍 (GPS) ${d.name}, ${d.country}` : `📍 ${d.name}, ${d.country}`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Device Geolocation Button */}
            {handleDeviceLocation && (
              <button
                type="button"
                id="btn-use-device-location"
                onClick={handleDeviceLocation}
                disabled={isLocatingDevice}
                title="Detect & switch to your current device location"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  selectedDestination.isDeviceLocation
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {isLocatingDevice ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                    <span className="hidden xl:inline text-[11px]">Locating...</span>
                  </>
                ) : (
                  <>
                    <Radio className={`w-3.5 h-3.5 ${selectedDestination.isDeviceLocation ? 'text-white animate-pulse' : 'text-blue-600'}`} />
                    <span className="hidden xl:inline text-[11px]">
                      {selectedDestination.isDeviceLocation ? 'Device GPS' : 'My Location'}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
          {/* Navigation Tabs */}
          <nav className="hidden xl:flex items-center space-x-1">
            <button
              id="nav-tab-discover"
              onClick={() => handleTab('discover')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'discover'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Discover</span>
            </button>

            <button
              id="nav-tab-plan"
              onClick={() => handleTab('plan')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'plan'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Plan</span>
            </button>

            <button
              id="nav-tab-know"
              onClick={() => handleTab('know')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'know'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Know Before You Go</span>
            </button>

            <button
              id="nav-tab-navigate"
              onClick={() => handleTab('navigate')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'navigate'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Navigate</span>
            </button>

            <button
              id="nav-tab-adapt"
              onClick={() => handleTab('adapt')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 relative ${
                activeTab === 'adapt'
                  ? 'bg-amber-500 text-white shadow-xs font-bold'
                  : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Adapt</span>
              {isAdapted && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              )}
            </button>

            {/* New: Local Language Assistant Tab */}
            <button
              id="nav-tab-language"
              onClick={() => handleTab('language')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'language'
                  ? 'bg-emerald-600 text-white shadow-xs font-bold'
                  : 'text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Language Assistant</span>
            </button>

            {/* New: Responsible Tourism Tab */}
            <button
              id="nav-tab-responsible"
              onClick={() => handleTab('responsible')}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'responsible'
                  ? 'bg-teal-700 text-white shadow-xs font-bold'
                  : 'text-teal-800 bg-teal-50/70 hover:bg-teal-100 border border-teal-200'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              <span>Responsible Tourism</span>
            </button>
          </nav>

          {/* Quick Context & Assistant Trigger */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Context Quick Pill */}
            <div
              className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer hover:bg-slate-100 transition-colors"
              onClick={() => handleTab('adapt')}
              title="Click to view & simulate live environmental conditions"
            >
              <div className="flex items-center gap-1 text-slate-700">
                <CloudSun className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-semibold">{currentTemp}°C</span>
              </div>
              <div className="h-3 w-px bg-slate-300"></div>
              <div className="flex items-center gap-1 text-slate-700">
                <Car className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-medium">{currentTraffic}</span>
              </div>
              <div className="h-3 w-px bg-slate-300"></div>
              <div className="flex items-center gap-1 text-slate-700">
                <Users className="w-3.5 h-3.5 text-purple-500" />
                <span className="font-semibold">{crowdPct}%</span>
              </div>
            </div>

            {/* AI Travel Guide Companion Button */}
            <button
              id="open-assistant-btn"
              onClick={onOpenChat}
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Ask Yatra AI</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </button>
          </div>
        </div>

        {/* Mobile / Compact Navigation bar */}
        <div className="flex xl:hidden overflow-x-auto py-2 border-t border-slate-100 space-x-1.5 no-scrollbar">
          <button
            onClick={() => handleTab('discover')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'discover' ? 'bg-emerald-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>Discover</span>
          </button>
          <button
            onClick={() => handleTab('plan')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'plan' ? 'bg-emerald-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Calendar className="w-3 h-3" />
            <span>Plan</span>
          </button>
          <button
            onClick={() => handleTab('know')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'know' ? 'bg-emerald-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>Know</span>
          </button>
          <button
            onClick={() => handleTab('navigate')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'navigate' ? 'bg-emerald-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Map className="w-3 h-3" />
            <span>Navigate</span>
          </button>
          <button
            onClick={() => handleTab('adapt')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'adapt' ? 'bg-amber-600 text-white font-semibold' : 'bg-amber-100 text-amber-900'
            }`}
          >
            <Shuffle className="w-3 h-3" />
            <span>Adapt</span>
          </button>
          <button
            onClick={() => handleTab('language')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'language' ? 'bg-emerald-600 text-white font-semibold' : 'bg-emerald-100 text-emerald-900'
            }`}
          >
            <Languages className="w-3 h-3" />
            <span>Language</span>
          </button>
          <button
            onClick={() => handleTab('responsible')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'responsible' ? 'bg-teal-700 text-white font-semibold' : 'bg-teal-100 text-teal-900'
            }`}
          >
            <Leaf className="w-3 h-3" />
            <span>Responsible</span>
          </button>
        </div>
      </div>
    </header>
  );
};

