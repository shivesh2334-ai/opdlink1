import type { HealthcareCentre } from '@/lib/types';
import { CENTRE_TYPE_LABELS, RENTAL_LABELS, formatINR } from '@/lib/constants';
import { MapPin, CheckCircle2, Building2, Clock, IndianRupee, Layers } from 'lucide-react';
import Link from 'next/link';

const TYPE_COLORS: Record<string, string> = {
  SINGLE_CLINIC:    'bg-blue-100 text-blue-800',
  POLYCLINIC:       'bg-purple-100 text-purple-800',
  OPD_NURSING_HOME: 'bg-teal-100 text-teal-800',
  HOSPITAL_OPD:     'bg-orange-100 text-orange-800',
};

export default function CentreCard({ centre, compact = false }: { centre: HealthcareCentre; compact?: boolean }) {
  const rates = [
    centre.hourlyRate  && { label: RENTAL_LABELS.HOURLY,  value: centre.hourlyRate  },
    centre.dailyRate   && { label: RENTAL_LABELS.DAILY,   value: centre.dailyRate   },
    centre.monthlyRate && { label: RENTAL_LABELS.MONTHLY, value: centre.monthlyRate },
  ].filter(Boolean) as { label: string; value: number }[];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
      <div className="h-1.5 bg-gradient-to-r from-forest-600 to-forest-400" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${TYPE_COLORS[centre.type] || 'bg-gray-100 text-gray-700'}`}>
                {CENTRE_TYPE_LABELS[centre.type]}
              </span>
              {centre.verified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  <CheckCircle2 size={10} /> Verified
                </span>
              )}
              {centre.availableRooms > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-forest-50 text-forest-700">
                  {centre.availableRooms} room{centre.availableRooms > 1 ? 's' : ''} free
                </span>
              )}
            </div>
            <h3 className="font-display text-xl font-semibold text-ink leading-tight">{centre.name}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center shrink-0">
            <Building2 size={22} className="text-forest-700" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
          <MapPin size={13} />
          <span className="truncate">{centre.address}, {centre.city} – {centre.pincode}</span>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {centre.specialities.slice(0, compact ? 3 : 5).map(s => (
            <span key={s} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-50 text-forest-700 border border-forest-200">
              {s.replace(/_/g, ' ')}
            </span>
          ))}
          {centre.specialities.length > (compact ? 3 : 5) && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
              +{centre.specialities.length - (compact ? 3 : 5)} more
            </span>
          )}
        </div>

        {!compact && (
          <div className="flex items-center gap-2 mb-3">
            <Clock size={13} className="text-gray-400 shrink-0" />
            <div className="flex gap-1 flex-wrap">
              {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d => (
                <span key={d} className={`text-xs px-1.5 py-0.5 rounded font-semibold ${
                  (centre.availableDays as string[]).includes(d) ? 'bg-forest-100 text-forest-700' : 'bg-gray-100 text-gray-400'
                }`}>{d}</span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-4">
          {rates.map(r => (
            <div key={r.label} className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              <IndianRupee size={12} className="text-amber-700" />
              <span className="text-xs font-bold text-amber-800">{r.value.toLocaleString('en-IN')}</span>
              <span className="text-xs text-amber-600">{r.label}</span>
            </div>
          ))}
        </div>

        {!compact && centre.facilities.length > 0 && (
          <div className="flex items-start gap-1.5 mb-4">
            <Layers size={13} className="text-gray-400 mt-0.5 shrink-0" />
            <p className="text-xs text-gray-500">{centre.facilities.slice(0, 4).join(' · ')}</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="text-sm text-gray-600 font-medium">{centre.contactName}</div>
          <Link href={`/matches?centreId=${centre.id}`}
            className="text-sm font-bold text-forest-700 hover:text-forest-600 transition-colors">
            Find Doctors →
          </Link>
        </div>
      </div>
    </div>
  );
}
