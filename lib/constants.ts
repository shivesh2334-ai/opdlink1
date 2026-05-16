import type { CentreType, DayOfWeek, MedicalSpecialty, RentalPeriod } from './types';

export const CENTRE_TYPE_LABELS: Record<CentreType, string> = {
  SINGLE_CLINIC:    'Single Clinic',
  POLYCLINIC:       'Polyclinic',
  OPD_NURSING_HOME: 'OPD at Nursing Home',
  HOSPITAL_OPD:     'Hospital OPD',
};

export const CENTRE_TYPE_DESCRIPTIONS: Record<CentreType, string> = {
  SINGLE_CLINIC:    'Independent consultation room for single-specialty practice',
  POLYCLINIC:       'Multi-specialty facility with shared infrastructure',
  OPD_NURSING_HOME: 'OPD space within an operational nursing home',
  HOSPITAL_OPD:     'Outpatient department within a registered hospital',
};

export const DAYS_OF_WEEK: DayOfWeek[] = ['MON','TUE','WED','THU','FRI','SAT','SUN'];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu',
  FRI: 'Fri', SAT: 'Sat', SUN: 'Sun',
};

export const SPECIALITIES: MedicalSpecialty[] = [
  'CARDIOLOGY','DERMATOLOGY','ENDOCRINOLOGY','ENT','GASTROENTEROLOGY',
  'GENERAL_MEDICINE','GENERAL_SURGERY','GYNAECOLOGY','HAEMATOLOGY',
  'HEPATOLOGY','INTERNAL_MEDICINE','NEPHROLOGY','NEUROLOGY','NEUROSURGERY',
  'ONCOLOGY','OPHTHALMOLOGY','ORTHOPAEDICS','PAEDIATRICS','PSYCHIATRY',
  'PULMONOLOGY','RADIOLOGY','RHEUMATOLOGY','UROLOGY','VASCULAR_SURGERY',
  'AESTHETIC_MEDICINE','PAIN_MANAGEMENT','SPORTS_MEDICINE','DIABETOLOGY',
  'GERIATRICS','EMERGENCY_MEDICINE',
];

export const SPECIALITY_LABELS: Record<MedicalSpecialty, string> = {
  CARDIOLOGY: 'Cardiology', DERMATOLOGY: 'Dermatology', ENDOCRINOLOGY: 'Endocrinology',
  ENT: 'ENT', GASTROENTEROLOGY: 'Gastroenterology', GENERAL_MEDICINE: 'General Medicine',
  GENERAL_SURGERY: 'General Surgery', GYNAECOLOGY: 'Gynaecology & Obstetrics',
  HAEMATOLOGY: 'Haematology', HEPATOLOGY: 'Hepatology', INTERNAL_MEDICINE: 'Internal Medicine',
  NEPHROLOGY: 'Nephrology', NEUROLOGY: 'Neurology', NEUROSURGERY: 'Neurosurgery',
  ONCOLOGY: 'Oncology', OPHTHALMOLOGY: 'Ophthalmology', ORTHOPAEDICS: 'Orthopaedics',
  PAEDIATRICS: 'Paediatrics', PSYCHIATRY: 'Psychiatry', PULMONOLOGY: 'Pulmonology',
  RADIOLOGY: 'Radiology', RHEUMATOLOGY: 'Rheumatology', UROLOGY: 'Urology',
  VASCULAR_SURGERY: 'Vascular Surgery', AESTHETIC_MEDICINE: 'Aesthetic Medicine',
  PAIN_MANAGEMENT: 'Pain Management', SPORTS_MEDICINE: 'Sports Medicine',
  DIABETOLOGY: 'Diabetology', GERIATRICS: 'Geriatrics', EMERGENCY_MEDICINE: 'Emergency Medicine',
};

export const FACILITIES = [
  'ECG Machine','Echo/USG','Waiting Area','Receptionist','Pharmacy',
  'Pathology Lab','X-Ray','Digital X-Ray','Blood Pressure Monitor',
  'Pulse Oximeter','Glucometer','IV Infusion Setup','Minor OT',
  'Procedure Room','Nebulisation','AC Consultation Room','Parking',
  'Lift Access','Ground Floor','Wheelchair Access','CCTV','WiFi',
  'EMR System','Billing Counter','Nursing Staff','Ward Boys',
];

export const QUALIFICATIONS = [
  'MBBS','MD','MS','DM','MCh','DNB','FRCP','MRCP','FRCS',
  'PGDC','PGDE','Fellowship (AIIMS)','Fellowship (PGI)','PhD',
  'FAMS','FIAMS','FICM','FIAE','FACC',
];

