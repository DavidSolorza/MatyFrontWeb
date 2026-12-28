export type TrafficLight = 'VERDE' | 'AMARILLO' | 'ROJO';
export type TrackingMode = 'DISCRETE' | 'INSULIN_PEN' | 'DROP_BOTTLE' | 'CONTAINER_ONLY';

export interface MedicationScheduleSummary {
  id: string;
  timeOfDay: string;
  doseQuantity: number;
  isActive: boolean;
}

export interface Medication {
  id: string;
  name: string;
  dosageText: string;
  stockCurrent: number;
  stockMinAlert: number;
  unitType: string;
  trackingMode?: TrackingMode;
  containerCapacity?: number | null;
  primingUnits?: number;
  inUseMaxDays?: number | null;
  openedAt?: string | null;
  isActive: boolean;
  notes: string;
  daysRemaining: number | null;
  trafficLight: TrafficLight;
  schedules?: MedicationScheduleSummary[];
}

export interface DoseLog {
  id: string;
  medicationId: string;
  scheduleId: string | null;
  takenAt: string;
  quantityTaken: number;
  status: 'TAKEN' | 'SKIPPED';
  notes: string;
}

export interface MedicalDocument {
  id: string;
  title: string;
  category: 'FORMULA' | 'ORDEN' | 'EXAMEN' | 'OTRO';
  doctorName: string;
  issueDate: string;
}

export interface Appointment {
  id: string;
  type: 'CITA_MEDICA' | 'RECLAMO_MEDICAMENTO';
  title: string;
  scheduledAt: string;
  location: string;
  notes: string;
  status: 'PENDING' | 'DONE' | 'CANCELLED';
}

export interface DailyReminder {
  id: string;
  title: string;
  message: string;
  timeOfDay: string;
  reminderDate?: string | null;
  isActive: boolean;
}

export interface EvolutionNote {
  id: string;
  mood: string;
  sleepQuality: string;
  symptoms: string;
  content: string;
  recordedAt: string;
}

export interface AbuelaSyncPayload {
  syncedAt: string;
  schedules: {
    scheduleId: string;
    medicationId: string;
    medicationName: string;
    dosageText: string;
    unitType: string;
    timeOfDay: string;
    doseQuantity: number;
  }[];
  dailyReminders: DailyReminder[];
  todayAppointments: Appointment[];
}
