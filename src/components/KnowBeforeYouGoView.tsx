import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Ticket,
  Clock,
  Shirt,
  PhoneCall,
  CheckSquare,
  Square,
  HelpCircle,
  Volume2,
  Languages,
  Leaf,
  ChevronRight
} from 'lucide-react';
import { Destination, KnowBeforeYouGoData } from '../types';
import { KNOW_BEFORE_YOU_GO_DEFAULT } from '../data/destinations';

interface KnowBeforeYouGoViewProps {
  destination: Destination;
  onPlayAudio: (text: string) => void;
  onNavigateToTab?: (tab: 'language' | 'responsible' | any) => void;
}

export const KnowBeforeYouGoView: React.FC<KnowBeforeYouGoViewProps> = ({
  destination,
  onPlayAudio,
  onNavigateToTab,
}) => {
  const data: KnowBeforeYouGoData =
    KNOW_BEFORE_YOU_GO_DEFAULT[destination.id] || KNOW_BEFORE_YOU_GO_DEFAULT['jaipur'];

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleCheck = (item: string) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-md">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
          <BookOpen className="w-4 h-4" />
          <span>Pre-Visit Intelligence & Culture Guide</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading">
          Know Before You Go: {destination.name}
        </h2>
        <p className="text-sm text-slate-300 max-w-2xl mt-2 leading-relaxed">
          Master cultural customs, bypass lengthy ticket queues, dress respectfully for historic sanctuaries, and avoid common tourist pitfalls with verified local intelligence.
        </p>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={() =>
              onPlayAudio(
                `Cultural intelligence briefing for ${destination.name}. Etiquette: ${data.culturalEtiquette.slice(0, 2).join(' ')}. Dress Code: ${data.dressCodeRules.slice(0, 2).join(' ')}`
              )
            }
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen to Cultural Briefing</span>
          </button>
        </div>
      </div>

      {/* Hourly Crowd Forecast Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Hourly Crowd & Queue Density Forecast</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live predicted foot traffic index throughout the day for major heritage attractions.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500"></span>
              <span className="text-slate-600">Low (0-40%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500"></span>
              <span className="text-slate-600">Moderate (40-70%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500"></span>
              <span className="text-slate-600">Peak Surge (70-100%)</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-4 border-t border-slate-100">
          {data.hourlyCrowdForecast.map((slot) => {
            const isPeak = slot.crowdLevel >= 75;
            const isModerate = slot.crowdLevel >= 45 && slot.crowdLevel < 75;
            const barColor = isPeak ? 'bg-red-500' : isModerate ? 'bg-amber-500' : 'bg-emerald-500';

            return (
              <div key={slot.hour} className="flex flex-col items-center gap-2">
                <div className="text-[10px] sm:text-xs font-semibold text-slate-500">{slot.hour}</div>
                <div className="w-full bg-slate-100 h-28 sm:h-36 rounded-lg flex flex-col justify-end p-1 relative group cursor-pointer">
                  <div
                    style={{ height: `${slot.crowdLevel}%` }}
                    className={`w-full rounded-md transition-all ${barColor} group-hover:opacity-90`}
                  />
                  {/* Tooltip on hover */}
                  <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                    {slot.crowdLevel}% crowd • ~{slot.queueWait}m queue
                  </div>
                </div>
                <div className="text-[10px] font-bold text-slate-700">~{slot.queueWait}m wait</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid of Intel Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cultural Etiquette */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Cultural Etiquette & Customs</span>
          </h3>
          <ul className="space-y-3">
            {data.culturalEtiquette.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center shrink-0 text-xs">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Dress Code & Sacred Rules */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <Shirt className="w-4 h-4 text-teal-600" />
            <span>Dress Code & Footwear Guidelines</span>
          </h3>
          <ul className="space-y-3">
            {data.dressCodeRules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-700 font-bold flex items-center justify-center shrink-0 text-xs">
                  ✓
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Ticket Hacks & Queue Bypasses */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2 text-emerald-800">
            <Ticket className="w-4 h-4 text-emerald-600" />
            <span>Ticket Pre-Booking & Queue Skips</span>
          </h3>
          <ul className="space-y-3">
            {data.ticketHacks.map((hack, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
                <Ticket className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{hack}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Scams & Tourist Safety */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-amber-800 font-heading flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Local Scams & Street Smart Safety</span>
          </h3>
          <ul className="space-y-3">
            {data.localScamsAndSafety.map((scam, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed bg-amber-50/60 p-3 rounded-xl border border-amber-200/70">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{scam}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Packing Checklist & Emergency Contacts Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Packing list with interactive check state */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-600" />
              <span>Smart Packing Checklist</span>
            </span>
            <span className="text-xs text-slate-500 font-normal">
              {Object.values(checkedItems).filter(Boolean).length} / {data.packingEssentials.length} packed
            </span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {data.packingEssentials.map((item) => {
              const isDone = !!checkedItems[item];
              return (
                <div
                  key={item}
                  onClick={() => toggleCheck(item)}
                  className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    isDone
                      ? 'bg-emerald-50/70 border-emerald-300 text-slate-500 line-through'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  {isDone ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="text-xs font-medium">{item}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency Helplines */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-red-600" />
              <span>Verified Emergency Contacts</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Store these local helplines on your phone before departing.
            </p>

            <div className="mt-4 space-y-2.5">
              {data.emergencyNumbers.map((em, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">{em.label}</span>
                  <span className="text-xs font-mono font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                    {em.number}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            All helplines operate 24/7 with English and local language support.
          </div>
        </div>
      </div>

      {/* Cross-Link Integration Cards */}
      {onNavigateToTab && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div
            onClick={() => onNavigateToTab('language')}
            className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-200/80 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer group flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <Languages className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                  Local Language Assistant
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Translate & pronounce phrases in {destination.localLanguage?.name || 'the local tongue'}.
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
          </div>

          <div
            onClick={() => onNavigateToTab('responsible')}
            className="p-5 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50/50 border border-teal-200/80 shadow-xs hover:border-teal-300 hover:shadow-sm transition-all cursor-pointer group flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                  Responsible Tourism Guidelines
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Support local artisans, reduce footprints, and respect community heritage.
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-teal-700 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      )}
    </div>
  );
};