export const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu & Kashmir',
  'Jharkhand','Karnataka','Kerala','Ladakh','Madhya Pradesh','Maharashtra',
  'Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal',
];

export const RENTAL_LABELS: Record<RentalPeriod, string> = {
  HOURLY: 'Per Hour', DAILY: 'Per Day (Session)', MONTHLY: 'Monthly',
};

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING:   'Pending Confirmation',
  CONFIRMED: 'Confirmed',
  ACTIVE:    'Active / Ongoing',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW:   'No Show',
};

export const BOOKING_STATUS_COLORS: Record<string, string> = {
  PENDING:   'bg-amber-100 text-amber-800 border-amber-300',
  CONFIRMED: 'bg-green-100 text-green-800 border-green-300',
  ACTIVE:    'bg-blue-100 text-blue-800 border-blue-300',
  COMPLETED: 'bg-gray-100 text-gray-700 border-gray-300',
  CANCELLED: 'bg-red-100 text-red-800 border-red-300',
  NO_SHOW:   'bg-orange-100 text-orange-800 border-orange-300',
};

export const SCORE_TIERS = {
  excellent: { min: 80, label: 'Excellent Match', color: '#1a6b42' },
  good:      { min: 60, label: 'Good Match',      color: '#339966' },
  fair:      { min: 40, label: 'Fair Match',       color: '#f0b429' },
  low:       { min: 0,  label: 'Low Match',        color: '#e05c1a' },
};

export function getScoreTier(score: number) {
  if (score >= 80) return SCORE_TIERS.excellent;
  if (score >= 60) return SCORE_TIERS.good;
  if (score >= 40) return SCORE_TIERS.fair;
  return SCORE_TIERS.low;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);
}

// ── Demo seed data ────────────────────────────────────────────────────────────

export const DEMO_CENTRES = [
  {
    id: 'demo-c1', name: 'Medicity Polyclinic', type: 'POLYCLINIC' as CentreType,
    registrationNo: 'DH-2019-4521',
    description: 'Premium multi-specialty polyclinic in Dwarka.',
    address: 'Plot 14, Sector 12, Dwarka', locality: 'Dwarka',
    city: 'New Delhi', district: 'South West Delhi', pincode: '110075', state: 'Delhi',
    latitude: 28.5921, longitude: 77.0460,
    specialities: ['CARDIOLOGY','GENERAL_MEDICINE','ENDOCRINOLOGY','DIABETOLOGY'] as MedicalSpecialty[],
    rentalModel: ['DAILY','MONTHLY'] as RentalPeriod[],
    dailyRate: 2500, monthlyRate: 35000,
    availableDays: ['MON','TUE','WED','THU','FRI','SAT'] as DayOfWeek[],
    availableTimings: [{ start: '09:00', end: '21:00' }],
    totalRooms: 6, availableRooms: 4,
    facilities: ['ECG Machine','Echo/USG','AC Consultation Room','Receptionist','Parking','EMR System'],
    serviceTypes: ['OPD','HEALTH_CAMP'],
    contactName: 'Rajiv Sharma', contactPhone: '9876543210', contactEmail: 'rajiv@medicity.in',
    verified: true, verificationStatus: 'VERIFIED' as const, createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-c2', name: 'Apollo Nursing Home OPD', type: 'OPD_NURSING_HOME' as CentreType,
    registrationNo: 'DH-2016-2211',
    description: 'Established nursing home with dedicated OPD block.',
    address: '7A Ring Road, Lajpat Nagar', locality: 'Lajpat Nagar',
    city: 'New Delhi', district: 'South Delhi', pincode: '110024', state: 'Delhi',
    latitude: 28.5670, longitude: 77.2390,
    specialities: ['CARDIOLOGY','ORTHOPAEDICS','GYNAECOLOGY','PAEDIATRICS'] as MedicalSpecialty[],
    rentalModel: ['HOURLY','DAILY'] as RentalPeriod[],
    hourlyRate: 800, dailyRate: 4000,
    availableDays: ['MON','WED','FRI','SAT'] as DayOfWeek[],
    availableTimings: [{ start: '10:00', end: '20:00' }],
    totalRooms: 3, availableRooms: 2,
    facilities: ['ECG Machine','Nursing Staff','Waiting Area','Billing Counter','CCTV'],
    serviceTypes: ['OPD'],
    contactName: 'Sunita Mehra', contactPhone: '9123456789', contactEmail: 'sunita@apollonh.in',
    verified: true, verificationStatus: 'VERIFIED' as const, createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-c3', name: 'HealthFirst Single Clinic', type: 'SINGLE_CLINIC' as CentreType,
    description: 'Modern single-specialty clinic in Green Park.',
    address: 'B-12, Green Park Extension', locality: 'Green Park',
    city: 'New Delhi', district: 'South Delhi', pincode: '110016', state: 'Delhi',
    latitude: 28.5594, longitude: 77.2061,
    specialities: ['DERMATOLOGY','GENERAL_MEDICINE','AESTHETIC_MEDICINE'] as MedicalSpecialty[],
    rentalModel: ['HOURLY','DAILY','MONTHLY'] as RentalPeriod[],
    hourlyRate: 600, dailyRate: 3000, monthlyRate: 28000,
    availableDays: ['TUE','THU','SAT','SUN'] as DayOfWeek[],
    availableTimings: [{ start: '11:00', end: '19:00' }],
    totalRooms: 1, availableRooms: 1,
    facilities: ['AC Consultation Room','Waiting Area','Pharmacy','Parking'],
    serviceTypes: ['OPD'],
    contactName: 'Priya Nair', contactPhone: '9988776655', contactEmail: 'priya@healthfirst.in',
    verified: true, verificationStatus: 'VERIFIED' as const, createdAt: new Date().toISOString(),
  },
];

