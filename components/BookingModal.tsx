'use client';

import { useState } from 'react';
import type { MatchResult, BookingRequest, DayOfWeek, RentalPeriod } from '@/lib/types';
import { RENTAL_LABELS, DAYS_OF_WEEK, DAY_LABELS, formatINR } from '@/lib/constants';
import { createBooking } from '@/lib/storage';
import {
  X, Calendar, Clock, IndianRupee, CheckCircle2, FileText,
  AlertCircle, ChevronRight, Building2, User2, Sparkles
} from 'lucide-react';

interface Props {
  result: MatchResult;
  onClose: () => void;
  onSuccess: (bookingId: string) => void;
}

const STEPS = ['Review Match', 'Schedule Details', 'Financial Terms', 'Confirm & Book'];

export default function BookingModal({ result, onClose, onSuccess }: Props) {
  const { centre, doctor, score, matchReasons, concerns } = result;
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Suggest defaults from match
  const suggestedDays = result.matchedDays.length > 0 ? result.matchedDays : (doctor.requiredDays ?? []);
  const suggestedStart = doctor.availability?.[0]?.startTime ?? doctor.requiredTimings?.start ?? '09:00';
  const suggestedEnd   = doctor.availability?.[0]?.endTime   ?? doctor.requiredTimings?.end   ?? '13:00';
  const suggestedRate  = doctor.rentalPreference === 'HOURLY' ? (centre.hourlyRate ?? doctor.expectedHourlyRate ?? 0)
    : doctor.rentalPreference === 'DAILY' ? (centre.dailyRate ?? doctor.expectedDailyRate ?? 0)
    : (centre.monthlyRate ?? doctor.expectedMonthlyRate ?? 0);

  const [form, setForm] = useState({
    startDate: (() => {
      const d = new Date(); d.setDate(d.getDate() + 7);
      return d.toISOString().split('T')[0];
    })(),
    endDate: '',
    rentalPeriod: doctor.rentalPreference,
    days: suggestedDays as DayOfWeek[],
    sessionStart: suggestedStart,
    sessionEnd: suggestedEnd,
    sessionsPerDay: 1,
    agreedRate: suggestedRate,
    securityDeposit: suggestedRate * 2,
    paymentTerms: doctor.rentalPreference === 'MONTHLY' ? 'Monthly advance by 1st of each month' : 'Payable per session',
    specialRequests: '',
    noticePeriodDays: 7,
  });

  const update = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  const toggleDay = (d: DayOfWeek) =>
    update('days', form.days.includes(d) ? form.days.filter(x => x !== d) : [...form.days, d]);

  const sessionHours = (() => {
    const s = form.sessionStart.split(':').map(Number);
    const e = form.sessionEnd.split(':').map(Number);
    return Math.max(0, (e[0] * 60 + e[1] - (s[0] * 60 + s[1])) / 60);
  })();

  const estimatedMonthly = (() => {
    if (form.rentalPeriod === 'MONTHLY') return form.agreedRate;
    if (form.rentalPeriod === 'DAILY') return form.agreedRate * form.days.length * 4;
    return form.agreedRate * sessionHours * form.days.length * 4;
  })();

  const handleSubmit = () => {
    setSubmitting(true);
    const req: BookingRequest = {
      centreId: centre.id,
      doctorId: doctor.id,
      startDate: form.startDate,
      endDate: form.endDate || undefined,
      rentalPeriod: form.rentalPeriod,
      days: form.days,
      sessionStart: form.sessionStart,
      sessionEnd: form.sessionEnd,
      sessionsPerDay: form.sessionsPerDay,
      agreedRate: form.agreedRate,
      securityDeposit: form.securityDeposit,
      paymentTerms: form.paymentTerms,
      specialRequests: form.specialRequests || undefined,
      noticePeriodDays: form.noticePeriodDays,
    };
    const booking = createBooking(req);
    setTimeout(() => { setSubmitting(false); onSuccess(booking.id); }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-fade-up">

        {/* Header */}
        <div className="bg-ink px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Book OPD Space</h2>
            <p className="text-white/60 text-sm">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors p-1">
            <X size={22} />
          </button>
        </div>

        {/* Step indicators */}
        <div className="flex border-b border-gray-100 bg-gray-50 shrink-0">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex-1 text-center py-2.5 text-xs font-semibold border-b-2 transition-all ${
                i === step ? 'border-forest-600 text-forest-700 bg-white'
                : i < step ? 'border-forest-300 text-forest-600'
                : 'border-transparent text-gray-400'
              }`}
            >
              {i < step ? '✓ ' : ''}{s}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6">

          {/* Step 0: Review Match */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Centre */}
                <div className="bg-forest-50 border border-forest-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 size={16} className="text-forest-700" />
                    <span className="text-xs font-bold text-forest-700 uppercase tracking-wide">Centre</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-ink mb-1">{centre.name}</h3>
                  <p className="text-xs text-gray-600">{centre.address}, {centre.city}</p>
                  <p className="text-xs text-gray-500 mt-1">{centre.contactName} · {centre.contactPhone}</p>
                </div>

                {/* Doctor */}
                <div className="bg-saffron-50 border border-saffron-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <User2 size={16} className="text-saffron-700" />
                    <span className="text-xs font-bold text-saffron-700 uppercase tracking-wide">Doctor</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-ink mb-1">{doctor.salutation} {doctor.name}</h3>
                  <p className="text-xs text-gray-600">{doctor.speciality.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-500 mt-1">Reg: {doctor.registrationNo}</p>
                </div>
              </div>

              {/* Match score summary */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-gray-700">Match Score</span>
                  <span className={`text-2xl font-bold ${score >= 80 ? 'text-forest-700' : score >= 60 ? 'text-amber-600' : 'text-orange-600'}`}>
                    {score}<span className="text-sm text-gray-400">/100</span>
                  </span>
                </div>
                <div className="space-y-1.5">
                  {matchReasons.slice(0, 4).map((r, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-green-800">
                      <CheckCircle2 size={12} className="text-green-600 mt-0.5 shrink-0" />
                      <span>{r}</span>
                    </div>
                  ))}
                  {concerns.slice(0, 2).map((c, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-amber-800">
                      <AlertCircle size={12} className="text-amber-500 mt-0.5 shrink-0" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              {concerns.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-xs text-amber-800 font-medium">
                    ⚠️ Review the concerns above before proceeding. Confirm any caveats directly with the centre.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 1: Schedule */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">
                  Rental Period <span className="text-red-400">*</span>
                </label>
                <div className="flex gap-3">
                  {(['HOURLY','DAILY','MONTHLY'] as RentalPeriod[]).map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => update('rentalPeriod', r)}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                        form.rentalPeriod === r
                          ? 'border-forest-600 bg-forest-50 text-forest-800'
                          : 'border-gray-200 text-gray-500 hover:border-forest-300'
                      }`}
                    >
                      {RENTAL_LABELS[r]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">
                  OPD Days Required <span className="text-red-400">*</span>
                </label>
                <div className="flex gap-2 flex-wrap">
                  {DAYS_OF_WEEK.map(d => {
                    const available = (centre.availableDays as string[]).includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={!available}
                        onClick={() => available && toggleDay(d)}
                        className={`w-11 h-11 rounded-full border-2 text-xs font-bold transition-all ${
                          form.days.includes(d)
                            ? 'bg-forest-700 border-forest-700 text-white'
                            : available
                            ? 'border-gray-300 text-gray-500 hover:border-forest-400 hover:text-forest-700'
                            : 'border-gray-100 text-gray-300 cursor-not-allowed'
                        }`}
                        title={!available ? 'Centre closed on this day' : DAY_LABELS[d]}
                      >
                        {DAY_LABELS[d]}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-1.5">
                  Grey = centre closed that day · {form.days.length} day(s) selected
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Session Start</label>
                  <input
                    type="time"
                    value={form.sessionStart}
                    onChange={e => update('sessionStart', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Session End</label>
                  <input
                    type="time"
                    value={form.sessionEnd}
                    onChange={e => update('sessionEnd', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => update('startDate', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">End Date (optional)</label>
                  <input
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={e => update('endDate', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-3">
                <Clock size={16} className="text-blue-600 shrink-0" />
                <div className="text-xs text-blue-800">
                  <span className="font-bold">{sessionHours.toFixed(1)}h</span> per session ·{' '}
                  <span className="font-bold">{form.days.length}</span> days/week
                  {form.endDate && (
                    <> · Ends {new Date(form.endDate).toLocaleDateString('en-IN')}</>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Financial */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">
                  Agreed Rate (₹ {RENTAL_LABELS[form.rentalPeriod]}) <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                  <input
                    type="number"
                    value={form.agreedRate}
                    onChange={e => update('agreedRate', Number(e.target.value))}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  />
                </div>
                <div className="flex gap-3 mt-2 text-xs text-gray-500">
                  {centre.hourlyRate  && <span>Centre hourly: {formatINR(centre.hourlyRate)}</span>}
                  {centre.dailyRate   && <span>Centre daily: {formatINR(centre.dailyRate)}</span>}
                  {centre.monthlyRate && <span>Centre monthly: {formatINR(centre.monthlyRate)}</span>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Security Deposit (₹)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                  <input
                    type="number"
                    value={form.securityDeposit}
                    onChange={e => update('securityDeposit', Number(e.target.value))}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Typically 2× session rate (refundable)</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Payment Terms</label>
                <input
                  type="text"
                  value={form.paymentTerms}
                  onChange={e => update('paymentTerms', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  placeholder="e.g. Monthly advance by 1st of each month"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Notice Period (days)</label>
                <input
                  type="number"
                  value={form.noticePeriodDays}
                  min={1}
                  max={90}
                  onChange={e => update('noticePeriodDays', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Special Requests / Notes</label>
                <textarea
                  rows={3}
                  value={form.specialRequests}
                  onChange={e => update('specialRequests', e.target.value)}
                  placeholder="Equipment needs, room preferences, co-staff requirements…"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white resize-none"
                />
              </div>

              {/* Estimate card */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-2">
                  Estimated Monthly Cost
                </p>
                <p className="text-2xl font-bold text-amber-900">{formatINR(estimatedMonthly)}</p>
                <p className="text-xs text-amber-700 mt-1">
                  {form.rentalPeriod === 'MONTHLY'
                    ? 'Fixed monthly rate'
                    : `${formatINR(form.agreedRate)} × ${form.days.length} days/week × 4 weeks`}
                  {form.rentalPeriod === 'HOURLY' && ` × ${sessionHours.toFixed(1)}h/session`}
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-forest-50 border border-forest-200 rounded-xl p-5 space-y-3">
                <h3 className="font-bold text-forest-900 text-sm uppercase tracking-wide">Booking Summary</h3>

                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div className="text-gray-500">Centre</div>
                  <div className="font-semibold text-gray-800">{centre.name}</div>

                  <div className="text-gray-500">Doctor</div>
                  <div className="font-semibold text-gray-800">{doctor.salutation} {doctor.name}</div>

                  <div className="text-gray-500">Specialty</div>
                  <div className="font-semibold text-gray-800">{doctor.speciality.replace(/_/g, ' ')}</div>

                  <div className="text-gray-500">Start Date</div>
                  <div className="font-semibold text-gray-800">
                    {new Date(form.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>

                  {form.endDate && <>
                    <div className="text-gray-500">End Date</div>
                    <div className="font-semibold text-gray-800">
                      {new Date(form.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </>}

                  <div className="text-gray-500">Days</div>
                  <div className="font-semibold text-gray-800">{form.days.map(d => DAY_LABELS[d]).join(', ')}</div>

                  <div className="text-gray-500">Timing</div>
                  <div className="font-semibold text-gray-800">{form.sessionStart} – {form.sessionEnd} ({sessionHours.toFixed(1)}h)</div>

                  <div className="text-gray-500">Rental Model</div>
                  <div className="font-semibold text-gray-800">{RENTAL_LABELS[form.rentalPeriod]}</div>

                  <div className="text-gray-500">Agreed Rate</div>
                  <div className="font-semibold text-gray-800">{formatINR(form.agreedRate)} / {form.rentalPeriod.toLowerCase()}</div>

                  {form.securityDeposit > 0 && <>
                    <div className="text-gray-500">Security Deposit</div>
                    <div className="font-semibold text-gray-800">{formatINR(form.securityDeposit)}</div>
                  </>}

                  <div className="text-gray-500">Notice Period</div>
                  <div className="font-semibold text-gray-800">{form.noticePeriodDays} days</div>

                  {form.paymentTerms && <>
                    <div className="text-gray-500">Payment Terms</div>
                    <div className="font-semibold text-gray-800">{form.paymentTerms}</div>
                  </>}
                </div>

                {form.specialRequests && (
                  <div>
                    <p className="text-gray-500 text-sm">Special Requests</p>
                    <p className="text-gray-800 text-sm font-medium mt-0.5">{form.specialRequests}</p>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 font-medium">Estimated Monthly Cost</span>
                  <span className="font-bold text-gray-800 text-lg">{formatINR(estimatedMonthly)}</span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                <p className="text-xs text-blue-800">
                  <strong>What happens next:</strong> Your booking request will be sent to {centre.name}.
                  They will confirm within 48 hours. You can track the status in My Bookings.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 flex justify-between items-center bg-gray-50 shrink-0">
          <button
            onClick={step === 0 ? onClose : () => setStep(s => s - 1)}
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-white transition-colors"
          >
            {step === 0 ? 'Cancel' : '← Back'}
          </button>

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={step === 1 && (form.days.length === 0 || sessionHours <= 0)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-forest-700 text-white text-sm font-bold hover:bg-forest-600 transition-colors disabled:opacity-40"
            >
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-saffron-500 text-white text-sm font-bold hover:bg-saffron-400 transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <><span className="animate-spin">⏳</span> Booking…</>
              ) : (
                <><CheckCircle2 size={16} /> Confirm Booking</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
