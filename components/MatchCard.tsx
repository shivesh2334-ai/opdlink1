'use client';

import type { MatchResult } from '@/lib/types';
import { CENTRE_TYPE_LABELS, RENTAL_LABELS, getScoreTier, formatINR } from '@/lib/constants';
import {
  MapPin, CheckCircle2, AlertCircle, Clock, IndianRupee,
  Sparkles, ChevronDown, ChevronUp, CalendarPlus
} from 'lucide-react';
import { useState } from 'react';
import BookingModal from './BookingModal';

interface Props {
  result: MatchResult;
  mode: 'doctor-to-centre' | 'centre-to-doctor';
  rank: number;
}

function ScoreRing({ score }: { score: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const tier = getScoreTier(score);
  return (
    <div className="relative flex items-center justify-center" style={{ width: 96, height: 96 }}>
      <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
        <circle cx="48" cy="48" r={radius} fill="none" stroke="#e8e2d9" strokeWidth="8" />
        <circle cx="48" cy="48" r={radius} fill="none" stroke={tier.color} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circumference}
          className="score-ring-fill"
          style={{ '--target-offset': `${offset}` } as React.CSSProperties}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold" style={{ color: tier.color }}>{score}</span>
        <span className="text-xs text-gray-400 font-medium">/100</span>
      </div>
    </div>
  );
}

function ScoreBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className="font-bold text-gray-700">{Math.round(value)}/{max}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function MatchCard({ result, mode, rank }: Props) {
  const { centre, doctor, score, breakdown, matchedDays, rentDifference, aiSummary, matchReasons, concerns } = result;
  const [expanded, setExpanded] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const tier = getScoreTier(score);

  const centreRate = doctor.rentalPreference === 'HOURLY' ? centre.hourlyRate
    : doctor.rentalPreference === 'DAILY' ? centre.dailyRate
    : centre.monthlyRate;

  const handleBookingSuccess = (id: string) => {
    setShowBooking(false);
    setBooked(true);
    setBookingId(id);
  };

  return (
    <>
      <div className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden ${
        rank === 1 ? 'border-amber-300 ring-1 ring-amber-200' : 'border-gray-100'
      }`}>
        <div className="h-1.5" style={{ background: `linear-gradient(to right, ${tier.color}, ${tier.color}88)` }} />

        <div className="p-5">
          {/* Rank */}
          {rank <= 3 && (
            <div className="flex justify-end mb-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                rank === 1 ? 'bg-amber-50 border-amber-300 text-amber-700'
                : 'bg-gray-100 border-gray-200 text-gray-600'
              }`}>
                {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'} #{rank} Match
              </span>
            </div>
          )}

          <div className="flex gap-4">
            {/* Score ring */}
            <div className="shrink-0">
              <ScoreRing score={score} />
              <p className="text-center text-xs font-semibold mt-1" style={{ color: tier.color }}>
                {tier.label}
              </p>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              {mode === 'doctor-to-centre' ? (
                <>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                      {CENTRE_TYPE_LABELS[centre.type]}
                    </span>
                    {centre.verified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        <CheckCircle2 size={10} /> Verified
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-ink mb-1">{centre.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                    <MapPin size={12} /> {centre.locality}, {centre.city}
                    {centre.availableRooms > 0 && (
                      <span className="ml-2 text-xs text-forest-700 font-semibold bg-forest-50 rounded px-1.5 py-0.5">
                        {centre.availableRooms} room{centre.availableRooms > 1 ? 's' : ''} free
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                      {doctor.speciality.replace(/_/g, ' ')}
                    </span>
                    {doctor.verified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        <CheckCircle2 size={10} /> Verified
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-ink mb-1">
                    {doctor.salutation} {doctor.name}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                    <MapPin size={12} /> {doctor.city} · {doctor.experienceYears}y exp
                  </div>
                </>
              )}

              {/* Quick stats */}
              <div className="flex flex-wrap gap-2 text-xs">
                {matchedDays.length > 0 && (
                  <div className="flex items-center gap-1 text-forest-700 bg-forest-50 rounded px-2 py-1">
                    <CheckCircle2 size={10} /> {matchedDays.join(', ')}
                  </div>
                )}
                {result.timingOverlapHours > 0 && (
                  <div className="flex items-center gap-1 text-blue-700 bg-blue-50 rounded px-2 py-1">
                    <Clock size={10} /> {result.timingOverlapHours.toFixed(1)}h overlap
                  </div>
                )}
                {centreRate != null && (
                  <div className={`flex items-center gap-1 rounded px-2 py-1 ${
                    Math.abs(rentDifference) < (centreRate * 0.15) ? 'text-green-700 bg-green-50' : 'text-amber-700 bg-amber-50'
                  }`}>
                    <IndianRupee size={10} />
                    {formatINR(centreRate)} {RENTAL_LABELS[doctor.rentalPreference]}
                    {rentDifference !== 0 && (
                      <span className={rentDifference > 0 ? 'text-red-500' : 'text-green-600'}>
                        {' '}({rentDifference > 0 ? '+' : ''}₹{Math.abs(rentDifference).toLocaleString('en-IN')})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* AI Summary */}
          {aiSummary && (
            <div className="mt-3 p-3 rounded-xl bg-forest-50 border border-forest-100 flex gap-2">
              <Sparkles size={14} className="text-forest-600 mt-0.5 shrink-0" />
              <p className="text-sm text-forest-800 leading-relaxed">{aiSummary}</p>
            </div>
          )}

          {/* Match reasons preview */}
          {!expanded && matchReasons.length > 0 && (
            <div className="mt-3 space-y-1">
              {matchReasons.slice(0, 2).map((r, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs text-green-800">
                  <CheckCircle2 size={11} className="text-green-600 mt-0.5 shrink-0" />
                  <span>{r}</span>
                </div>
              ))}
              {concerns.slice(0, 1).map((c, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs text-amber-800">
                  <AlertCircle size={11} className="text-amber-500 mt-0.5 shrink-0" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          )}

          {/* Booking success banner */}
          {booked && bookingId && (
            <div className="mt-3 flex items-center gap-2 bg-forest-50 border border-forest-300 rounded-xl px-3 py-2.5">
              <CheckCircle2 size={16} className="text-forest-600 shrink-0" />
              <span className="text-sm text-forest-800 font-semibold flex-1">
                Booking submitted! Reference #{bookingId.slice(-6)}
              </span>
              <a href="/bookings" className="text-xs text-forest-700 font-bold hover:underline">View →</a>
            </div>
          )}

          {/* Action row */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors font-medium"
            >
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {expanded ? 'Hide' : 'Show'} breakdown
            </button>

            {!booked ? (
              <button
                onClick={() => setShowBooking(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-saffron-500 text-white text-sm font-bold hover:bg-saffron-400 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <CalendarPlus size={15} /> Book This Space
              </button>
            ) : (
              <a
                href="/bookings"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-600 text-white text-sm font-bold hover:bg-forest-500 transition-colors"
              >
                <CheckCircle2 size={15} /> View Booking
              </a>
            )}
          </div>

          {/* Score breakdown */}
          {expanded && (
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2.5">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Score Breakdown</p>
              <ScoreBar label="Location Proximity"   value={breakdown.location}  max={25} color="#1a6b42" />
              <ScoreBar label="Days & Timing Fit"    value={breakdown.timing}    max={25} color="#339966" />
              <ScoreBar label="Rent Compatibility"   value={breakdown.financial} max={25} color="#f0b429" />
              <ScoreBar label="Specialty Match"      value={breakdown.specialty} max={15} color="#3b82f6" />
              <ScoreBar label="Rental Type"          value={breakdown.rental}    max={5}  color="#8b5cf6" />
              <ScoreBar label="Service Alignment"    value={breakdown.service}   max={5}  color="#06b6d4" />

              {/* All reasons */}
              {matchReasons.length > 0 && (
                <div className="pt-2 space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Strengths</p>
                  {matchReasons.map((r, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-green-800">
                      <CheckCircle2 size={11} className="text-green-600 mt-0.5 shrink-0" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              )}
              {concerns.length > 0 && (
                <div className="pt-1 space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Concerns</p>
                  {concerns.map((c, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-amber-800">
                      <AlertCircle size={11} className="text-amber-500 mt-0.5 shrink-0" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              )}
              {breakdown.specialty < 15 && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 rounded-lg px-2.5 py-1.5">
                  <AlertCircle size={12} />
                  Specialty not listed — contact centre to confirm room availability before booking
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Booking modal */}
      {showBooking && (
        <BookingModal
          result={result}
          onClose={() => setShowBooking(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </>
  );
}