export const DEMO_DOCTORS = [
  {
    id: 'demo-d1', salutation: 'Dr.', name: 'Raj Kumar',
    registrationNo: 'DMC-2008-45231',
    speciality: 'CARDIOLOGY' as MedicalSpecialty,
    qualification: ['MBBS','MD','DM','FACC'],
    experienceYears: 15,
    bio: 'Senior Cardiologist with 15 years experience.',
    city: 'New Delhi', district: 'South West Delhi', pincode: '110078', state: 'Delhi',
    latitude: 28.5945, longitude: 77.0490,
    preferredCentreTypes: ['POLYCLINIC','OPD_NURSING_HOME','SINGLE_CLINIC'] as CentreType[],
    availability: [
      ...(['MON','TUE','WED','THU','FRI','SAT'] as DayOfWeek[]).map(d => ({ dayOfWeek: d, startTime: '12:00', endTime: '13:00' }))
    ],
    requiredDays: ['MON','TUE','WED','THU','FRI','SAT'] as DayOfWeek[],
    requiredTimings: { start: '12:00', end: '13:00' },
    sessionsPerDay: 1,
    rentalPreference: 'DAILY' as RentalPeriod,
    expectedHourlyRate: 500, expectedDailyRate: 3000,
    phone: '9811234567', email: 'dr.rajkumar@gmail.com',
    serviceTypes: ['OPD','HEALTH_CAMP'],
    verified: true, verificationStatus: 'VERIFIED' as const, createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-d2', salutation: 'Dr.', name: 'Priya Sharma',
    registrationNo: 'DMC-2012-67890',
    speciality: 'PAEDIATRICS' as MedicalSpecialty,
    qualification: ['MBBS','MD (Paediatrics)'],
    experienceYears: 10,
    bio: 'Paediatrician with expertise in newborn care.',
    city: 'New Delhi', district: 'South Delhi', pincode: '110016', state: 'Delhi',
    latitude: 28.5620, longitude: 77.2080,
    preferredCentreTypes: ['POLYCLINIC','SINGLE_CLINIC'] as CentreType[],
    availability: [
      { dayOfWeek: 'MON' as DayOfWeek, startTime: '10:00', endTime: '13:00' },
      { dayOfWeek: 'WED' as DayOfWeek, startTime: '10:00', endTime: '13:00' },
      { dayOfWeek: 'FRI' as DayOfWeek, startTime: '10:00', endTime: '13:00' },
      { dayOfWeek: 'SAT' as DayOfWeek, startTime: '09:00', endTime: '14:00' },
    ],
    requiredDays: ['MON','WED','FRI','SAT'] as DayOfWeek[],
    requiredTimings: { start: '10:00', end: '13:00' },
    sessionsPerDay: 1,
    rentalPreference: 'DAILY' as RentalPeriod,
    expectedHourlyRate: 400, expectedDailyRate: 2500,
    phone: '9812345678', email: 'dr.priyasharma@gmail.com',
    serviceTypes: ['OPD','HEALTH_CAMP'],
    verified: true, verificationStatus: 'VERIFIED' as const, createdAt: new Date().toISOString(),
  },
];
