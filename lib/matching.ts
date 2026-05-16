import type {
  Doctor, HealthcareCentre, MatchBreakdown, MatchResult, RentalPeriod, DayOfWeek,
} from './types';

// ── Utilities ──────────────────────────────────────────────────────────────

function toMins(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function overlapMins(fOpen: number, fClose: number, dStart: number, dEnd: number): number {
  return Math.max(0, Math.min(fClose, dEnd) - Math.max(fOpen, dStart));
}

// ── CRITERION 1: Location (0-25) ─────────────────────────────────────────────
function scoreLocation(centre: HealthcareCentre, doctor: Doctor): { score: number; reasons: string[]; concerns: string[] } {
  const reasons: string[] = [];
  const concerns: string[] = [];
  let score = 0;

  // GPS distance scoring
  if (centre.latitude && centre.longitude && doctor.latitude && doctor.longitude) {
    const km = haversineKm(centre.latitude, centre.longitude, doctor.latitude, doctor.longitude);
    if (km <= 1)       { score = 25; reasons.push(`Extremely close: ${km.toFixed(1)} km apart`); }
    else if (km <= 3)  { score = 23; reasons.push(`Very close: ${km.toFixed(1)} km apart`); }
    else if (km <= 7)  { score = 18; reasons.push(`Close proximity: ${km.toFixed(1)} km`); }
    else if (km <= 15) { score = 12; reasons.push(`Moderate distance: ${km.toFixed(1)} km`); concerns.push('Commute time may vary by traffic'); }
    else if (km <= 25) { score = 6;  concerns.push(`Long distance: ${km.toFixed(1)} km`); }
    else               { score = 0;  concerns.push(`Very far: ${km.toFixed(1)} km — remote/tele recommended`); }
    return { score, reasons, concerns };
  }

  // Fallback: string matching
  const cl = centre.locality?.toLowerCase() ?? '';
  const dl = doctor.city?.toLowerCase() ?? '';
  const cd = centre.district?.toLowerCase() ?? '';
  const dd = doctor.district?.toLowerCase() ?? '';
  const cc = centre.city?.toLowerCase() ?? '';
  const dc = doctor.city?.toLowerCase() ?? '';
  const cp = centre.pincode;
  const dp = doctor.pincode;

  if (cp === dp)            { score = 25; reasons.push(`Same pincode (${cp}) — closest proximity`); }
  else if (cl === dl)       { score = 23; reasons.push(`Both in ${centre.locality}`); }
  else if (cd === dd)       { score = 15; reasons.push(`Same district: ${centre.district}`); }
  else if (cc === dc)       { score = 8;  reasons.push(`Same city: ${centre.city}`); concerns.push('Different areas — check commute'); }
  else                      { score = 0;  concerns.push(`Different cities: ${centre.city} vs ${doctor.city}`); }

  return { score, reasons, concerns };
}

// ── CRITERION 2: Timing (0-25) ────────────────────────────────────────────────
function scoreTiming(centre: HealthcareCentre, doctor: Doctor): {
  score: number; reasons: string[]; concerns: string[]; matchedDays: DayOfWeek[]; overlapHours: number;
} {
  const reasons: string[] = [];
  const concerns: string[] = [];
  const matchedDays: DayOfWeek[] = [];
  let totalOverlapMins = 0;
  let totalRequiredMins = 0;

  const slots = doctor.availability ?? [];

  if (slots.length === 0) {
    // Legacy: use requiredDays + requiredTimings
    const days = doctor.requiredDays ?? [];
    const timing = doctor.requiredTimings;
    if (!timing) return { score: 10, reasons: ['Availability not specified'], concerns: [], matchedDays: [], overlapHours: 0 };

    for (const d of days) {
      if ((centre.availableDays as string[]).includes(d)) {
        matchedDays.push(d);
        for (const slot of centre.availableTimings) {
          const req = toMins(timing.end) - toMins(timing.start);
          const ov = overlapMins(toMins(slot.start), toMins(slot.end), toMins(timing.start), toMins(timing.end));
          totalOverlapMins += ov;
          totalRequiredMins += req;
        }
      }
    }
  } else {
    // Structured availability
    for (const slot of slots) {
      if ((centre.availableDays as string[]).includes(slot.dayOfWeek)) {
        if (!matchedDays.includes(slot.dayOfWeek)) matchedDays.push(slot.dayOfWeek);
        const req = toMins(slot.endTime) - toMins(slot.startTime);
        for (const cSlot of centre.availableTimings) {
          const ov = overlapMins(toMins(cSlot.start), toMins(cSlot.end), toMins(slot.startTime), toMins(slot.endTime));
          totalOverlapMins += ov;
        }
        totalRequiredMins += req;
      }
    }
  }

  if (matchedDays.length === 0) {
    return { score: 0, reasons: [], concerns: ['No overlapping days — schedule incompatible'], matchedDays: [], overlapHours: 0 };
  }

  const overlapHours = totalOverlapMins / 60;
  const fit = totalRequiredMins > 0 ? Math.min(1, totalOverlapMins / totalRequiredMins) : 0.5;
  const dayScore = Math.min(1, matchedDays.length / Math.max((doctor.requiredDays ?? slots.map(s => s.dayOfWeek)).length, 1));
  const score = Math.round(fit * 20 + dayScore * 5);

  reasons.push(`${matchedDays.length} overlapping day(s): ${matchedDays.join(', ')}`);
  if (overlapHours > 0) reasons.push(`${overlapHours.toFixed(1)}h timing overlap`);
  if (fit < 1) concerns.push("Partial timing overlap \u2014 doctor's slot may extend outside facility hours");
  if (matchedDays.length < 3) concerns.push('Fewer than 3 days/week — verify if adequate for OPD');

  return { score: Math.min(25, score), reasons, concerns, matchedDays, overlapHours };
}

// ── CRITERION 3: Financial (0-25) ─────────────────────────────────────────────
function scoreFinancial(centre: HealthcareCentre, doctor: Doctor): {
  score: number; reasons: string[]; concerns: string[]; rentDifference: number; facilityRate: number | null;
} {
  const reasons: string[] = [];
  const concerns: string[] = [];
  const pref = doctor.rentalPreference;

  let cRate: number | null = null;
  let dRate: number | null = null;

  if (pref === 'HOURLY') { cRate = centre.hourlyRate ?? null; dRate = doctor.expectedHourlyRate ?? null; }
  else if (pref === 'DAILY') { cRate = centre.dailyRate ?? null; dRate = doctor.expectedDailyRate ?? null; }
  else { cRate = centre.monthlyRate ?? null; dRate = doctor.expectedMonthlyRate ?? null; }

  if (cRate === null || dRate === null) {
    const partialNote = cRate !== null ? 'Doctor rate unspecified' : dRate !== null ? 'Centre rate unspecified' : 'Both rates unspecified';
    return { score: 8, reasons: [partialNote + ' — negotiate directly'], concerns: ['Rate negotiation required'], rentDifference: 0, facilityRate: cRate };
  }

  const diff = cRate - dRate;
  const pct = (Math.abs(diff) / Math.max(cRate, dRate)) * 100;
  let score = 0;

  if (pct <= 5)       { score = 25; reasons.push(`Near-perfect rate match (${pct.toFixed(1)}% gap)`); }
  else if (pct <= 15) { score = 20; reasons.push(`Good financial alignment (${pct.toFixed(1)}% gap)`);
    if (diff > 0) concerns.push('Centre charges slightly more — minor negotiation'); }
  else if (pct <= 30) { score = 14; reasons.push(`Moderate gap (${pct.toFixed(1)}%)`); concerns.push('Rate negotiation recommended'); }
  else if (pct <= 50) { score = 7;  concerns.push(`Significant rate gap (${pct.toFixed(1)}%) — needs negotiation`); }
  else                { score = 0;  concerns.push(`Large rate mismatch (${pct.toFixed(1)}%) — challenging`); }

  if (centre.percentageOfFee) reasons.push(`Centre also offers ${centre.percentageOfFee}% revenue-share option`);

  return { score, reasons, concerns, rentDifference: diff, facilityRate: cRate };
}

// ── CRITERION 4: Specialty (0-15) ─────────────────────────────────────────────
function scoreSpecialty(centre: HealthcareCentre, doctor: Doctor): { score: number; reasons: string[]; concerns: string[] } {
  const reasons: string[] = [];
  const concerns: string[] = [];

  const match = centre.specialities.some(s => s === doctor.speciality);
  if (match) {
    reasons.push(`Dedicated ${doctor.speciality} support confirmed`);
    return { score: 15, reasons, concerns };
  }

  // General medicine can handle many specialties
  const hasGenMed = centre.specialities.includes('GENERAL_MEDICINE');
  if (hasGenMed) {
    concerns.push(`${doctor.speciality} not explicitly listed — general chamber may be available`);
    return { score: 6, reasons: ['General medicine facility available'], concerns };
  }

  concerns.push(`${doctor.speciality} not listed — confirm specialty room availability`);
  return { score: 0, reasons: [], concerns };
}

// ── CRITERION 5: Rental Type (0-5) ────────────────────────────────────────────
function scoreRentalType(centre: HealthcareCentre, doctor: Doctor): { score: number; reasons: string[]; concerns: string[] } {
  const match = (centre.rentalModel as string[]).includes(doctor.rentalPreference);
  if (match) return { score: 5, reasons: [`Centre offers ${doctor.rentalPreference.toLowerCase()} rental`], concerns: [] };
  return { score: 0, reasons: [], concerns: [`Centre does not offer ${doctor.rentalPreference.toLowerCase()} rental — model mismatch`] };
}

// ── CRITERION 6: Service Type (0-5) ───────────────────────────────────────────
function scoreService(centre: HealthcareCentre, doctor: Doctor): { score: number; reasons: string[]; concerns: string[] } {
  const dServices = new Set(doctor.serviceTypes ?? []);
  const cServices = new Set(centre.serviceTypes ?? []);
  const overlap = Array.from(dServices).filter(s => cServices.has(s));
  const score = Math.min(5, overlap.length * 2 + (overlap.length > 0 ? 1 : 0));
  return {
    score,
    reasons: overlap.length > 0 ? [`Shared services: ${overlap.join(', ')}`] : [],
    concerns: overlap.length === 0 ? ['No service type overlap'] : [],
  };
}

// ── Main scoring function ──────────────────────────────────────────────────────

export function scorePair(doctor: Doctor, centre: HealthcareCentre): MatchResult {
  const loc      = scoreLocation(centre, doctor);
  const tim      = scoreTiming(centre, doctor);
  const fin      = scoreFinancial(centre, doctor);
  const spc      = scoreSpecialty(centre, doctor);
  const rnt      = scoreRentalType(centre, doctor);
  const svc      = scoreService(centre, doctor);

  const score = Math.min(100, Math.round(
    loc.score + tim.score + fin.score + spc.score + rnt.score + svc.score
  ));

  const breakdown: MatchBreakdown = {
    location:  loc.score,
    timing:    tim.score,
    financial: fin.score,
    specialty: spc.score,
    rental:    rnt.score,
    service:   svc.score,
  };

  const matchReasons = [
    ...loc.reasons, ...tim.reasons, ...fin.reasons,
    ...spc.reasons, ...rnt.reasons, ...svc.reasons,
  ].filter(Boolean);

  const concerns = [
    ...loc.concerns, ...tim.concerns, ...fin.concerns,
    ...spc.concerns, ...rnt.concerns, ...svc.concerns,
  ].filter(Boolean);

  return {
    centre, doctor, score, breakdown,
    matchedDays: tim.matchedDays,
    timingOverlapHours: tim.overlapHours,
    rentDifference: fin.rentDifference,
    matchReasons,
    concerns,
  };
}

// ── Bulk match functions ───────────────────────────────────────────────────────

export function matchDoctorToCentres(doctor: Doctor, centres: HealthcareCentre[], minScore = 0): MatchResult[] {
  return centres
    .map(centre => scorePair(doctor, centre))
    .filter(r => r.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

export function matchCentreToDoctors(centre: HealthcareCentre, doctors: Doctor[], minScore = 0): MatchResult[] {
  return doctors
    .map(doctor => scorePair(doctor, centre))
    .filter(r => r.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

// ── AI context builder ─────────────────────────────────────────────────────────

export function buildMatchContext(result: MatchResult): string {
  const { doctor, centre, score, breakdown, matchedDays, rentDifference, matchReasons, concerns } = result;
  return `
Doctor: ${doctor.salutation} ${doctor.name}, ${doctor.speciality} specialist, ${doctor.experienceYears} years experience, located in ${doctor.city}.
Centre: ${centre.name} (${centre.type}), ${centre.city}, specialties: ${centre.specialities.slice(0,4).join(', ')}.
Match Score: ${score}/100.
Breakdown: Location ${breakdown.location}/25, Timing ${breakdown.timing}/25, Financial ${breakdown.financial}/25, Specialty ${breakdown.specialty}/15, Rental ${breakdown.rental}/5, Services ${breakdown.service}/5.
Overlapping days: ${matchedDays.join(', ')}.
Rent difference: ₹${Math.abs(rentDifference)} (centre is ${rentDifference > 0 ? 'higher' : rentDifference < 0 ? 'lower' : 'equal'}).
Key strengths: ${matchReasons.slice(0,3).join('; ')}.
Concerns: ${concerns.slice(0,2).join('; ') || 'none'}.
`.trim();
}
