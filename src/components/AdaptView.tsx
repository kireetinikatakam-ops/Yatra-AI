import React, { useState } from 'react';
import {
  Shuffle,
  Zap,
  CloudRain,
  Car,
  AlertTriangle,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  TrendingUp,
  RotateCcw,
  Check
} from 'lucide-react';
import { Destination, Itinerary, LiveEnvironmentalContext } from '../types';

interface AdaptViewProps {
  destination: Destination;
  itinerary: Itinerary;
  originalItinerary: Itinerary | null;
  liveContext: LiveEnvironmentalContext;
  onAdaptItinerary: (disruption: {
    id: string;
    type: 'weather_rain' | 'traffic_jam' | 'attraction_closed' | 'crowd_surge' | 'running_late';
    title: string;
    description: string;
    suggestedAdjustment: string;
  }) => Promise<void>;
  isAdapting: boolean;
  onApplyAdaptedItinerary: () => void;
  onResetOriginalItinerary: () => void;
  onNavigateToTab: (tab: 'navigate') => void;
}

export const AdaptView: React.FC<AdaptViewProps> = ({
  destination,
  itinerary,
  originalItinerary,
  liveContext,
  onAdaptItinerary,
  isAdapting,
  onApplyAdaptedItinerary,
  onResetOriginalItinerary,
  onNavigateToTab,
}) => {
  const [selectedDisruptionType, setSelectedDisruptionType] = useState<
    'weather_rain' | 'traffic_jam' | 'attraction_closed' | 'crowd_surge' | 'running_late'
  >('weather_rain');

  const disruptions = [
    {
      type: 'weather_rain' as const,
      icon: '🌧️',
      title: 'Sudden Heavy Rainstorm (85% Precipitation)',
      description:
        'Unexpected monsoon downpour at 02:00 PM. Fort ramparts and outdoor courtyards become slippery and uncomfortable.',
      suggestedAdjustment:
        'Swap outdoor walks for covered heritage havelis, royal textile archives, and heated indoor culinary salons.',
    },
    {
      type: 'traffic_jam' as const,
      icon: '🚗',
      title: 'Severe Arterial Traffic Gridlock (+45 mins delay)',
      description:
        'Major road accident or religious procession blocking central avenue connecting monuments.',
      suggestedAdjustment:
        'Reroute route via rapid underground rail / metro lines and re-sequence stops to avoid congested corridors.',
    },
    {
      type: 'attraction_closed' as const,
      icon: '⚠️',
      title: 'Monument Closed for State VIP Reception',
      description:
        'Key destination temporarily shut down for official state delegate banquet and security protocols.',
      suggestedAdjustment:
        'Instantly substitute with a nearby premier cultural gallery or astronomical observatory with zero downtime.',
    },
    {
      type: 'crowd_surge' as const,
      icon: '👥',
      title: '90-Minute Unplanned Queue Surge at Ticket Turnstile',
      description:
        'Tourist tour buses all arrived simultaneously; standard ticket counter wait exceeds 80 minutes.',
      suggestedAdjustment:
        'Issue priority QR digital fast-track bypass vouchers or shift visit to tranquil late afternoon twilight.',
    },
    {
      type: 'running_late' as const,
      icon: '⏳',
      title: 'Tourist Running 60 Minutes Behind Schedule',
      description:
        'Extended lunch with local chef or spent extra hour exploring souvenir jewelry bazaar.',
      suggestedAdjustment:
        'Dynamically re-calculate remaining stops and buffer times without ruining the relaxed travel vibe.',
    },
  ];

  const activeDisruptionConfig =
    disruptions.find((d) => d.type === selectedDisruptionType) || disruptions[0];

  const hasAdaptation = itinerary.isAdapted && itinerary.adaptationLog;

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-amber-900/60 shadow-lg">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Zap className="w-4 h-4" />
          <span>Real-Time Adaptation Engine (Core USP)</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading">
          Dynamic Itinerary Adaptation & Disruption Recovery
        </h2>
        <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
          Standard travel apps break the moment rain pours, traffic backs up, or an attraction closes unexpectedly. <b>Yatra AI continuously monitors real-world conditions</b> and re-optimizes your schedule in real-time so your vacation stays flawless.
        </p>
      </div>

      {/* Disruption Simulator Control Center */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Shuffle className="w-4 h-4 text-amber-600" />
              <span>Simulate Real-World Travel Disruptions</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select an unexpected condition below to test Yatra AI's automatic re-optimization engine.
            </p>
          </div>
          {hasAdaptation && (
            <button
              onClick={onResetOriginalItinerary}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1.5 cursor-pointer underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Original Baseline</span>
            </button>
          )}
        </div>

        {/* Disruption Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {disruptions.map((d) => (
            <button
              key={d.type}
              onClick={() => setSelectedDisruptionType(d.type)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedDisruptionType === d.type
                  ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div>
                <div className="text-2xl">{d.icon}</div>
                <div className="font-bold text-xs text-slate-900 mt-2">{d.title}</div>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {d.description}
                </p>
              </div>
              <div className="mt-3 text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                Select Disruption
              </div>
            </button>
          ))}
        </div>

        {/* Selected Disruption Action Panel */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <span>Selected Event:</span>
              <span className="font-extrabold underline">{activeDisruptionConfig.title}</span>
            </div>
            <p className="text-xs text-amber-800 leading-relaxed">
              {activeDisruptionConfig.suggestedAdjustment}
            </p>
          </div>

          <button
            disabled={isAdapting}
            onClick={() =>
              onAdaptItinerary({
                id: `disruption-${Date.now()}`,
                type: activeDisruptionConfig.type,
                title: activeDisruptionConfig.title,
                description: activeDisruptionConfig.description,
                suggestedAdjustment: activeDisruptionConfig.suggestedAdjustment,
              })
            }
            className={`px-6 py-3 rounded-xl text-xs font-bold text-white shadow-md flex items-center gap-2 shrink-0 transition-all active:scale-95 cursor-pointer ${
              isAdapting
                ? 'bg-amber-700 opacity-80 cursor-wait'
                : 'bg-amber-600 hover:bg-amber-500'
            }`}
          >
            {isAdapting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Yatra AI is Re-routing Itinerary...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Adapt Itinerary in Real-Time</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Adaptation Results: Before vs After Side-by-Side Comparison */}
      {hasAdaptation && itinerary.adaptationLog ? (
        <div className="space-y-6">
          {/* Executive Impact Metrics Bar */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-md">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Itinerary Successfully Adapted & Re-Optimized</span>
            </div>
            <h3 className="text-xl font-bold font-heading">
              {itinerary.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              {itinerary.summary}
            </p>

            {/* Impact stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800">
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Estimated Time Saved</div>
                <div className="text-lg font-black text-emerald-400 mt-0.5">
                  +{itinerary.adaptationLog.timeSavedMinutes} Minutes
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Comfort Score</div>
                <div className="text-lg font-black text-amber-300 mt-0.5">
                  {itinerary.adaptationLog.comfortScoreBoost}% Weather Safe
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Changes Applied</div>
                <div className="text-lg font-black text-white mt-0.5">
                  {itinerary.adaptationLog.changesApplied.length} Strategic Shifts
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 flex flex-col justify-center">
                <button
                  onClick={() => onNavigateToTab('navigate')}
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer text-center"
                >
                  View on Live Map →
                </button>
              </div>
            </div>

            {/* Detailed Changes Log */}
            <div className="mt-4 pt-3 border-t border-slate-800 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                AI Adaptation Rationale & Audit Log:
              </div>
              <ul className="space-y-1">
                {itinerary.adaptationLog.changesApplied.map((ch, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Before vs After Visual Itinerary Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Original Plan */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-bold text-sm text-slate-600 font-heading">
                  Original Itinerary (Baseline)
                </h4>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                  Pre-Disruption
                </span>
              </div>

              <div className="space-y-3 opacity-75">
                {(originalItinerary?.days[0]?.stops || []).map((stop, idx) => (
                  <div key={stop.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{idx + 1}. {stop.name}</span>
                      <span className="text-slate-500 font-medium">{stop.arrivalTime}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {stop.category} • {stop.indoorOutdoor} • ~{stop.queueEstimateMinutes}m queue
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Yatra AI Adapted Plan */}
            <div className="bg-white rounded-2xl border-2 border-emerald-500/80 p-6 shadow-md space-y-4 relative">
              <div className="absolute -top-3 right-6 bg-emerald-600 text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-full shadow-sm">
                Active Adapted Plan
              </div>

              <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                <h4 className="font-bold text-sm text-emerald-900 font-heading flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Yatra AI Adaptive Solution</span>
                </h4>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Re-Optimized
                </span>
              </div>

              <div className="space-y-3">
                {(itinerary.days[0]?.stops || []).map((stop, idx) => {
                  const isAdapted = stop.isAdaptedReplacement;
                  return (
                    <div
                      key={stop.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isAdapted
                          ? 'bg-amber-50/90 border-amber-300 ring-1 ring-amber-300 shadow-xs'
                          : 'bg-emerald-50/40 border-emerald-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900">{idx + 1}. {stop.name}</span>
                          {isAdapted && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500 text-white font-bold uppercase">
                              Swapped
                            </span>
                          )}
                        </div>
                        <span className="text-slate-700 font-bold">{stop.arrivalTime}</span>
                      </div>

                      {isAdapted && stop.replacementReason && (
                        <div className="text-[11px] text-amber-900 font-semibold mt-1">
                          ↳ {stop.replacementReason}
                        </div>
                      )}

                      <div className="text-[11px] text-slate-600 mt-1">
                        {stop.whyRecommended}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Shuffle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 font-heading">
            Try the Disruption Simulator Above
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Select an event like sudden rain or traffic gridlock, then click <b>Adapt Itinerary in Real-Time</b> to watch Yatra AI automatically recalibrate stops, indoor alternatives, and transit routes.
          </p>
        </div>
      )}
    </div>
  );
};
