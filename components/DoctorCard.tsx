import type { Doctor } from '@/lib/types';
import { RENTAL_LABELS, SPECIALITY_LABELS, DAY_LABELS } from '@/lib/constants';
import { User2, MapPin, Clock, IndianRupee, CheckCircle2, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function DoctorCard({ doctor, compact = false }: { doctor: Doctor; compact?: boolean }) {
  const rate = doctor.rentalPreference === 'HOURLY' ? doctor.expectedHourlyRate
    : doctor.rentalPreference === 'DAILY' ? doctor.expectedDailyRate
    : doctor.expectedMonthlyRate;

  const allDays = (doctor.requiredDays ?? doctor.availability?.map(a => a.dayOfWeek) ?? []);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-saffron-500 to-amber-400" />
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-12 h-12 rounded-full bg-saffron-50 border-2 border-saffron-200 flex items-center justify-center shrink-0">
            <User2 size={22} className="text-saffron-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              {doctor.verified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  <CheckCircle2 size={10} /> NMC Verified
                </span>
              )}
            </div>
            <h3 className="font-display text-xl font-semibold text-ink leading-tight">
              {doctor.salutation} {doctor.name}
            </h3>
            <p className="text-sm text-saffron-600 font-semibold">{SPECIALITY_LABELS[doctor.speciality]}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {doctor.qualification.map(q => (
            <span key={q} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {q}
            </span>
          ))}
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
            {doctor.experienceYears}y exp
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
          <MapPin size={13} />
          <span>{doctor.city}, {doctor.state} – {doctor.pincode}</span>
        </div>

        {!compact && allDays.length > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={13} className="text-gray-400 shrink-0" />
            <div className="flex gap-1 flex-wrap">
              {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d => (
                <span key={d} className={`text-xs px-1.5 py-0.5 rounded font-semibold ${
                  (allDays as string[]).includes(d) ? 'bg-saffron-100 text-saffron-700' : 'bg-gray-100 text-gray-400'
                }`}>{DAY_LABELS[d as keyof typeof DAY_LABELS]}</span>
              ))}
            </div>
          </div>
        )}

        {!compact && (doctor.requiredTimings || doctor.availability?.[0]) && (
          <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-3">
            <Clock size={13} className="text-gray-400" />
            {doctor.requiredTimings ? (
              <span className="bg-gray-100 rounded px-2 py-0.5 text-xs font-medium">
                {doctor.requiredTimings.start} – {doctor.requiredTimings.end}
              </span>
            ) : doctor.availability?.slice(0,2).map((av, i) => (
              <span key={i} className="bg-gray-100 rounded px-2 py-0.5 text-xs font-medium">
                {av.dayOfWeek}: {av.startTime}–{av.endTime}
              </span>
            ))}
          </div>
        )}

        {rate != null && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              <IndianRupee size={12} className="text-amber-700" />
              <span className="text-xs font-bold text-amber-800">{rate.toLocaleString('en-IN')}</span>
              <span className="text-xs text-amber-600">{RENTAL_LABELS[doctor.rentalPreference]}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="text-xs text-gray-400">Reg: {doctor.registrationNo}</div>
          <Link href={`/matches?doctorId=${doctor.id}`}
            className="text-sm font-bold text-saffron-600 hover:text-saffron-500 transition-colors">
            Find Spaces →
          </Link>
        </div>
      </div>
    </div>
  );
}
