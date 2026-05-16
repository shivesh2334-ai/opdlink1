// Re-export and extend types for use across the app
// (Prisma types are used when DB is connected; these mirror them for localStorage mode)

export type CentreType = 'SINGLE_CLINIC' | 'POLYCLINIC' | 'OPD_NURSING_HOME' | 'HOSPITAL_OPD';
export type RentalPeriod = 'HOURLY' | 'DAILY' | 'MONTHLY';
export type DayOfWeek = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
export type MedicalSpecialty =
  | 'CARDIOLOGY' | 'DERMATOLOGY' | 'ENDOCRINOLOGY' | 'ENT' | 'GASTROENTEROLOGY'
  | 'GENERAL_MEDICINE' | 'GENERAL_SURGERY' | 'GYNAECOLOGY' | 'HAEMATOLOGY'
  | 'HEPATOLOGY' | 'INTERNAL_MEDICINE' | 'NEPHROLOGY' | 'NEUROLOGY' | 'NEUROSURGERY'
  | 'ONCOLOGY' | 'OPHTHALMOLOGY' | 'ORTHOPAEDICS' | 'PAEDIATRICS' | 'PSYCHIATRY'
  | 'PULMONOLOGY' | 'RADIOLOGY' | 'RHEUMATOLOGY' | 'UROLOGY' | 'VASCULAR_SURGERY'
  | 'AESTHETIC_MEDICINE' | 'PAIN_MANAGEMENT' | 'SPORTS_MEDICINE' | 'DIABETOLOGY'
  | 'GERIATRICS' | 'EMERGENCY_MEDICINE';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type MatchStatus = 'SUGGESTED' | 'VIEWED' | 'INTERESTED' | 'CONTACTED' | 'CONFIRMED' | 'REJECTED';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface TimeSlot {
  start: string; // "09:00"
  end: string;   // "17:00"
}

export interface HealthcareCentre {
  id: string;
  name: string;
  type: CentreType;
  registrationNo?: string;
  description?: string;
  address: string;
  locality: string;
  city: string;
  district: string;
  pincode: string;
  state: string;
  latitude?: number;
  longitude?: number;
  specialities: MedicalSpecialty[];
  rentalModel: RentalPeriod[];
  hourlyRate?: number;
  dailyRate?: number;
  monthlyRate?: number;
  percentageOfFee?: number;
  availableDays: DayOfWeek[];
  availableTimings: TimeSlot[];
  totalRooms: number;
  availableRooms: number;
  facilities: string[];
  serviceTypes: string[];
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  verified: boolean;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export interface DoctorAvailabilitySlot {
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface Doctor {
  id: string;
  salutation: 'Dr.' | 'Prof. Dr.' | 'Dr. (Prof.)';
  name: string;
  registrationNo: string;
  speciality: MedicalSpecialty;
  qualification: string[];
  experienceYears: number;
  city: string;
  district: string;
  pincode: string;
  state: string;
  latitude?: number;
  longitude?: number;
  preferredCentreTypes: CentreType[];
  availability: DoctorAvailabilitySlot[];
  // Legacy / simple form fields
  requiredDays?: DayOfWeek[];
  requiredTimings?: TimeSlot;
  sessionsPerDay: number;
  rentalPreference: RentalPeriod;
  expectedHourlyRate?: number;
  expectedDailyRate?: number;
  expectedMonthlyRate?: number;
  phone: string;
  email: string;
  bio?: string;
  serviceTypes: string[];
  verified: boolean;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export interface MatchBreakdown {
  location: number;   // 0-25
  timing: number;     // 0-25
  financial: number;  // 0-25
  specialty: number;  // 0-15
  rental: number;     // 0-5
  service: number;    // 0-5
}

export interface MatchResult {
  centre: HealthcareCentre;
  doctor: Doctor;
  score: number; // 0-100
  breakdown: MatchBreakdown;
  matchedDays: DayOfWeek[];
  timingOverlapHours: number;
  rentDifference: number;
  matchReasons: string[];
  concerns: string[];
  aiSummary?: string;
}

// ── Booking ───────────────────────────────────────────────────────────────────

export interface BookingRequest {
  matchId?: string;
  centreId: string;
  doctorId: string;
  startDate: string;          // ISO date string
  endDate?: string;
  rentalPeriod: RentalPeriod;
  days: DayOfWeek[];
  sessionStart: string;       // "12:00"
  sessionEnd: string;
  sessionsPerDay: number;
  agreedRate: number;
  securityDeposit?: number;
  paymentTerms?: string;
  specialRequests?: string;
  noticePeriodDays?: number;
}

export interface Booking {
  id: string;
  matchId?: string;
  centreId: string;
  doctorId: string;
  centre: HealthcareCentre;
  doctor: Doctor;
  startDate: string;
  endDate?: string;
  rentalPeriod: RentalPeriod;
  days: DayOfWeek[];
  sessionStart: string;
  sessionEnd: string;
  sessionsPerDay: number;
  agreedRate: number;
  securityDeposit?: number;
  paymentTerms?: string;
  specialRequests?: string;
  status: BookingStatus;
  confirmedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  noticePeriodDays: number;
  timeline: BookingTimelineEvent[];
  createdAt: string;
}

export interface BookingTimelineEvent {
  id: string;
  event: string;
  description: string;
  actorRole: string;
  createdAt: string;
}
