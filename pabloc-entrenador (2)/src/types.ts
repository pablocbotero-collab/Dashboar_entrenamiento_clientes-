export interface Client {
  id: string;
  name: string;
  birthDate?: string; // YYYY-MM-DD
  age: number;        // Easily editable age
  weight: number;     // kg
  height: number;     // cm
  gym: string;
  injuries: string;
  avatar: string;
  active: boolean;
}

export interface Exercise {
  block: string;
  sets: number;
  reps: number;
  unit: string;
  name: string;
  notes: string;
  img: string; // URL for exercise image/GIF
  weights: string[]; // recorded weights for each set, e.g. ["10", "15", ""]
}

export interface DayPlan {
  title: string;
  subtitle: string;
  exercises: Exercise[];
}

export interface PeriodPlan {
  days: DayPlan[];
}

export interface ClientPlans {
  [periodKey: string]: PeriodPlan; // periodKey e.g. "2026-6"
}

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  kg: number;
  note: string;
}

export interface HistoryEntry {
  period: string; // e.g. "2026-6"
  day: number;    // day index
  dayTitle: string;
  date: string;   // local formatted date
  data: DayPlan;  // a deep copy of the day plan containing weights recorded
}

// Preset exercise helper to make choosing and adding exercise images incredibly easy
export interface ExercisePreset {
  name: string;
  category: 'Pierna' | 'Brazo' | 'Abdomen' | 'Core' | 'Otro';
  img: string;
  notes: string;
}
