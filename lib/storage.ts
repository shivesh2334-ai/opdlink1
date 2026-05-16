'use client';

import type { HealthcareCentre, Doctor, Booking, BookingRequest, BookingTimelineEvent } from './types';
import { DEMO_CENTRES, DEMO_DOCTORS } from './constants';

const CENTRES_KEY  = 'opdlink_v2_centres';
const DOCTORS_KEY  = 'opdlink_v2_doctors';
const BOOKINGS_KEY = 'opdlink_v2_bookings';

function isBrowser() { return typeof window !== 'undefined'; }

// ── Centres ────────────────────────────────────────────────────────────────

export function getCentres(): HealthcareCentre[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(CENTRES_KEY);
    if (!raw) {
      localStorage.setItem(CENTRES_KEY, JSON.stringify(DEMO_CENTRES));
      return DEMO_CENTRES as HealthcareCentre[];
    }
    return JSON.parse(raw);
  } catch { return []; }
}

export function saveCentre(centre: HealthcareCentre): void {
  if (!isBrowser()) return;
  const all = getCentres();
  const idx = all.findIndex(c => c.id === centre.id);
  if (idx >= 0) all[idx] = centre; else all.push(centre);
  localStorage.setItem(CENTRES_KEY, JSON.stringify(all));
}

export function getCentreById(id: string): HealthcareCentre | null {
  return getCentres().find(c => c.id === id) ?? null;
}

// ── Doctors ────────────────────────────────────────────────────────────────

export function getDoctors(): Doctor[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(DOCTORS_KEY);
    if (!raw) {
      localStorage.setItem(DOCTORS_KEY, JSON.stringify(DEMO_DOCTORS));
      return DEMO_DOCTORS as Doctor[];
    }
    return JSON.parse(raw);
  } catch { return []; }
}

export function saveDoctor(doctor: Doctor): void {
  if (!isBrowser()) return;
  const all = getDoctors();
  const idx = all.findIndex(d => d.id === doctor.id);
  if (idx >= 0) all[idx] = doctor; else all.push(doctor);
  localStorage.setItem(DOCTORS_KEY, JSON.stringify(all));
}

export function getDoctorById(id: string): Doctor | null {
  return getDoctors().find(d => d.id === id) ?? null;
}

// ── Bookings ───────────────────────────────────────────────────────────────

export function getBookings(): Booking[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveBooking(booking: Booking): void {
  if (!isBrowser()) return;
  const all = getBookings();
  const idx = all.findIndex(b => b.id === booking.id);
  if (idx >= 0) all[idx] = booking; else all.push(booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
}

export function getBookingById(id: string): Booking | null {
  return getBookings().find(b => b.id === id) ?? null;
}

export function getBookingsForDoctor(doctorId: string): Booking[] {
  return getBookings().filter(b => b.doctorId === doctorId);
}

export function getBookingsForCentre(centreId: string): Booking[] {
  return getBookings().filter(b => b.centreId === centreId);
}

export function createBooking(req: BookingRequest): Booking {
  const centre = getCentreById(req.centreId)!;
  const doctor = getDoctorById(req.doctorId)!;
  const now = new Date().toISOString();
  const timelineEvent: BookingTimelineEvent = {
    id: generateId('tl'),
    event: 'BOOKING_CREATED',
    description: 'Booking request submitted',
    actorRole: 'DOCTOR',
    createdAt: now,
  };
  const booking: Booking = {
    id: generateId('bk'),
    ...req,
    centre,
    doctor,
    status: 'PENDING',
    noticePeriodDays: req.noticePeriodDays ?? 7,
    timeline: [timelineEvent],
    createdAt: now,
  };
  saveBooking(booking);
  return booking;
}

export function confirmBooking(id: string): Booking | null {
  const all = getBookings();
  const idx = all.findIndex(b => b.id === id);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  all[idx] = {
    ...all[idx],
    status: 'CONFIRMED',
    confirmedAt: now,
    timeline: [
      ...all[idx].timeline,
      { id: generateId('tl'), event: 'CONFIRMED', description: 'Booking confirmed by facility', actorRole: 'FACILITY', createdAt: now },
    ],
  };
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
  return all[idx];
}

export function cancelBooking(id: string, reason: string, actorRole: string): Booking | null {
  const all = getBookings();
  const idx = all.findIndex(b => b.id === id);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  all[idx] = {
    ...all[idx],
    status: 'CANCELLED',
    cancelledAt: now,
    cancellationReason: reason,
    timeline: [
      ...all[idx].timeline,
      { id: generateId('tl'), event: 'CANCELLED', description: `Cancelled: ${reason}`, actorRole, createdAt: now },
    ],
  };
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
  return all[idx];
}

// ── Helpers ────────────────────────────────────────────────────────────────

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
