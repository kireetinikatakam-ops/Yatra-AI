import React from 'react';
import {
  CloudSun,
  CloudRain,
  Flame,
  Car,
  Users,
  Clock,
  AlertTriangle,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { Destination, LiveEnvironmentalContext } from '../types';

interface LiveContextBarProps {
  destination: Destination;
  liveContext: LiveEnvironmentalContext;
  onUpdateContext?: (updater: (prev: LiveEnvironmentalContext) => LiveEnvironmentalContext) => void;
  onTriggerDisruption?: (type: 'weather_rain' | 'traffic_jam' | 'attraction_closed' | 'crowd_surge') => void;
  onClearDisruption?: () => void;
}

export const LiveContextBar: React.FC<LiveContextBarProps> = ({
  destination,
  liveContext,
  onUpdateContext,
  onTriggerDisruption,
  onClearDisruption,
}) => {
  const activeDisruption = liveContext?.simulatedDisruption;
  const weatherCond = liveContext?.weather?.condition || 'Sunny';
  const crowdPercentage = destination.liveConditions?.crowdPercentage || 45;
  const crowdMultiplier = liveContext?.crowdMultiplier || 1.0;
  const queueAlert = destination.liveConditions?.queueAlert || 'Live conditions normal.';

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
          {/* Real-time Context Feed */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1.5 font-bold text-emerald-400">
              <Zap className="w-3.5 h-3.5 animate-pulse" />
              <span>LIVE CONTEXT FEED</span>
            </div>

            {/* Weather badge */}
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
              {weatherCond.includes('Rain') ? (
                <CloudRain className="w-3.5 h-3.5 text-blue-400" />
              ) : weatherCond.includes('Heat') ? (
                <Flame className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <CloudSun className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span className="text-slate-200 font-medium">
                {weatherCond}, {liveContext?.weather?.temp ?? 24}°C
              </span>
              <span className="text-slate-400 text-[11px]">({liveContext?.weather?.rainProb ?? 10}% rain)</span>
            </div>

            {/* Traffic badge */}
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
              <Car className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-300">Traffic:</span>
              <span
                className={`font-semibold ${
                  liveContext?.traffic?.level === 'Heavy Gridlock'
                    ? 'text-red-400'
                    : liveContext?.traffic?.level === 'Moderate'
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {liveContext?.traffic?.level || 'Moderate'}
              </span>
            </div>

            {/* Crowd Level badge */}
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
              <Users className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-slate-300">Crowd Index:</span>
              <span className="font-semibold text-purple-300">
                {Math.round(crowdPercentage * crowdMultiplier)}%
              </span>
            </div>

            {/* Queue Watch alert */}
            <div className="hidden xl:flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate max-w-[280px]">{queueAlert}</span>
            </div>
          </div>

          {/* Disruption Alert or Quick Simulator trigger */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            {activeDisruption ? (
              <div className="flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2.5 py-1 rounded-md text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-medium truncate max-w-[240px]">
                  Alert: {activeDisruption.title}
                </span>
                {onClearDisruption && (
                  <button
                    type="button"
                    onClick={onClearDisruption}
                    className="ml-1 text-slate-400 hover:text-white underline cursor-pointer text-[10px]"
                  >
                    Reset
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="hidden sm:inline">Simulate Condition:</span>
                {onTriggerDisruption && (
                  <>
                    <button
                      type="button"
                      onClick={() => onTriggerDisruption('weather_rain')}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 transition-colors cursor-pointer"
                      title="Simulate sudden thunderstorm"
                    >
                      🌧️ Rain
                    </button>
                    <button
                      type="button"
                      onClick={() => onTriggerDisruption('traffic_jam')}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-colors cursor-pointer"
                      title="Simulate traffic gridlock"
                    >
                      🚗 Traffic
                    </button>
                    <button
                      type="button"
                      onClick={() => onTriggerDisruption('crowd_surge')}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 transition-colors cursor-pointer"
                      title="Simulate 90-min crowd surge"
                    >
                      👥 Crowd
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
