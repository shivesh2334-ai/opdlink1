import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding OPDLink database…');

  // Clean slate
  await prisma.bookingTimeline.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.match.deleteMany();
  await prisma.doctorAvailability.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.facility.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // ── Facility users ───────────────────────────────────────────────────────
  const u1 = await prisma.user.create({ data: { name: 'Medicity Admin', email: 'admin@medicity.in', role: 'FACILITY_MANAGER' } });
  const u2 = await prisma.user.create({ data: { name: 'Apollo NH Admin', email: 'admin@apollonh.in', role: 'FACILITY_MANAGER' } });
  const u3 = await prisma.user.create({ data: { name: 'HealthFirst Admin', email: 'admin@healthfirst.in', role: 'FACILITY_MANAGER' } });
  const u4 = await prisma.user.create({ data: { name: 'Metro Hospital Admin', email: 'admin@metrohospital.in', role: 'FACILITY_MANAGER' } });

  // ── Facilities ───────────────────────────────────────────────────────────
  const f1 = await prisma.facility.create({
    data: {
      userId: u1.id,
      name: 'Medicity Polyclinic',
      type: 'POLYCLINIC',
      registrationNo: 'DH-2019-4521',
      description: 'Premium multi-specialty polyclinic with modern facilities in Dwarka.',
      address: 'Plot 14, Sector 12, Dwarka',
      locality: 'Dwarka',
      city: 'New Delhi',
      district: 'South West Delhi',
      state: 'Delhi',
      pincode: '110075',
      latitude: 28.5921,
      longitude: 77.0460,
      phone: '9876543210',
      contactName: 'Rajiv Sharma',
      email: 'rajiv@medicity.in',
      openingTime: '09:00',
      closingTime: '21:00',
      operatingDays: ['MON','TUE','WED','THU','FRI','SAT'],
      dailyRate: 2500,
      monthlyRate: 35000,
      rentalPeriods: ['DAILY','MONTHLY'],
      serviceTypes: ['OPD','HEALTH_CAMP'],
      specialties: ['CARDIOLOGY','GENERAL_MEDICINE','ENDOCRINOLOGY','DIABETOLOGY'],
      amenities: ['ECG Machine','Echo/USG','AC Consultation Room','Receptionist','Parking','EMR System'],
      totalRooms: 6,
      availableRooms: 4,
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  const f2 = await prisma.facility.create({
    data: {
      userId: u2.id,
      name: 'Apollo Nursing Home OPD',
      type: 'OPD_NURSING_HOME',
      registrationNo: 'DH-2016-2211',
      description: 'Well-established nursing home with dedicated OPD block.',
      address: '7A Ring Road, Lajpat Nagar',
      locality: 'Lajpat Nagar',
      city: 'New Delhi',
      district: 'South Delhi',
      state: 'Delhi',
      pincode: '110024',
      latitude: 28.5670,
      longitude: 77.2390,
      phone: '9123456789',
      contactName: 'Sunita Mehra',
      email: 'sunita@apollonh.in',
      openingTime: '10:00',
      closingTime: '20:00',
      operatingDays: ['MON','WED','FRI','SAT'],
      hourlyRate: 800,
      dailyRate: 4000,
      rentalPeriods: ['HOURLY','DAILY'],
      serviceTypes: ['OPD'],
      specialties: ['CARDIOLOGY','ORTHOPAEDICS','GYNAECOLOGY','PAEDIATRICS'],
      amenities: ['ECG Machine','Nursing Staff','Waiting Area','Billing Counter','CCTV'],
      totalRooms: 3,
      availableRooms: 2,
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  const f3 = await prisma.facility.create({
    data: {
      userId: u3.id,
      name: 'HealthFirst Single Clinic',
      type: 'SINGLE_CLINIC',
      description: 'Modern single-specialty clinic with fully equipped consultation room.',
      address: 'B-12, Green Park Extension',
      locality: 'Green Park',
      city: 'New Delhi',
      district: 'South Delhi',
      state: 'Delhi',
      pincode: '110016',
      latitude: 28.5594,
      longitude: 77.2061,
      phone: '9988776655',
      contactName: 'Priya Nair',
      email: 'priya@healthfirst.in',
      openingTime: '11:00',
      closingTime: '19:00',
      operatingDays: ['TUE','THU','SAT','SUN'],
      hourlyRate: 600,
      dailyRate: 3000,
      monthlyRate: 28000,
      rentalPeriods: ['HOURLY','DAILY','MONTHLY'],
      serviceTypes: ['OPD'],
      specialties: ['DERMATOLOGY','GENERAL_MEDICINE','AESTHETIC_MEDICINE'],
      amenities: ['AC Consultation Room','Waiting Area','Pharmacy','Parking'],
      totalRooms: 1,
      availableRooms: 1,
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  await prisma.facility.create({
    data: {
      userId: u4.id,
      name: 'Metro Multi-Specialty Hospital OPD',
      type: 'HOSPITAL_OPD',
      registrationNo: 'DH-HOSP-2012-009',
      description: 'Full-service multi-specialty hospital with 200 beds and comprehensive OPD services.',
      address: 'Plot 5-A, Sector 19, Dwarka',
      locality: 'Dwarka',
      city: 'New Delhi',
      district: 'South West Delhi',
      state: 'Delhi',
      pincode: '110075',
      latitude: 28.5780,
      longitude: 77.0601,
      phone: '9001122334',
      contactName: 'Metro Admin',
      email: 'opd@metrohospital.in',
      openingTime: '07:00',
      closingTime: '22:00',
      operatingDays: ['MON','TUE','WED','THU','FRI','SAT','SUN'],
      hourlyRate: 1200,
      dailyRate: 6000,
      monthlyRate: 85000,
      rentalPeriods: ['HOURLY','DAILY','MONTHLY'],
      serviceTypes: ['OPD','HEALTH_CAMP','TELEMEDICINE'],
      specialties: ['CARDIOLOGY','NEUROLOGY','ONCOLOGY','ORTHOPAEDICS','NEPHROLOGY','PULMONOLOGY'],
      amenities: ['Advanced Diagnostics','Pharmacy','Parking','Cafeteria','Lab','Radiology','ICU Backup'],
      totalRooms: 20,
      availableRooms: 8,
      percentageOfFee: 25,
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  // ── Doctor users ─────────────────────────────────────────────────────────
  const du1 = await prisma.user.create({ data: { name: 'Dr. Raj Kumar', email: 'dr.rajkumar@opdlink.in', role: 'DOCTOR' } });
  const du2 = await prisma.user.create({ data: { name: 'Dr. Priya Sharma', email: 'dr.priyasharma@opdlink.in', role: 'DOCTOR' } });
  const du3 = await prisma.user.create({ data: { name: 'Dr. Arun Mehta', email: 'dr.arunmehta@opdlink.in', role: 'DOCTOR' } });

  // ── Doctors ──────────────────────────────────────────────────────────────
  const d1 = await prisma.doctor.create({
    data: {
      userId: du1.id,
      salutation: 'Dr.',
      name: 'Raj Kumar',
      registrationNo: 'DMC-2008-45231',
      qualifications: ['MBBS','MD','DM','FACC'],
      speciality: 'CARDIOLOGY',
      yearsExperience: 15,
      bio: 'Senior Cardiologist with 15 years experience. Expertise in echocardiography and preventive cardiology.',
      city: 'New Delhi',
      district: 'South West Delhi',
      state: 'Delhi',
      pincode: '110078',
      latitude: 28.5945,
      longitude: 77.0490,
      phone: '9811234567',
      email: 'dr.rajkumar@gmail.com',
      preferredTypes: ['POLYCLINIC','OPD_NURSING_HOME','SINGLE_CLINIC'],
      serviceTypes: ['OPD','HEALTH_CAMP'],
      expectedHourlyRate: 500,
      expectedDailyRate: 3000,
      preferredRental: 'HOURLY',
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  // Dr. Raj: 12-1 PM every weekday + Saturday
  await prisma.doctorAvailability.createMany({
    data: ['MON','TUE','WED','THU','FRI','SAT'].map(day => ({
      doctorId: d1.id,
      dayOfWeek: day as any,
      startTime: '12:00',
      endTime: '13:00',
    })),
  });

  const d2 = await prisma.doctor.create({
    data: {
      userId: du2.id,
      salutation: 'Dr.',
      name: 'Priya Sharma',
      registrationNo: 'DMC-2012-67890',
      qualifications: ['MBBS','MD (Paediatrics)','Fellowship in Neonatology'],
      speciality: 'PAEDIATRICS',
      yearsExperience: 10,
      bio: 'Paediatrician with expertise in newborn care and adolescent health.',
      city: 'New Delhi',
      district: 'South Delhi',
      state: 'Delhi',
      pincode: '110016',
      latitude: 28.5620,
      longitude: 77.2080,
      phone: '9812345678',
      email: 'dr.priyasharma@gmail.com',
      preferredTypes: ['POLYCLINIC','SINGLE_CLINIC'],
      serviceTypes: ['OPD','HEALTH_CAMP'],
      expectedHourlyRate: 400,
      expectedDailyRate: 2500,
      preferredRental: 'DAILY',
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  await prisma.doctorAvailability.createMany({
    data: [
      { doctorId: d2.id, dayOfWeek: 'MON' as any, startTime: '10:00', endTime: '13:00' },
      { doctorId: d2.id, dayOfWeek: 'WED' as any, startTime: '10:00', endTime: '13:00' },
      { doctorId: d2.id, dayOfWeek: 'FRI' as any, startTime: '10:00', endTime: '13:00' },
      { doctorId: d2.id, dayOfWeek: 'SAT' as any, startTime: '09:00', endTime: '14:00' },
    ],
  });

  const d3 = await prisma.doctor.create({
    data: {
      userId: du3.id,
      salutation: 'Dr.',
      name: 'Arun Mehta',
      registrationNo: 'DMC-2005-12345',
      qualifications: ['MBBS','MS (Orthopaedics)','Fellowship Sports Medicine'],
      speciality: 'ORTHOPAEDICS',
      yearsExperience: 18,
      bio: 'Orthopaedic surgeon specialising in knee and hip replacements and sports injuries.',
      city: 'New Delhi',
      district: 'South Delhi',
      state: 'Delhi',
      pincode: '110024',
      latitude: 28.5680,
      longitude: 77.2400,
      phone: '9898765432',
      email: 'dr.arunmehta@gmail.com',
      preferredTypes: ['OPD_NURSING_HOME','HOSPITAL_OPD'],
      serviceTypes: ['OPD'],
      expectedHourlyRate: 900,
      expectedDailyRate: 5000,
      preferredRental: 'DAILY',
      verificationStatus: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  await prisma.doctorAvailability.createMany({
    data: [
      { doctorId: d3.id, dayOfWeek: 'MON' as any, startTime: '11:00', endTime: '14:00' },
      { doctorId: d3.id, dayOfWeek: 'WED' as any, startTime: '11:00', endTime: '14:00' },
      { doctorId: d3.id, dayOfWeek: 'SAT' as any, startTime: '10:00', endTime: '15:00' },
    ],
  });

  // ── Seeded match: Dr. Raj Kumar ↔ Medicity Polyclinic (score 92) ─────────
  const match1 = await prisma.match.create({
    data: {
      facilityId: f1.id,
      doctorId: d1.id,
      overallScore: 92,
      locationScore: 25,
      timingScore: 24,
      financialScore: 20,
      specialtyScore: 15,
      rentalScore: 5,
      serviceScore: 3,
      matchReasons: [
        'Both located in Dwarka — excellent proximity',
        'Doctor 12–1 PM slot falls within clinic hours 9 AM–9 PM',
        'Clinic offers ₹2500/day; doctor expects ₹3000/day — within 17% (minor negotiation)',
        'Clinic has dedicated Cardiology chamber with ECG equipment',
        'Both offer OPD and Health Camp services',
      ],
      concerns: ['Minor rent gap — recommend daily rate negotiation'],
      aiSummary: 'Excellent geographic and specialty match — both in Dwarka with a dedicated cardiology setup. Minor rent negotiation expected but overall a strong fit.',
      status: 'SUGGESTED',
    },
  });

  // ── Seeded booking for the above match (demo flow) ───────────────────────
  const bookingStart = new Date();
  bookingStart.setDate(bookingStart.getDate() + 7); // starts next week

  const booking = await prisma.booking.create({
    data: {
      matchId: match1.id,
      facilityId: f1.id,
      doctorId: d1.id,
      startDate: bookingStart,
      rentalPeriod: 'DAILY',
      days: ['MON','TUE','WED','THU','FRI','SAT'],
      sessionStart: '12:00',
      sessionEnd: '13:00',
      sessionsPerDay: 1,
      agreedRate: 2800,
      securityDeposit: 5600,
      paymentTerms: 'Monthly advance by 1st of each month',
      status: 'CONFIRMED',
      confirmedAt: new Date(),
      specialRequests: 'Require ECG machine access during slot',
      noticePeriodDays: 15,
    },
  });

  await prisma.bookingTimeline.createMany({
    data: [
      { bookingId: booking.id, event: 'BOOKING_CREATED', description: 'Booking request submitted by doctor', actorRole: 'DOCTOR' },
      { bookingId: booking.id, event: 'CONFIRMED', description: 'Booking confirmed by facility — Medicity Polyclinic', actorRole: 'FACILITY' },
    ],
  });

  console.log('✅ Seed complete!');
  console.log('   4 facilities · 3 doctors · 1 confirmed match · 1 booking');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async e => { console.error(e); await prisma.$disconnect(); process.exit(1); });
