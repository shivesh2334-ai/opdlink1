'use client';

import { useEffect, useState } from 'react';
import { getBookings, confirmBooking, cancelBooking } from '@/lib/storage';
import type { Booking } from '@/lib/types';
import {
  BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, RENTAL_LABELS, DAY_LABELS, formatINR
} from '@/lib/constants';
import {
  CalendarCheck, Clock, IndianRupee, Building2, User2,
  CheckCircle2, XCircle, ChevronDown, ChevronUp, AlertTriangle, ClipboardList
} from 'lucide-react';
import Link from 'next/link';

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    setBookings(getBookings());
    setMounted(true);
  }, []);

  const reload = () => setBookings(getBookings());

  const handleConfirm = (id: string) => {
    confirmBooking(id);
    reload();
  };

  const handleCancel = (id: string) => {
    if (!cancelReason.trim()) return;
    cancelBooking(id, cancelReason, 'FACILITY');
    setCancelling(null);
    setCancelReason('');
    reload();
  };

  const filtered = filterStatus === 'all'
    ? bookings
    : bookings.filter(b => b.status === filterStatus);

  const statusCounts = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.status] = (acc[b.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-ink text-white py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <CalendarCheck size={28} className="text-forest-400" />
            <h1 className="font-display text-4xl font-bold">My Bookings</h1>
          </div>
          <p className="text-white/60">Manage all OPD space bookings</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Status summary cards */}
        {mounted && bookings.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
            {[
              { status: 'PENDING',   icon: '⏳', color: 'bg-amber-50  border-amber-200  text-amber-800' },
              { status: 'CONFIRMED', icon: '✅', color: 'bg-green-50  border-green-200  text-green-800' },
              { status: 'ACTIVE',    icon: '🟢', color: 'bg-blue-50   border-blue-200   text-blue-800'  },
              { status: 'COMPLETED', icon: '🏁', color: 'bg-gray-50   border-gray-200   text-gray-700'  },
              { status: 'CANCELLED', icon: '❌', color: 'bg-red-50    border-red-200    text-red-700'   },
            ].map(s => (
              <button
                key={s.status}
                onClick={() => setFilterStatus(f => f === s.status ? 'all' : s.status)}
                className={`rounded-xl border p-3 text-center transition-all ${s.color} ${filterStatus === s.status ? 'ring-2 ring-offset-1 ring-forest-500' : 'opacity-80 hover:opacity-100'}`}
              >
                <div className="text-xl">{s.icon}</div>
                <div className="text-lg font-bold">{statusCounts[s.status] ?? 0}</div>
                <div className="text-xs font-medium">{BOOKING_STATUS_LABELS[s.status].split(' ')[0]}</div>
              </button>
            ))}
          </div>
        )}

        {/* Filter bar */}
        <div className="flex items-center gap-3 mb-5">
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-700"
          >
            <option value="all">All Status ({bookings.length})</option>
            {Object.entries(BOOKING_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v} ({statusCounts[k] ?? 0})</option>
            ))}
          </select>
          {filterStatus !== 'all' && (
            <button onClick={() => setFilterStatus('all')} className="text-xs text-forest-700 font-semibold hover:underline">
              Clear filter
            </button>
          )}
        </div>

        {/* Bookings list */}
        {!mounted ? (
          <div className="space-y-4">
            {[1,2].map(i => <div key={i} className="h-36 rounded-2xl shimmer" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <ClipboardList size={48} className="text-gray-200 mb-4" />
            <h3 className="font-display text-xl font-semibold text-gray-500 mb-2">
              {bookings.length === 0 ? 'No bookings yet' : 'No bookings match this filter'}
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Go to Matches to find and book an OPD space.
            </p>
            <Link href="/matches" className="px-5 py-2.5 rounded-xl bg-forest-700 text-white text-sm font-bold hover:bg-forest-600 transition-colors">
              Find Matches
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(booking => {
              const isExpanded = expanded === booking.id;
              const isCancelling = cancelling === booking.id;

              return (
                <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  {/* Status bar */}
                  <div className={`h-1.5 ${
                    booking.status === 'CONFIRMED' || booking.status === 'ACTIVE' ? 'bg-forest-500'
                    : booking.status === 'PENDING' ? 'bg-amber-400'
                    : booking.status === 'CANCELLED' ? 'bg-red-400'
                    : 'bg-gray-300'
                  }`} />

                  <div className="p-5">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${BOOKING_STATUS_COLORS[booking.status]}`}>
                            {BOOKING_STATUS_LABELS[booking.status]}
                          </span>
                          <span className="text-xs text-gray-400">#{booking.id.slice(-6)}</span>
                        </div>
                        <h3 className="font-display text-xl font-semibold text-ink">
                          {booking.centre?.name ?? 'Centre'}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {booking.doctor?.salutation} {booking.doctor?.name} — {booking.doctor?.speciality?.replace(/_/g,' ')}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold text-gray-800">{formatINR(booking.agreedRate)}</p>
                        <p className="text-xs text-gray-500">{RENTAL_LABELS[booking.rentalPeriod]}</p>
                      </div>
                    </div>

                    {/* Schedule chips */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <div className="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-700">
                        <CalendarCheck size={12} />
                        {new Date(booking.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {booking.endDate && ` – ${new Date(booking.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-700">
                        <Clock size={12} />
                        {booking.sessionStart}–{booking.sessionEnd}
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-700">
                        {booking.days.map(d => DAY_LABELS[d]).join(' · ')}
                      </div>
                      {booking.securityDeposit && (
                        <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-800">
                          <IndianRupee size={10} />
                          Deposit: {formatINR(booking.securityDeposit)}
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {booking.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleConfirm(booking.id)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-600 text-white text-sm font-bold hover:bg-forest-500 transition-colors"
                          >
                            <CheckCircle2 size={14} /> Confirm Booking
                          </button>
                          <button
                            onClick={() => setCancelling(booking.id)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors"
                          >
                            <XCircle size={14} /> Decline
                          </button>
                        </>
                      )}

                      {(booking.status === 'CONFIRMED' || booking.status === 'ACTIVE') && (
                        <button
                          onClick={() => setCancelling(booking.id)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors"
                        >
                          <XCircle size={14} /> Cancel Booking
                        </button>
                      )}

                      <button
                        onClick={() => setExpanded(isExpanded ? null : booking.id)}
                        className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors font-medium"
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {isExpanded ? 'Less' : 'Details'}
                      </button>
                    </div>

                    {/* Cancel form */}
                    {isCancelling && (
                      <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl space-y-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle size={16} className="text-red-600" />
                          <span className="text-sm font-bold text-red-700">Cancellation requires a reason</span>
                        </div>
                        <textarea
                          rows={2}
                          value={cancelReason}
                          onChange={e => setCancelReason(e.target.value)}
                          placeholder="Reason for cancellation…"
                          className="w-full px-3 py-2 rounded-xl border border-red-200 text-sm resize-none bg-white"
                        />
                        <p className="text-xs text-red-700">
                          Notice period: {booking.noticePeriodDays} days required. This action cannot be undone.
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleCancel(booking.id)}
                            disabled={!cancelReason.trim()}
                            className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-500 disabled:opacity-40"
                          >
                            Confirm Cancellation
                          </button>
                          <button
                            onClick={() => { setCancelling(null); setCancelReason(''); }}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                          >
                            Go Back
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                        {/* Payment details */}
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Financial Details</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                            <div className="bg-gray-50 rounded-lg p-2.5">
                              <p className="text-gray-500">Agreed Rate</p>
                              <p className="font-bold text-gray-800">{formatINR(booking.agreedRate)} /{booking.rentalPeriod.toLowerCase()}</p>
                            </div>
                            {booking.securityDeposit && (
                              <div className="bg-gray-50 rounded-lg p-2.5">
                                <p className="text-gray-500">Security Deposit</p>
                                <p className="font-bold text-gray-800">{formatINR(booking.securityDeposit)}</p>
                              </div>
                            )}
                            {booking.paymentTerms && (
                              <div className="bg-gray-50 rounded-lg p-2.5 col-span-2 sm:col-span-1">
                                <p className="text-gray-500">Payment Terms</p>
                                <p className="font-bold text-gray-800">{booking.paymentTerms}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Special requests */}
                        {booking.specialRequests && (
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Special Requests</p>
                            <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{booking.specialRequests}</p>
                          </div>
                        )}

                        {/* Timeline */}
                        {booking.timeline && booking.timeline.length > 0 && (
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Activity Timeline</p>
                            <div className="space-y-2">
                              {booking.timeline.map(ev => (
                                <div key={ev.id} className="flex items-start gap-3">
                                  <div className="w-2 h-2 rounded-full bg-forest-500 mt-1.5 shrink-0" />
                                  <div>
                                    <p className="text-xs font-semibold text-gray-700">{ev.description}</p>
                                    <p className="text-xs text-gray-400">
                                      {ev.actorRole} · {new Date(ev.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
