export function calculateAge(birthDateString: string): number {
  if (!birthDateString) return 0;
  const today = new Date("2026-05-29"); // Target current context date (May 29, 2026)
  const birthDate = new Date(birthDateString);
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export function formatLocalDateString(dateString: string): string {
  if (!dateString) return "";
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;
  const year = parts[0];
  const monthIdx = parseInt(parts[1]) - 1;
  const day = parts[2];
  
  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  
  return `${day} de ${months[monthIdx] || parts[1]}, ${year}`;
}

export function getExerciseFallbackImage(exerciseName: string): string {
  const name = (exerciseName || "").toLowerCase();
  if (
    name.includes("pierna") ||
    name.includes("sentadilla") ||
    name.includes("glúteo") ||
    name.includes("búlgara") ||
    name.includes("isquio") ||
    name.includes("piso") ||
    name.includes("pantorrilla") ||
    name.includes("adducción") ||
    name.includes("abducción") ||
    name.includes("femoral") ||
    name.includes("quads") ||
    name.includes("zancada")
  ) {
    // Legs
    return "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=150&q=80";
  }
  if (
    name.includes("pecho") ||
    name.includes("brazo") ||
    name.includes("biceps") ||
    name.includes("bíceps") ||
    name.includes("tríceps") ||
    name.includes("triceps") ||
    name.includes("hombro") ||
    name.includes("pecho") ||
    name.includes("remo") ||
    name.includes("jalón") ||
    name.includes("pullover") ||
    name.includes("espalda") ||
    name.includes("mancuerna")
  ) {
    // Arms/Upper Body
    return "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=150&q=80";
  }
  if (
    name.includes("abdomen") ||
    name.includes("core") ||
    name.includes("plancha") ||
    name.includes("crunch") ||
    name.includes("oblicuo") ||
    name.includes("lumbar")
  ) {
    // Abs / Core
    return "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=150&q=80";
  }
  // Generic beautiful high-contrast gym fallback
  return "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=150&q=80";
}
