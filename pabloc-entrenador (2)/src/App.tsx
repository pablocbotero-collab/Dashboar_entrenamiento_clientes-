import React, { useState, useEffect } from "react";
import {
  Client,
  Exercise,
  DayPlan,
  PeriodPlan,
  ClientPlans,
  WeightEntry,
  HistoryEntry,
} from "./types";
import { formatLocalDateString, getExerciseFallbackImage } from "./utils";
import ClientModal from "./components/ClientModal";
import ExerciseModal from "./components/ExerciseModal";
import WeightModal from "./components/WeightModal";
import { WeightLineChart, VolumeBarChart } from "./components/MutedCharts";
import {
  LayoutGrid,
  Users,
  Dumbbell,
  LineChart as LineChartIcon,
  Settings,
  History,
  MapPin,
  Calendar,
  AlertTriangle,
  Plus,
  Edit2,
  Trash2,
  Printer,
  CalendarDays,
  Activity,
  Award,
  ChevronRight,
  Sparkles,
  Lock,
  Unlock,
  X,
} from "lucide-react";

// Default pre-populated list
const DEFAULT_CLIENTS: Client[] = [
  {
    id: "gloria",
    name: "Gloria Gallego",
    birthDate: "1968-04-18", // YYYY-MM-DD
    age: 58,
    weight: 51.2,
    height: 146,
    gym: "Planet Fitness · Boston, USA",
    injuries: "Fractura dedo pie derecho (mayo 2026). Dolor leve en muñeca derecha.",
    avatar: "GG",
    active: true,
  },
];

const DEFAULT_WEIGHT_LOG: WeightEntry[] = [
  { date: "2026-05-01", kg: 52.1, note: "Inicio del programa de entrenamiento" },
  { date: "2026-06-01", kg: 51.2, note: "Control fin de mayo" },
];

const DEFAULT_GLORIA_PLAN: DayPlan[] = [
  {
    title: "DÍA 1: PIERNA",
    subtitle: "Énfasis Cuádriceps y Glúteo",
    exercises: [
      {
        block: "A",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Prensa de Pierna (Pies altos)",
        notes: "Garantizar rango completo de flexión de rodilla sin levantar la cadera.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/leg-press.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "A",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Extensión de Pierna (Máquina)",
        notes: "Sostener 1 segundo arriba para máxima contracción de cuádriceps.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/leg-extension.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "B",
        sets: 3,
        reps: 12,
        unit: "Reps",
        name: "Sentadilla en Máquina Smith",
        notes: "Carga en talones, bajar con la espalda recta y controlada.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/08/smith-machine-squat.gif",
        weights: ["", "", ""],
      },
      {
        block: "B",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Sentadilla Isométrica contra pared",
        notes: "Pies al ancho de hombros, empujar espalda firmemente contra la pared.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/10/wall-sit-exercise.gif",
        weights: ["", "", ""],
      },
      {
        block: "C",
        sets: 3,
        reps: 20,
        unit: "Reps",
        name: "Abducción de Cadera (Máquina)",
        notes: "Inclinar ligeramente el torso hacia adelante para activar más el glúteo medio.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/seated-hip-abduction.gif",
        weights: ["", "", ""],
      },
      {
        block: "C",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Aducción de Cadera (Máquina)",
        notes: "Cerrar controladamente sintiendo el esfuerzo en la cara interna del muslo.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/seated-hip-adduction.gif",
        weights: ["", "", ""],
      },
      {
        block: "D",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Patada de Glúteo en Polea",
        notes: "Usar tobillera. Mantener torso firme sin arquear la espalda baja.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/11/cable-glute-kickback.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "D",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Puente de Glúteo en el Piso",
        notes: "Foco en contracción de glúteos arriba, mantener cabeza alineada.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/06/glute-bridge.gif",
        weights: ["", "", ""],
      },
    ],
  },
  {
    title: "DÍA 2: BRAZO",
    subtitle: "Tren Superior — Cuidado de Agarre",
    exercises: [
      {
        block: "A",
        sets: 4,
        reps: 12,
        unit: "Reps",
        name: "Jalón al Pecho",
        notes: "⚠️ Usar straps mano derecha para reducir tensión de agarre.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/lat-pulldown.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "A",
        sets: 4,
        reps: 12,
        unit: "Reps",
        name: "Pullover en Polea Alta",
        notes: "Palmas de las manos abiertas para menor estrés articular.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2023/03/cable-pullover.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "B",
        sets: 4,
        reps: 12,
        unit: "Reps",
        name: "Remo Sentado en Máquina",
        notes: "Apoyo cómodo en el pecho, jalar llevando los codos hacia atrás.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/seated-cable-row.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "B",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Press de Pecho en Máquina",
        notes: "Regular asiento para que las manos coincidan con la línea del pecho.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/chest-press-machine.gif",
        weights: ["", "", ""],
      },
      {
        block: "C",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Elevaciones Laterales",
        notes: "Considerar tobillera en muñeca si hay incomodidad al sostener peso.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/dumbbell-lateral-raise.gif",
        weights: ["", "", ""],
      },
      {
        block: "C",
        sets: 3,
        reps: 12,
        unit: "Reps",
        name: "Press de Hombro en Máquina",
        notes: "Movimiento controlado en máquina guiada.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/machine-shoulder-press.gif",
        weights: ["", "", ""],
      },
      {
        block: "D",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Extensión de Tríceps en Polea",
        notes: "Codos fijos pegados al torso, abrir la soga de forma controlada.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/cable-triceps-pushdown.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "D",
        sets: 4,
        reps: 12,
        unit: "Reps",
        name: "Curl de Bíceps en Polea",
        notes: "Movimiento controlado controlando al máximo la bajada.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/05/cable-bicep-curl.gif",
        weights: ["", "", "", ""],
      },
    ],
  },
  {
    title: "DÍA 3: CORE Y PIERNA",
    subtitle: "Core y Cadena Posterior",
    exercises: [
      {
        block: "A",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Curl Isquiotibiales Sentado",
        notes: "Ajustar bien la almohadilla superior sobre los muslos.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/seated-leg-curl.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "A",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Curl Isquiotibiales Acostado",
        notes: "Mantener la cadera inmóvil presionando hacia el banco.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2021/12/lying-leg-curl.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "B",
        sets: 4,
        reps: 30,
        unit: "Seg",
        name: "Plancha sobre Antebrazos",
        notes: "Sostener abdomen plano y firme, excelente alineación cervical.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/forearm-plank.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "B",
        sets: 4,
        reps: 20,
        unit: "Reps",
        name: "Crunch Abdominal en Colchoneta",
        notes: "Movimiento corto y enfocado sin jalar del cuello o cabeza.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/crunches.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "C",
        sets: 4,
        reps: 12,
        unit: "Reps",
        name: "Hip Thrust en Máquina",
        notes: "Contraer fuertemente glúteos al subir sosteniendo 2 segundos.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/05/hip-thrust.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "C",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Elevación de Piernas Acostada",
        notes: "Mantener la espalda baja pegada a la colchoneta al descender.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/lying-leg-raise.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "D",
        sets: 3,
        reps: 20,
        unit: "Reps",
        name: "Giros Rusos (Russian Twists)",
        notes: "Girar hombros de lado a lado levantando ligeramente los talones del piso.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/russian-twist.gif",
        weights: ["", "", ""],
      },
      {
        block: "D",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Extensión Lumbar Banco Romano",
        notes: "Controlar bajada y subir hasta alinear neutro con tronco.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/back-extension.gif",
        weights: ["", "", ""],
      },
    ],
  },
  {
    title: "DÍA 4: PIERNA 2",
    subtitle: "Fuerza General Controlada",
    exercises: [
      {
        block: "A",
        sets: 3,
        reps: 12,
        unit: "Reps",
        name: "Prensa de Pierna Inclinada",
        notes: "Utilizar peso controlable, rango amplio de movimiento.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/leg-press.gif",
        weights: ["", "", ""],
      },
      {
        block: "A",
        sets: 3,
        reps: 12,
        unit: "Reps",
        name: "Prensa Unilateral",
        notes: "⚠️ Foco de fortalecimiento específico sobre rodilla izquierda.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/leg-press.gif",
        weights: ["", "", ""],
      },
      {
        block: "B",
        sets: 3,
        reps: 10,
        unit: "Reps",
        name: "Sentadilla Búlgara en Smith",
        notes: "Mantener rodilla frontal alineada con la punta del pie, talón firme.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/08/smith-machine-bulgarian-split-squat.gif",
        weights: ["", "", ""],
      },
      {
        block: "B",
        sets: 3,
        reps: 12,
        unit: "Reps",
        name: "Peso Muerto Rumano en Smith",
        notes: "⚠️ Utilizar straps. Cadera hacia atrás sintiendo estirar isquiotibiales.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/09/smith-machine-romanian-deadlift.gif",
        weights: ["", "", ""],
      },
      {
        block: "C",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Patada de Glúteo en Máquina",
        notes: "Seguro arriba, apretar glúteos e inclinar torso de apoyo.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/04/machine-glute-kickback.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "C",
        sets: 4,
        reps: 15,
        unit: "Reps",
        name: "Abducción de Cadera Sentada",
        notes: "Rango máximo de apertura sintiendo glúteos trabajar.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/seated-hip-abduction.gif",
        weights: ["", "", "", ""],
      },
      {
        block: "D",
        sets: 3,
        reps: 15,
        unit: "Reps",
        name: "Puente de Glúteo Unipodal",
        notes: "⚠️ Apoyo de pie izquierdo, empujar hacia arriba de forma explosiva.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/11/single-leg-glute-bridge.gif",
        weights: ["", "", ""],
      },
      {
        block: "D",
        sets: 3,
        reps: 20,
        unit: "Reps",
        name: "Crunch Oblicuo en Colchoneta",
        notes: "Codo de forma diagonal hacia rodilla contraria sin tirones bruscos.",
        img: "https://www.inspireusafoundation.org/wp-content/uploads/2022/01/oblique-crunch.gif",
        weights: ["", "", ""],
      },
    ],
  },
];

export default function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [isCoachUnlocked, setIsCoachUnlocked] = useState(() => {
    return sessionStorage.getItem("pce_coach_unlocked") === "true";
  });
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [pendingView, setPendingView] = useState<string | null>(null);

  const handleViewChange = (view: string) => {
    if (view === "clients" || view === "trainer" || view === "history") {
      if (!isCoachUnlocked) {
        setPendingView(view);
        setPasswordInput("");
        setPasswordError(false);
        setIsPasswordModalOpen(true);
        return;
      }
    }
    setCurrentView(view);
  };

  const handleVerifyPassword = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = passwordInput.trim().replace(/[\s,.-]+/g, "").toLowerCase();
    if (clean === "1234" || clean === "unodostrescuatro") {
      setIsCoachUnlocked(true);
      sessionStorage.setItem("pce_coach_unlocked", "true");
      setIsPasswordModalOpen(false);
      setPasswordError(false);
      if (pendingView) {
        setCurrentView(pendingView);
        setPendingView(null);
      }
    } else {
      setPasswordError(true);
    }
  };

  const [currentDay, setCurrentDay] = useState(0);
  const [trainerDay, setTrainerDay] = useState(0);
  const [currentClient, setCurrentClient] = useState("gloria");
  const [currentMonth, setCurrentMonth] = useState(6); // Junio
  const [currentYear, setCurrentYear] = useState(2026);
  const [weightChartRange, setWeightChartRange] = useState("all");
  const [volChartMode, setVolChartMode] = useState("monthly");

  // Models visibility list
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [editingExIndex, setEditingExIndex] = useState<number | null>(null);

  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);

  // Core Data State
  const [clients, setClients] = useState<Client[]>(DEFAULT_CLIENTS);
  const [weightLog, setWeightLog] = useState<WeightEntry[]>(DEFAULT_WEIGHT_LOG);
  const [plans, setPlans] = useState<ClientPlans>({
    gloria: {
      days: DEFAULT_GLORIA_PLAN,
    },
  });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeLightboxImg, setActiveLightboxImg] = useState<{ src: string; name: string } | null>(null);

  // LocalStorage Loading
  useEffect(() => {
    try {
      const stored = localStorage.getItem("pce_v3_state");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.clients) setClients(parsed.clients);
        if (parsed.weightLog) setWeightLog(parsed.weightLog);
        if (parsed.plans) setPlans(parsed.plans);
        if (parsed.history) setHistory(parsed.history);
      }
    } catch (e) {
      console.error("Error reading LocalStorage", e);
    }
  }, []);

  // Save State
  const saveState = (
    updatedClients: Client[],
    updatedWeightLog: WeightEntry[],
    updatedPlans: ClientPlans,
    updatedHistory: HistoryEntry[]
  ) => {
    try {
      const stateToSave = {
        clients: updatedClients,
        weightLog: updatedWeightLog,
        plans: updatedPlans,
        history: updatedHistory,
      };
      localStorage.setItem("pce_v3_state", JSON.stringify(stateToSave));
    } catch (e) {
      console.error("Failed to persist state", e);
    }
  };

  const getActiveClient = (): Client => {
    return clients.find((c) => c.id === currentClient) || DEFAULT_CLIENTS[0];
  };

  const getPlanForClient = (clientId: string): DayPlan[] => {
    if (!plans[clientId]) {
      // Lazy clone Default Gloria Plan for new users with empty logging weights
      const cloned: DayPlan[] = JSON.parse(JSON.stringify(DEFAULT_GLORIA_PLAN));
      cloned.forEach((day) =>
        day.exercises.forEach((ex) => (ex.weights = Array(ex.sets).fill("")))
      );
      return cloned;
    }
    return plans[clientId].days;
  };

  // Switch Selected Client
  const handleSelectClient = (clientId: string) => {
    setCurrentClient(clientId);
    setCurrentDay(0);
    setTrainerDay(0);
  };

  // Save weight Log
  const handleSaveWeight = (entry: WeightEntry) => {
    const updated = [...weightLog, entry].sort((a, b) => a.date.localeCompare(b.date));
    setWeightLog(updated);

    // Save active weight inside client profile if it is the latest
    const updatedClients = clients.map((c) => {
      if (c.id === currentClient) {
        return { ...c, weight: entry.kg };
      }
      return c;
    });
    setClients(updatedClients);

    saveState(updatedClients, updated, plans, history);
  };

  // Client add or update
  const handleSaveClient = (client: Client) => {
    const exists = clients.some((c) => c.id === client.id);
    let updated: Client[];
    if (exists) {
      updated = clients.map((c) => (c.id === client.id ? client : c));
    } else {
      updated = [...clients, client];
    }
    setClients(updated);

    // If new profile, pre-create empty template for them
    const updatedPlans = { ...plans };
    if (!updatedPlans[client.id]) {
      const cloned: DayPlan[] = JSON.parse(JSON.stringify(DEFAULT_GLORIA_PLAN));
      cloned.forEach((day) =>
        day.exercises.forEach((ex) => (ex.weights = Array(ex.sets).fill("")))
      );
      updatedPlans[client.id] = { days: cloned };
    }
    setPlans(updatedPlans);

    saveState(updated, weightLog, updatedPlans, history);
    setCurrentClient(client.id);
  };

  // Delete exercise
  const handleDeleteExercise = (dayIdx: number, exIdx: number) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar este ejercicio de la rutina?")) return;
    const clientPlan = getPlanForClient(currentClient);
    const updatedDays = [...clientPlan];
    updatedDays[dayIdx].exercises.splice(exIdx, 1);

    const updatedPlans = {
      ...plans,
      [currentClient]: { days: updatedDays },
    };
    setPlans(updatedPlans);
    saveState(clients, weightLog, updatedPlans, history);
  };

  // Save exercise
  const handleSaveExercise = (
    destDayIndex: number,
    exercise: Exercise,
    exIdx: number | null
  ) => {
    const clientPlan = getPlanForClient(currentClient);
    const updatedDays = JSON.parse(JSON.stringify(clientPlan)) as DayPlan[];

    if (exIdx !== null) {
      // Update existing
      // If we swapped target days, remove from source and push to target
      if (destDayIndex !== trainerDay) {
        updatedDays[trainerDay].exercises.splice(exIdx, 1);
        updatedDays[destDayIndex].exercises.push(exercise);
      } else {
        updatedDays[trainerDay].exercises[exIdx] = exercise;
      }
    } else {
      // Add new
      updatedDays[destDayIndex].exercises.push(exercise);
    }

    const updatedPlans = {
      ...plans,
      [currentClient]: { days: updatedDays },
    };
    setPlans(updatedPlans);
    saveState(clients, weightLog, updatedPlans, history);
  };

  // Log series weights
  const handleUpdateWeightInput = (
    dayIndex: number,
    exIndex: number,
    setIndex: number,
    val: string
  ) => {
    const clientPlan = getPlanForClient(currentClient);
    const updatedDays = JSON.parse(JSON.stringify(clientPlan)) as DayPlan[];
    updatedDays[dayIndex].exercises[exIndex].weights[setIndex] = val;

    const updatedPlans = {
      ...plans,
      [currentClient]: { days: updatedDays },
    };
    setPlans(updatedPlans);
    // Don't auto-persist to LocalStorage on every keystroke to keep it fast, but save on blur or on confirmation button
  };

  // Save all current weights on screen & record in historical logs
  const handleSaveAllWeights = () => {
    const clientPlan = getPlanForClient(currentClient);
    const currentDayPlan = clientPlan[currentDay];

    const updatedPlans = {
      ...plans,
      [currentClient]: { days: clientPlan },
    };
    setPlans(updatedPlans);

    // Log historical completion if at least one weight is recorded
    const rawPeriodKey = `${currentYear}-${currentMonth}`;
    const hasAnyRecordedWeight = currentDayPlan.exercises.some((e) =>
      e.weights.some((w) => w && w.trim() !== "")
    );

    let updatedHistory = [...history];
    if (hasAnyRecordedWeight) {
      const matchIndex = history.findIndex(
        (h) => h.period === rawPeriodKey && h.day === currentDay && h.dayTitle === currentDayPlan.title
      );

      const logEntry: HistoryEntry = {
        period: rawPeriodKey,
        day: currentDay,
        dayTitle: currentDayPlan.title,
        date: new Date().toLocaleDateString("es-CO", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
        data: JSON.parse(JSON.stringify(currentDayPlan)),
      };

      if (matchIndex >= 0) {
        updatedHistory[matchIndex] = logEntry;
      } else {
        updatedHistory = [logEntry, ...updatedHistory];
      }
      setHistory(updatedHistory);
    }

    saveState(clients, weightLog, updatedPlans, updatedHistory);
    alert("💪 ¡Pesos del día guardados con éxito en la rutina e historial de progreso!");
  };

  const handlePrintDayRoutine = () => {
    const activeClientInfo = getActiveClient();
    const clientPlan = getPlanForClient(currentClient);
    const day = clientPlan[currentDay];
    const printWindow = window.open("", "_blank", "width=900,height=650");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>PabloCEntrenador — Impresión de Rutina</title>
        <style>
          body { font-family: 'DM Sans', -apple-system, sans-serif; padding: 30px; color: #111; background: #fff; }
          h1 { font-size: 22px; margin-bottom: 4px; font-weight: 700; color: #000; text-transform: uppercase; }
          .meta-header { font-size: 13px; color: #555; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th { background: #111; color: #fff; padding: 10px; font-size: 11px; text-transform: uppercase; text-align: left; }
          td { padding: 12px 10px; border-bottom: 1px solid #ddd; font-size: 12.5px; vertical-align: middle; }
          .b-badge { display: inline-block; width: 22px; height: 22px; background: #eafe1c; color: #000; font-weight: bold; text-align: center; line-height: 22px; border-radius: 4px; }
          img { width: 80px; height: 80px; border-radius: 8px; object-fit: cover; border: 1px solid #ddd; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
          .notes { font-size: 11px; color: #666; font-style: italic; max-width: 200px; }
          .weights-col { font-weight: bold; font-family: monospace; font-size: 13px; text-align: center; background: #fafafa; }
        </style>
        <script>
          function handleImageError(imgElem, exerciseName) {
            const name = (exerciseName || "").toLowerCase();
            let fallback = "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=150&q=80";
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
              fallback = "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=150&q=80";
            } else if (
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
              fallback = "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=150&q=80";
            } else if (
              name.includes("abdomen") ||
              name.includes("core") ||
              name.includes("plancha") ||
              name.includes("crunch") ||
              name.includes("oblicuo") ||
              name.includes("lumbar")
            ) {
              fallback = "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=150&q=80";
            }
            imgElem.src = fallback;
          }

          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 800);
          };
        </script>
      </head>
      <body>
        <h1>PabloCEntrenador — Plan de Rutina</h1>
        <div class="meta-header">
          <div>
            <strong>Cliente:</strong> ${activeClientInfo.name} (${activeClientInfo.age} años) | 
            <strong>Fecha de Nacimiento:</strong> ${activeClientInfo.birthDate ? formatLocalDateString(activeClientInfo.birthDate) : "No registrada"}
          </div>
          <div>
            <strong>Plan:</strong> ${day.title} (${day.subtitle})
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 90px;">GIC/GIF</th>
              <th style="width: 35px;">Blq</th>
              <th>Nombre del Ejercicio</th>
              <th style="width: 50px;">Series</th>
              <th style="width: 70px;">Objetivo</th>
              <th style="width: 60px;">S1 (lbs)</th>
              <th style="width: 60px;">S2 (lbs)</th>
              <th style="width: 60px;">S3 (lbs)</th>
              <th style="width: 60px;">S4 (lbs)</th>
              <th>Notas</th>
            </tr>
          </thead>
          <tbody>
            ${day.exercises
              .map(
                (ex) => `
              <tr>
                <td>${ex.img ? `<img src="${ex.img}" referrerpolicy="no-referrer" onerror="handleImageError(this, '${ex.name.replace(/'/g, "\\'")}')">` : `<img src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=150&q=80">`}</td>
                <td><span class="b-badge">${ex.block}</span></td>
                <td><strong>${ex.name}</strong></td>
                <td>${ex.sets}</td>
                <td>${ex.reps} ${ex.unit}</td>
                <td class="weights-col">${ex.weights[0] || "—"}</td>
                <td class="weights-col">${ex.weights[1] || "—"}</td>
                <td class="weights-col">${ex.weights[2] || "—"}</td>
                <td class="weights-col">${ex.weights[3] || "—"}</td>
                <td class="notes">${ex.notes || "Sugerido controlado"}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
        <p style="margin-top:40px; font-size:10px; color:#999; text-align:center;">
          Generador de Planificación PabloCEntrenador © 2026. Todos los derechos reservados.
        </p>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const activeClientInfo = getActiveClient();
  const activePlanDays = getPlanForClient(currentClient);

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_20%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] text-slate-100 font-sans flex flex-col md:flex-row">
      
      {/* SIDEBAR NAVIGATION */}
      <nav className="w-full md:w-[260px] bg-slate-900/30 backdrop-blur-xl border-b md:border-b-0 md:border-r border-white/10 flex flex-col shrink-0 z-40">
        
        {/* LOGO AREA */}
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center font-bebas text-white text-2xl font-bold tracking-tight shadow-lg shadow-indigo-500/20">
            PC
          </div>
          <div>
            <div className="font-bebas text-lg leading-tight tracking-wider text-white">
              PABLOC <span className="text-indigo-400 font-black">ENTRENADOR</span>
            </div>
            <span className="text-[10px] text-indigo-300/60 uppercase tracking-widest font-mono">
              Portal del Alumno
            </span>
          </div>
        </div>

        {/* WORK NAVIGATION SECTION */}
        <div className="py-4">
          <span className="px-6 text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-2">
            Gestión de Alumno
          </span>
          <div className="space-y-1">
            <button
              onClick={() => handleViewChange("dashboard")}
              className={`w-full text-left px-6 py-2.5 flex items-center gap-3 text-sm transition-all border-l-2 cursor-pointer ${
                currentView === "dashboard"
                  ? "bg-white/5 text-indigo-300 border-indigo-400 font-semibold shadow-inner"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <LayoutGrid size={16} /> Dashboard Perfil
            </button>
            <button
              onClick={() => handleViewChange("clients")}
              className={`w-full text-left px-6 py-2.5 flex items-center gap-3 text-sm transition-all border-l-2 cursor-pointer ${
                currentView === "clients"
                  ? "bg-white/5 text-indigo-300 border-indigo-400 font-semibold shadow-inner"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <Users size={16} /> Base de Clientes
            </button>
            <button
              onClick={() => handleViewChange("workouts")}
              className={`w-full text-left px-6 py-2.5 flex items-center gap-3 text-sm transition-all border-l-2 cursor-pointer ${
                currentView === "workouts"
                  ? "bg-white/5 text-indigo-300 border-indigo-400 font-semibold shadow-inner"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <Dumbbell size={16} /> Rutina de Ejercicios
            </button>
            <button
              onClick={() => handleViewChange("progress")}
              className={`w-full text-left px-6 py-2.5 flex items-center gap-3 text-sm transition-all border-l-2 cursor-pointer ${
                currentView === "progress"
                  ? "bg-white/5 text-indigo-300 border-indigo-400 font-semibold shadow-inner"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <LineChartIcon size={16} /> Progreso y Gráficos
            </button>
          </div>
        </div>

        {/* ADMIN SECTIONS */}
        <div className="py-2">
          <div className="px-6 flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
              Configuración Coach
            </span>
            {isCoachUnlocked ? (
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                <Unlock size={8} /> Libre
              </span>
            ) : (
              <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                <Lock size={8} /> Protegido
              </span>
            )}
          </div>
          <div className="space-y-1">
            <button
              onClick={() => handleViewChange("trainer")}
              className={`w-full text-left px-6 py-2.5 flex items-center gap-3 text-sm transition-all border-l-2 cursor-pointer ${
                currentView === "trainer"
                  ? "bg-white/5 text-indigo-300 border-indigo-400 font-semibold shadow-inner"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <Settings size={16} /> Planificador / Editor
              <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded font-mono font-bold align-middle shrink-0 ml-auto">
                COACH
              </span>
            </button>
            <button
              onClick={() => handleViewChange("history")}
              className={`w-full text-left px-6 py-2.5 flex items-center gap-3 text-sm transition-all border-l-2 cursor-pointer ${
                currentView === "history"
                  ? "bg-white/5 text-indigo-300 border-indigo-400 font-semibold shadow-inner"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <History size={16} /> Historial de Carga
            </button>
            {isCoachUnlocked && (
              <div className="px-6 pt-2">
                <button
                  onClick={() => {
                    setIsCoachUnlocked(false);
                    sessionStorage.removeItem("pce_coach_unlocked");
                    setCurrentView("dashboard");
                  }}
                  className="w-full text-center py-2 flex items-center justify-center gap-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-dashed border-rose-500/20 rounded-xl transition-all cursor-pointer font-medium"
                >
                  <Lock size={12} className="shrink-0" /> Cerrar Sesión Coach
                </button>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM USER BRIEF */}
        <div className="mt-auto border-t border-white/10 p-4 bg-slate-900/40 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center font-bebas text-md text-indigo-300 shrink-0 select-none">
            {activeClientInfo.avatar}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate text-white">{activeClientInfo.name}</p>
            <p className="text-xs text-slate-400 truncate">
              {activeClientInfo.age} años · Alumno
            </p>
          </div>
        </div>
      </nav>

      {/* MAIN SCREEN AREA */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* TOPBAR */}
        <header className="sticky top-0 bg-slate-950/40 backdrop-blur-md border-b border-white/10 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 z-30">
          <div>
            <h2 className="font-bebas text-2xl tracking-wider text-white uppercase">
              {currentView === "dashboard" && "Dashboard de Operación"}
              {currentView === "clients" && "Gestor de Alumnos"}
              {currentView === "workouts" && "Entrenamiento Diario"}
              {currentView === "progress" && "Gráficos de Progreso Físico"}
              {currentView === "trainer" && "Edición y Biblioteca de Ejercicios"}
              {currentView === "history" && "Historial de Pesos Guardados"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Alumno activo: <strong className="text-indigo-300">{activeClientInfo.name}</strong> · {activeClientInfo.gym}
            </p>
          </div>

          {/* Period controls / Action Buttons */}
          <div className="flex items-center gap-2">
            <select
              value={currentMonth}
              onChange={(e) => setCurrentMonth(Number(e.target.value))}
              className="bg-slate-900/40 backdrop-blur-md border border-white/10 text-sm text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500/50 cursor-pointer transition-colors"
            >
              {[
                "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
              ].map((m, idx) => (
                <option key={idx} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={currentYear}
              onChange={(e) => setCurrentYear(Number(e.target.value))}
              className="bg-slate-900/40 backdrop-blur-md border border-white/10 text-sm text-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50 cursor-pointer transition-colors"
            >
              {[2025, 2026, 2027].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* SCROLLABLE VIEW CONTAINER */}
        <div className="p-6 md:p-8 flex-1 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
          
          {/* 1. VIEW: DASHBOARD */}
          {currentView === "dashboard" && (
            <div className="space-y-6">
              {/* Welcome Hero */}
              <div className="relative overflow-hidden bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
                <div className="space-y-2 z-10">
                  <div className="inline-flex items-center gap-1 bg-indigo-500/15 text-indigo-300 border border-indigo-400/10 px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider">
                    <Sparkles size={11} /> Plan Junio Activo
                  </div>
                  <h3 className="font-bebas text-4xl text-white tracking-wide">
                    BIENVENIDA, <span className="text-indigo-400">{activeClientInfo.name}</span> 💪
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-slate-500" /> {activeClientInfo.gym}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} className="text-gray-500" /> Nacimiento:{" "}
                      <strong className="text-gray-300">
                        {activeClientInfo.birthDate
                          ? formatLocalDateString(activeClientInfo.birthDate)
                          : "No configurada"}
                      </strong>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {activeClientInfo.injuries &&
                      activeClientInfo.injuries.split(".").map(
                        (inj, i) =>
                          inj.trim() && (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-2.5 py-1 rounded text-xs"
                            >
                              <AlertTriangle size={12} /> {inj.trim()}
                            </span>
                          )
                      )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setEditingClient(activeClientInfo);
                    setIsClientModalOpen(true);
                  }}
                  className="px-4 py-2 bg-slate-900/40 hover:bg-slate-900/80 border border-white/10 text-slate-300 hover:text-indigo-300 text-xs font-semibold rounded-xl uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none self-start md:self-center"
                >
                  <Edit2 size={13} /> Editar Mi Perfil
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:translate-y-[-2px] transition-all">
                  <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-1">
                    Peso de Control
                  </span>
                  <div className="font-bebas text-4xl text-indigo-300 leading-none">
                    {activeClientInfo.weight > 0 ? activeClientInfo.weight.toFixed(1) : "—"}{" "}
                    <span className="text-lg font-sans font-normal text-slate-500">kg</span>
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-2 font-medium">
                    {activeClientInfo.weight ? `${(activeClientInfo.weight * 2.204).toFixed(0)} lbs estatales` : "Sin pesaje"}
                  </span>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:translate-y-[-2px] transition-all">
                  <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-1">
                    EDAD REGISTRADA
                  </span>
                  <div className="font-bebas text-4xl text-indigo-300 leading-none">
                    {activeClientInfo.age}{" "}
                    <span className="text-lg font-sans font-normal text-slate-500">años</span>
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-2">
                    {activeClientInfo.birthDate ? "Calculada de DOB" : "Ingresada manualmente"}
                  </span>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:translate-y-[-2px] transition-all">
                  <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-1">
                    Ejercicios del Plan
                  </span>
                  <div className="font-bebas text-4xl text-indigo-300 leading-none">
                    {activePlanDays.reduce((acc, d) => acc + d.exercises.length, 0)}
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-2">
                    Divididos en {activePlanDays.length} días de rutina
                  </span>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:translate-y-[-2px] transition-all">
                  <span className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-1">
                    Estatura / IMC
                  </span>
                  <div className="font-bebas text-4xl text-indigo-300 leading-none">
                    {activeClientInfo.height > 0 ? activeClientInfo.height : "—"}{" "}
                    <span className="text-lg font-sans font-normal text-slate-500">cm</span>
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-2">
                    IMC Estimado:{" "}
                    <strong>
                      {activeClientInfo.height > 0 && activeClientInfo.weight > 0
                        ? (
                            activeClientInfo.weight /
                            Math.pow(activeClientInfo.height / 100, 2)
                          ).toFixed(1)
                        : "—"}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Two Column details structure */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Client brief info */}
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-lg">
                  <div className="bg-slate-900/40 border-b border-white/10 px-5 py-4 flex items-center justify-between">
                    <span className="font-bebas text-lg text-white tracking-widest uppercase">
                      Ficha Personal de Salud
                    </span>
                    <Award size={16} className="text-indigo-400" />
                  </div>
                  <div className="px-5 py-3 divide-y divide-white/5">
                    <div className="py-2.5 flex justify-between text-sm">
                      <span className="text-slate-400">Nombre del Alumno</span>
                      <strong className="text-white font-medium">{activeClientInfo.name}</strong>
                    </div>
                    <div className="py-2.5 flex justify-between text-sm">
                      <span className="text-slate-400">Fecha de Nacimiento</span>
                      <strong className="text-white font-medium">
                        {activeClientInfo.birthDate
                          ? formatLocalDateString(activeClientInfo.birthDate)
                          : "No registrada"}
                      </strong>
                    </div>
                    <div className="py-2.5 flex justify-between text-sm">
                      <span className="text-slate-400">Edad Estimada</span>
                      <strong className="text-white font-medium">{activeClientInfo.age} años</strong>
                    </div>
                    <div className="py-2.5 flex justify-between text-sm">
                      <span className="text-slate-400">Ubicación de Entrenamiento</span>
                      <strong className="text-white font-medium">{activeClientInfo.gym}</strong>
                    </div>
                    <div className="py-2.5 flex justify-between text-sm">
                      <span className="text-slate-400">Condición Médica</span>
                      <strong className="text-rose-400 font-medium truncate max-w-[240px]">
                        {activeClientInfo.injuries || "Normal"}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Advice Box */}
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-lg">
                  <div className="bg-slate-900/40 border-b border-white/10 px-5 py-4">
                    <span className="font-bebas text-lg text-white tracking-widest uppercase">
                      Recomendaciones y Precisiones de Seguridad
                    </span>
                  </div>
                  <div className="p-5 space-y-4 text-xs text-slate-300 leading-relaxed">
                    <div className="flex gap-3 leading-tight">
                      <div className="w-1.5 h-1.5 bg-rose-400 rounded-full shrink-0 mt-1.5" />
                      <p>
                        <strong>Alerta por Fractura de Dedo:</strong> Evitar caminatas continuas en caminadora, sprints, o ejercicios de pie que exijan empujar fuertemente la punta de pie derecho contra el suelo.
                      </p>
                    </div>
                    <div className="flex gap-3 leading-tight">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full shrink-0 mt-1.5" />
                      <p>
                        <strong>Soporte en Jalones/Remo:</strong> Recordar ajustar los straps de soporte en mano derecha para no comprometer el agarre en jalones o poleas.
                      </p>
                    </div>
                    <div className="flex gap-3 leading-tight">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full shrink-0 mt-1.5" />
                      <p>
                        <strong>Volumen Progresivo:</strong> Todo el entrenamiento debe ejecutarse en bloques organizados (A, B, C...) para permitir una correcta dosificación.
                      </p>
                    </div>
                    <div className="flex gap-3 leading-tight">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0 mt-1.5" />
                      <p>
                        <strong>Entrenador Virtual:</strong> Ante cualquier molestia, tomar una foto de la máquina, registrar el peso en la app y enviar mensaje de reporte de cargas.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                <button
                  onClick={() => handleViewChange("workouts")}
                  className="bg-slate-900/30 backdrop-blur-xl border border-white/10 hover:border-indigo-500/50 p-6 rounded-3xl text-left transition-all group cursor-pointer hover:shadow-lg hover:shadow-indigo-500/5"
                >
                  <Dumbbell className="text-indigo-400 mb-3 group-hover:scale-110 transition-transform" size={24} />
                  <h4 className="font-bebas text-xl text-white tracking-wider">Ver Mi Plan Diario</h4>
                  <p className="text-xs text-slate-400 mt-1">Registra los pesos levantados hoy serie por serie.</p>
                </button>

                <button
                  onClick={() => handleViewChange("progress")}
                  className="bg-slate-900/30 backdrop-blur-xl border border-white/10 hover:border-indigo-500/50 p-6 rounded-3xl text-left transition-all group cursor-pointer hover:shadow-lg hover:shadow-indigo-500/5"
                >
                  <LineChartIcon className="text-indigo-400 mb-3 group-hover:scale-110 transition-transform" size={24} />
                  <h4 className="font-bebas text-xl text-white tracking-wider">Ver Mi Gráfico de Progreso</h4>
                  <p className="text-xs text-slate-400 mt-1">Sigue la evolución de peso e historial acumulado.</p>
                </button>

                <button
                  onClick={() => setIsWeightModalOpen(true)}
                  className="bg-slate-900/30 backdrop-blur-xl border border-white/10 hover:border-indigo-500/50 p-6 rounded-3xl text-left transition-all group cursor-pointer hover:shadow-lg hover:shadow-indigo-500/5"
                >
                  <Plus className="text-indigo-400 mb-3 group-hover:scale-110 transition-transform" size={24} />
                  <h4 className="font-bebas text-xl text-white tracking-wider">Registrar Peso Corporal</h4>
                  <p className="text-xs text-slate-400 mt-1">Añade control periódico de peso en kilogramos.</p>
                </button>
              </div>
            </div>
          )}

          {/* 2. VIEW: CLIENTS */}
          {currentView === "clients" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-bebas text-2xl text-white tracking-wider uppercase">Directorio de Alumnos</h3>
                  <p className="text-xs text-slate-400">Selecciona o administra los perfiles de alumnos</p>
                </div>
                <button
                  onClick={() => {
                    setEditingClient(null);
                    setIsClientModalOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center gap-2 text-sm transition-all cursor-pointer select-none shadow-lg shadow-indigo-500/20"
                >
                  <Plus size={16} /> Crear Alumno Especializado
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {clients.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleSelectClient(c.id)}
                    className={`bg-slate-900/30 backdrop-blur-md border rounded-2xl p-5 hover:translate-y-[-2px] transition-all relative flex flex-col justify-between h-[180px] cursor-pointer ${
                      currentClient === c.id
                        ? "border-indigo-500 bg-slate-900/40 ring-1 ring-indigo-500/30 shadow-lg shadow-indigo-500/10"
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div>
                      {/* Active tag */}
                      <span className="absolute top-4 right-4 bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 text-[9px] px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                        {c.active ? "Activo" : "Inactivo"}
                      </span>

                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center font-bebas text-lg text-indigo-300">
                          {c.avatar}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-md font-semibold text-white truncate">{c.name}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {c.age} años · DOB:{" "}
                            {c.birthDate ? formatLocalDateString(c.birthDate) : "—"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-3 flex items-center justify-between mt-4">
                      <div className="text-[11px] text-slate-400 truncate max-w-[150px]">
                        📍 {c.gym}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingClient(c);
                            setIsClientModalOpen(true);
                          }}
                          className="p-1 px-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors border border-white/5"
                        >
                          <Edit2 size={11} /> Editar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. VIEW: WORKOUTS (RUTINA DE EJERCICIOS) */}
          {currentView === "workouts" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-bebas text-2xl text-white tracking-wider uppercase">
                    Plan actual · {activeClientInfo.name}
                  </h3>
                  <p className="text-xs text-slate-400 select-none">
                    Registra los pesos levantados por serie hoy en {activeClientInfo.gym}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintDayRoutine}
                    className="px-4 py-2 border border-white/10 text-slate-300 hover:text-white rounded-xl hover:bg-white/5 transition-all text-xs font-semibold uppercase flex items-center gap-1 cursor-pointer select-none"
                  >
                    <Printer size={13} /> Imprimir Hoy
                  </button>
                  <button
                    onClick={handleSaveAllWeights}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer select-none shadow-lg shadow-indigo-500/20"
                  >
                    Guardar Mis Pesos del Día
                  </button>
                </div>
              </div>

              {/* Day Tabs Selectors */}
              <div className="flex flex-wrap gap-2 select-container">
                {activePlanDays.map((day, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentDay(idx)}
                    className={`px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition-all uppercase cursor-pointer ${
                      currentDay === idx
                        ? "bg-indigo-600 text-white shadow-md border-0"
                        : "bg-slate-900/40 hover:bg-slate-900/80 text-slate-400 border border-white/10"
                    }`}
                  >
                    {day.title.split(":")[0]}: {(day.title.split(":")[1] || "").trim()}
                  </button>
                ))}
              </div>

              {/* Exercises List Card Container */}
              {activePlanDays[currentDay] && (
                <div className="space-y-4">
                  <div className="bg-slate-900/40 border border-white/10 p-4 rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-2">
                    <div>
                      <h4 className="font-bebas text-lg text-indigo-300 tracking-wider uppercase">
                        {activePlanDays[currentDay].title}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {activePlanDays[currentDay].subtitle}
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 rounded-lg font-mono">
                      {activePlanDays[currentDay].exercises.length} ejercicios planificados
                    </span>
                  </div>

                  {/* Table Routine */}
                  <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-lg">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-900/50 border-b border-white/10">
                            <th className="py-3 px-4 text-[10px] text-slate-400 uppercase tracking-wider w-[65px]">
                              Imagen
                            </th>
                            <th className="py-3 px-4 text-[10px] text-slate-400 uppercase tracking-wider w-[40px] text-center">
                              Bloque
                            </th>
                            <th className="py-3 px-4 text-[10px] text-slate-400 uppercase tracking-wider">
                              Ejercicio
                            </th>
                            <th className="py-3 px-4 text-[10px] text-slate-400 uppercase tracking-wider w-[55px] text-center">
                              Sets
                            </th>
                            <th className="py-3 px-4 text-[10px] text-slate-400 uppercase tracking-wider w-[80px]">
                              Reps
                            </th>
                            {[1, 2, 3, 4].map((i) => (
                              <th
                                key={i}
                                className="py-3 px-3 text-[10px] text-indigo-300 uppercase tracking-wider text-center w-[75px]"
                              >
                                S{i} (lbs)
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {activePlanDays[currentDay].exercises.map((ex, exIdx) => (
                            <tr key={exIdx} className="hover:bg-white/5 transition-colors">
                              {/* Exercise Image */}
                              <td className="py-3.5 px-4">
                                {ex.img ? (
                                  <div className="relative group/img">
                                    <img
                                      src={ex.img}
                                      alt={ex.name}
                                      referrerPolicy="no-referrer"
                                      onClick={() => setActiveLightboxImg({ src: ex.img || "", name: ex.name })}
                                      className="w-20 h-20 object-cover rounded-xl bg-slate-950 border border-white/10 cursor-zoom-in hover:scale-105 active:scale-95 transition-all shadow-md shadow-black/30"
                                      onError={(e) => {
                                        const fallback = getExerciseFallbackImage(ex.name);
                                        (e.target as HTMLImageElement).src = fallback;
                                      }}
                                    />
                                    {/* Hover zoom popup frame */}
                                    <div className="absolute left-24 top-1/2 -translate-y-1/2 scale-0 group-hover/img:scale-100 bg-slate-900 border border-white/15 p-2.5 rounded-2xl shadow-2xl z-50 transition-all duration-150 w-[360px] pointer-events-none">
                                      <img
                                        src={ex.img}
                                        alt={ex.name}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-auto max-h-[300px] rounded-xl object-contain bg-slate-950"
                                        onError={(e) => {
                                          const fallback = getExerciseFallbackImage(ex.name);
                                          (e.target as HTMLImageElement).src = fallback;
                                        }}
                                      />
                                      <p className="text-xs text-indigo-300 font-semibold text-center mt-2">{ex.name}</p>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="w-20 h-20 bg-slate-950/60 border border-white/5 rounded-xl flex items-center justify-center font-bebas text-2xl text-slate-600 select-none shadow-inner">
                                    💪
                                  </div>
                                )}
                              </td>

                              {/* Block */}
                              <td className="py-3.5 px-4 text-center">
                                <span className="inline-block px-2.5 py-1 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bebas rounded-lg text-sm min-w-[24px]">
                                  {ex.block}
                                </span>
                              </td>

                              {/* Exercise Info */}
                              <td className="py-3.5 px-4">
                                <div className="text-[14px] font-semibold text-white">
                                  {ex.name}
                                </div>
                                {ex.notes && (
                                  <div className="text-xs text-indigo-300 mt-1 flex items-center gap-1.5 bg-indigo-500/10 px-2.5 py-0.5 rounded-lg border border-indigo-400/20 w-fit">
                                    <span>������</span> {ex.notes}
                                  </div>
                                )}
                              </td>

                              {/* Sets Count */}
                              <td className="py-3.5 px-4 text-center">
                                <span className="font-bebas text-xl text-indigo-300">{ex.sets}</span>
                              </td>

                              {/* Target reps */}
                              <td className="py-3.5 px-4 text-sm text-slate-300 font-medium whitespace-nowrap">
                                {ex.reps} {ex.unit}
                              </td>

                              {/* Rep Series Weights inputs */}
                              {[0, 1, 2, 3].map((setIdx) => {
                                const isAvailable = setIdx < ex.sets;
                                return (
                                  <td key={setIdx} className="py-3.5 px-3">
                                    {isAvailable ? (
                                      <input
                                        type="number"
                                        placeholder="—"
                                        value={ex.weights[setIdx] || ""}
                                        onFocus={(e) => e.target.select()}
                                        onChange={(e) =>
                                          handleUpdateWeightInput(
                                            currentDay,
                                            exIdx,
                                            setIdx,
                                            e.target.value
                                          )
                                        }
                                        className="w-[66px] mx-auto block bg-slate-950 border border-white/10 text-center text-white py-1 text-sm font-semibold rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                      />
                                    ) : (
                                      <span className="block text-center text-[10px] text-slate-600 font-mono">
                                        N/A
                                      </span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-slate-900/40 border border-white/10 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 shadow-md">
                    <div>
                      💡 Los pesos del alumno se guardan con persistencia local. Utiliza{" "}
                      <strong>Guardar Mis Pesos del Día</strong> para acumular el volumen de carga.
                    </div>
                    <button
                      onClick={handleSaveAllWeights}
                      className="px-5 py-2 bg-indigo-600 text-white rounded-xl uppercase tracking-wider font-bold hover:bg-indigo-500 shrink-0 transition-colors shadow-lg shadow-indigo-500/20"
                    >
                      Guardar Pesos de Rutina
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. VIEW: PROGRESS & GRAPHICS */}
          {currentView === "progress" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bebas text-2xl text-white tracking-wider uppercase">
                    Evolución de Rendimiento y Peso
                  </h3>
                  <p className="text-xs text-slate-400">
                    Historial analítico corporal de <strong>{activeClientInfo.name}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setIsWeightModalOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center gap-2 text-sm transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                >
                  <Plus size={16} /> Registrar Mi Peso
                </button>
              </div>

              {/* Weight charts cards */}
              <div className="grid grid-cols-1 gap-6">
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-lg">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/5 mb-5">
                    <span className="font-bebas text-lg text-white tracking-widest uppercase">
                      Curva Histórica Peso Corporal (kg)
                    </span>
                    <div className="flex gap-1 bg-slate-950/40 p-1 rounded-xl border border-white/10">
                      {[
                        { key: "all", label: "Todo" },
                        { key: "6m", label: "6 meses" },
                        { key: "3m", label: "3 meses" },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => setWeightChartRange(tab.key)}
                          className={`px-3 py-1 text-xs rounded-lg select-none cursor-pointer transition-all ${
                            weightChartRange === tab.key
                              ? "bg-indigo-600 text-white shadow-md"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <WeightLineChart data={weightLog} range={weightChartRange} />
                </div>
              </div>

              {/* Grid Logs & Statistics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weight list entries */}
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-lg">
                  <span className="font-bebas text-md text-slate-400 tracking-wider uppercase block mb-4">
                    Listado de Pesos Registrados
                  </span>
                  <div className="max-h-[280px] overflow-y-auto space-y-2 pr-1">
                    {weightLog.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 text-sm">
                        Aún no registraste ningún control de peso
                      </div>
                    ) : (
                      [...weightLog]
                        .reverse()
                        .map((entry, idx, arr) => {
                          const nextEntry = arr[idx + 1];
                          const delta = nextEntry ? entry.kg - nextEntry.kg : 0;
                          return (
                            <div
                              key={idx}
                              className="bg-slate-950/40 p-3 rounded-2xl border border-white/5 flex justify-between items-center"
                            >
                              <div>
                                <div className="text-sm font-semibold text-white">
                                  {entry.kg.toFixed(1)} kg{" "}
                                  <span className="text-[11px] font-normal text-slate-500 font-mono">
                                    {(entry.kg * 2.204).toFixed(0)} lbs
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-1">
                                  {formatLocalDateString(entry.date)}{" "}
                                  {entry.note ? `· "${entry.note}"` : ""}
                                </div>
                              </div>

                              {/* Diff helper */}
                              {nextEntry && (
                                <span
                                  className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                                    delta <= 0
                                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                      : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                  }`}
                                >
                                  {delta <= 0 ? "▼" : "▲"}{" "}
                                  {Math.abs(delta).toFixed(1)}{" "}
                                  <span className="text-[9px] font-normal">kg</span>
                                </span>
                              )}
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>

                {/* Training load statistics output */}
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-lg">
                  <span className="font-bebas text-md text-slate-400 tracking-wider uppercase block mb-4">
                    Estadísticas Corporales Totales
                  </span>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/30 p-4 rounded-2xl border border-white/5 text-center">
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                        Peso de Partida
                      </div>
                      <div className="font-bebas text-3xl text-indigo-300">
                        {weightLog.length > 0 ? weightLog[0].kg.toFixed(1) : "—"}{" "}
                        <span className="text-xs font-sans text-slate-500">kg</span>
                      </div>
                    </div>
                    <div className="bg-slate-950/30 p-4 rounded-2xl border border-white/5 text-center">
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                        Control Actual
                      </div>
                      <div className="font-bebas text-3xl text-indigo-300">
                        {weightLog.length > 0
                          ? weightLog[weightLog.length - 1].kg.toFixed(1)
                          : "—"}{" "}
                        <span className="text-xs font-sans text-slate-500">kg</span>
                      </div>
                    </div>
                    <div className="bg-slate-950/30 p-4 rounded-2xl border border-white/5 text-center col-span-2">
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                        Diferencia Total de Variación
                      </div>
                      <div className="font-bebas text-3xl text-white">
                        {weightLog.length > 1
                          ? (weightLog[weightLog.length - 1].kg - weightLog[0].kg).toFixed(1)
                          : "0.0"}{" "}
                        <span className="text-xs font-sans text-slate-450">kg acumulados</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Volume of training loads graph */}
              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/5 mb-5">
                  <span className="font-bebas text-lg text-white tracking-widest uppercase">
                    Volumen de Carga Levantada Semanal (reps × lbs)
                  </span>
                  <div className="flex gap-1 bg-slate-950/40 p-1 rounded-xl border border-white/10">
                    {[
                      { key: "monthly", label: "Acumulado Mensual" },
                      { key: "day", label: "Detalle Por Día" },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setVolChartMode(tab.key)}
                        className={`px-3 py-1 text-xs rounded-lg select-none cursor-pointer transition-all ${
                          volChartMode === tab.key
                            ? "bg-indigo-600 text-white shadow-md"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
                <VolumeBarChart history={history} mode={volChartMode} />
              </div>
            </div>
          )}

          {/* 5. VIEW: TRAINER EDITOR (COACH ADMIN) */}
          {currentView === "trainer" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-bebas text-2xl text-white tracking-wider uppercase">
                    Editor de Ejercicios del Plan
                  </h3>
                  <p className="text-xs text-slate-400">
                    Añade, edita u ordena la secuencia e imágenes asignadas a{" "}
                    <strong>{activeClientInfo.name}</strong>
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingExercise(null);
                    setEditingExIndex(null);
                    setIsExerciseModalOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center gap-2 text-sm transition-all shadow-lg shadow-indigo-500/20 cursor-pointer"
                >
                  <Plus size={16} /> Añadir Ejercicio o GIF
                </button>
              </div>

              {/* Day Selection Tabs inside Editor */}
              <div className="flex flex-wrap gap-2 select-container">
                {activePlanDays.map((day, idx) => (
                  <button
                    key={idx}
                    onClick={() => setTrainerDay(idx)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                      trainerDay === idx
                        ? "bg-indigo-600 text-white shadow-md border-0"
                        : "bg-slate-900/40 hover:bg-slate-900/80 border border-white/10 text-slate-400"
                    }`}
                  >
                    Día {idx + 1} - {day.title.split(":")[1] || day.title}
                  </button>
                ))}
              </div>

              {/* Routine Table inside Editor */}
              {activePlanDays[trainerDay] && (
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-lg">
                  <div className="bg-slate-900/50 px-5 py-3 border-b border-white/10 flex justify-between items-center">
                    <span className="font-bebas text-md tracking-wider text-slate-300">
                      Rutina Activa:{" "}
                      <span className="text-indigo-300">{activePlanDays[trainerDay].title}</span>
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans">
                      <thead>
                        <tr className="bg-slate-900/50 border-b border-white/10">
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase w-[60px]">
                            GIF
                          </th>
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase w-[50px] text-center">
                            Bloque
                          </th>
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase">
                            Nombre del Ejercicio
                          </th>
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase w-[60px] text-center">
                            Sets
                          </th>
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase w-[100px]">
                            Objetivo
                          </th>
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase">
                            Indicaciones adicionales
                          </th>
                          <th className="py-2.5 px-4 text-[10px] text-slate-400 uppercase w-[120px] text-center">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {activePlanDays[trainerDay].exercises.map((ex, idx) => (
                          <tr key={idx} className="hover:bg-white/5 transition-colors">
                            {/* Exercise Image */}
                            <td className="py-3 px-4">
                              {ex.img ? (
                                <div className="relative group/img">
                                  <img
                                    src={ex.img}
                                    alt={ex.name}
                                    referrerPolicy="no-referrer"
                                    onClick={() => setActiveLightboxImg({ src: ex.img || "", name: ex.name })}
                                    className="w-16 h-16 object-cover rounded-xl bg-slate-950 border border-white/10 cursor-zoom-in hover:scale-105 active:scale-95 transition-all shadow-md shadow-black/30"
                                    onError={(e) => {
                                      const fallback = getExerciseFallbackImage(ex.name);
                                      (e.target as HTMLImageElement).src = fallback;
                                    }}
                                  />
                                  {/* Hover zoom popup frame */}
                                  <div className="absolute left-20 top-1/2 -translate-y-1/2 scale-0 group-hover/img:scale-100 bg-slate-900 border border-white/15 p-2 rounded-2xl shadow-2xl z-50 transition-all duration-150 w-[300px] pointer-events-none">
                                    <img
                                      src={ex.img}
                                      alt={ex.name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-auto rounded-xl object-contain bg-slate-950"
                                      onError={(e) => {
                                        const fallback = getExerciseFallbackImage(ex.name);
                                        (e.target as HTMLImageElement).src = fallback;
                                      }}
                                    />
                                    <p className="text-[11px] text-indigo-300 font-semibold text-center mt-1.5">{ex.name}</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="w-16 h-16 bg-slate-950/60 border border-white/10 rounded-xl flex items-center justify-center text-slate-500 font-bebas text-lg select-none">
                                  S/I
                                </div>
                              )}
                            </td>

                            {/* Block */}
                            <td className="py-3 px-4 text-center">
                              <span className="inline-block px-2 py-0.5 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bebas text-xs rounded-lg font-bold">
                                {ex.block}
                              </span>
                            </td>

                            {/* Name */}
                            <td className="py-3 px-4">
                              <span className="font-semibold text-white text-sm">{ex.name}</span>
                            </td>

                            {/* Sets */}
                            <td className="py-3 px-4 text-center">
                              <span className="text-indigo-300 font-bebas text-md hover:underline">
                                {ex.sets}
                              </span>
                            </td>

                            {/* Reps */}
                            <td className="py-3 px-4 text-xs text-slate-300 font-medium">
                              {ex.reps} {ex.unit}
                            </td>

                            {/* Notes */}
                            <td className="py-3 px-4 text-xs text-slate-400 max-w-[200px] truncate">
                              {ex.notes || "—"}
                            </td>

                            {/* Controls */}
                            <td className="py-3 px-4 text-center">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => {
                                    setEditingExercise(ex);
                                    setEditingExIndex(idx);
                                    setIsExerciseModalOpen(true);
                                  }}
                                  className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500 text-slate-300 rounded-lg cursor-pointer transition-colors"
                                  title="Editar Ejercicio"
                                >
                                  <Edit2 size={12} />
                                </button>
                                <button
                                  onClick={() => handleDeleteExercise(trainerDay, idx)}
                                  className="p-1.5 bg-red-950/25 hover:bg-red-900/35 border border-red-900/20 text-red-400 rounded-lg cursor-pointer transition-colors"
                                  title="Eliminar de rutina"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. VIEW: HISTORY LOG FOR HARD LOAD */}
          {currentView === "history" && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bebas text-2xl text-white tracking-wider uppercase">
                  Historial Histórico de Serie
                </h3>
                <p className="text-xs text-slate-400">
                  Resumen de rutinas completadas y pesos guardados por el alumno
                </p>
              </div>

              {history.length === 0 ? (
                <div className="bg-slate-900/30 backdrop-blur-md border border-white/10 p-12 text-center rounded-2xl text-slate-400">
                  <History className="mx-auto block text-slate-600 mb-2" size={32} />
                  Aún no has guardado ningún peso. Ve al menú "Rutina" y haz clic en "Guardar Mis Pesos"
                </div>
              ) : (
                <div className="space-y-6">
                  {history.map((log, logIdx) => (
                    <div
                      key={logIdx}
                      className="bg-slate-900/30 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden mb-6"
                    >
                      <div className="bg-slate-900/50 border-b border-white/10 px-5 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                        <div>
                          <span className="font-bebas text-lg text-white tracking-wider">
                            {log.dayTitle}
                          </span>
                          <span className="text-[10px] bg-indigo-500/15 text-indigo-400 border border-indigo-400/20 px-2.5 py-0.5 rounded-full font-mono font-bold uppercase ml-2 select-none">
                            Rutina Grabada
                          </span>
                        </div>
                        <div className="text-xs text-slate-400">
                          Completado el: <strong className="text-slate-300">{log.date}</strong>
                        </div>
                      </div>

                      <div className="p-5 overflow-x-auto">
                        <table className="w-full text-left font-sans">
                          <thead>
                            <tr className="border-b border-white/5 pb-2">
                              <th className="py-2 text-[10px] text-slate-500 w-[40px]">Blq</th>
                              <th className="py-2 text-[10px] text-slate-500">Muestreo Ejercicio</th>
                              <th className="py-2 text-[10px] text-slate-500 w-[50px] text-center">Sets</th>
                              <th className="py-2 text-[10px] text-slate-500 w-[90px]">Meta</th>
                              <th className="py-2 text-[10px] text-slate-500 w-[70px] text-center">S1 lbs</th>
                              <th className="py-2 text-[10px] text-slate-500 w-[70px] text-center">S2 lbs</th>
                              <th className="py-2 text-[10px] text-slate-500 w-[70px] text-center">S3 lbs</th>
                              <th className="py-2 text-[10px] text-slate-500 w-[70px] text-center">S4 lbs</th>
                            </tr>
                          </thead>
                          <tbody>
                            {log.data.exercises.map((ex, exI) => (
                              <tr key={exI} className="border-b border-white/5 py-2 last:border-0">
                                <td className="py-2.5">
                                  <span className="inline-block px-1.5 py-0.5 bg-white/5 font-bebas text-xs rounded-lg text-slate-400 border border-white/5">
                                    {ex.block}
                                  </span>
                                </td>
                                <td className="py-2.5 font-semibold text-white text-sm">
                                  {ex.name}
                                </td>
                                <td className="py-2.5 text-center font-bebas text-lg text-indigo-300">
                                  {ex.sets}
                                </td>
                                <td className="py-2.5 text-xs text-slate-400">
                                  {ex.reps} {ex.unit}
                                </td>
                                {[0, 1, 2, 3].map((setIndex) => (
                                  <td
                                    key={setIndex}
                                    className={`py-2.5 text-center font-mono font-bold ${
                                      ex.weights[setIndex] ? "text-white" : "text-slate-700"
                                    }`}
                                  >
                                    {ex.weights[setIndex] || "—"}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* MODALS RENDERING */}

      {/* 1. Client Add/Edit Custom Modal */}
      <ClientModal
        isOpen={isClientModalOpen}
        onClose={() => {
          setIsClientModalOpen(false);
          setEditingClient(null);
        }}
        onSave={handleSaveClient}
        editingClient={editingClient}
      />

      {/* 2. Exercise Add/Edit Custom Modal (With Preset Quick Selection) */}
      <ExerciseModal
        isOpen={isExerciseModalOpen}
        onClose={() => {
          setIsExerciseModalOpen(false);
          setEditingExercise(null);
          setEditingExIndex(null);
        }}
        onSave={handleSaveExercise}
        editingExercise={editingExercise}
        editingDayIndex={trainerDay}
        editingExIndex={editingExIndex}
        dayTitles={activePlanDays.map((d) => d.title)}
      />

      {/* 3. Weight log control modal */}
      <WeightModal
        isOpen={isWeightModalOpen}
        onClose={() => setIsWeightModalOpen(false)}
        onSave={handleSaveWeight}
        clientName={activeClientInfo.name}
      />

      {/* 5. Lightbox Modal for Large Exercise Images/GIFs */}
      {activeLightboxImg && (
        <div 
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-55 animate-in fade-in duration-250 cursor-zoom-out"
          onClick={() => setActiveLightboxImg(null)}
        >
          <div 
            className="bg-slate-900 border border-white/10 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative overflow-hidden flex flex-col items-center gap-4 cursor-default animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="w-full flex items-center justify-between border-b border-white/5 pb-3">
              <span className="text-xs uppercase text-indigo-400 font-mono font-bold tracking-widest">
                Vista Ampliada del Ejercicio
              </span>
              <button
                onClick={() => setActiveLightboxImg(null)}
                className="p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Target Title */}
            <h3 className="font-bebas text-2xl text-white tracking-wide text-center">
              {activeLightboxImg.name}
            </h3>

            {/* Large Image Frame */}
            <div className="w-full bg-slate-950/80 rounded-2xl border border-white/5 p-4 flex items-center justify-center min-h-[250px] max-h-[500px] overflow-hidden relative">
              <img
                src={activeLightboxImg.src}
                alt={activeLightboxImg.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const fallback = getExerciseFallbackImage(activeLightboxImg.name);
                  (e.target as HTMLImageElement).src = fallback;
                }}
                className="max-w-full max-h-[460px] object-contain rounded-xl shadow-lg"
              />
            </div>

            {/* Instructions info pill */}
            <p className="text-[11px] text-slate-400 text-center select-none">
              💡 Haz clic en cualquier parte fuera de la tarjeta para cerrar la vista previa.
            </p>
          </div>
        </div>
      )}

      {/* 4. Coach Administrative Password Gate Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl relative overflow-hidden">
            {/* Ambient subtle light glow behind icon */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Icon Header */}
            <div className="flex flex-col items-center text-center space-y-3 relative z-10">
              <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-455">
                <Lock size={28} className="text-indigo-400" />
              </div>
              <h3 className="font-bebas text-3xl text-white tracking-wider uppercase">
                Acceso del Coach
              </h3>
              <p className="text-xs text-slate-400 max-w-sm">
                Esta sección es de uso administrativo exclusivo para entrenadores.
                Introduce tu contraseña para continuar.
              </p>
            </div>

            {/* Password input form */}
            <form onSubmit={handleVerifyPassword} className="space-y-4 relative z-10">
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block text-center mb-1">
                  Contraseña de Administrador
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Contraseña..."
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setPasswordError(false);
                    }}
                    className={`w-full bg-slate-950/60 border rounded-xl px-4 py-3 text-white text-center tracking-widest text-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all ${
                      passwordError
                        ? "border-rose-500 focus:border-rose-500"
                        : "border-white/10 focus:border-indigo-500"
                    }`}
                    autoFocus
                  />
                </div>
              </div>

              {passwordError && (
                <p className="text-rose-400 text-xs text-center font-medium animate-pulse">
                  ⚠️ Contraseña incorrecta. Intente "1234" o redactado.
                </p>
              )}

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPendingView(null);
                  }}
                  className="px-4 py-3 bg-slate-950/40 hover:bg-slate-950 border border-white/10 text-slate-300 font-semibold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
