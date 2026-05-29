import React, { useState, useEffect } from "react";
import { Client } from "../types";
import { calculateAge } from "../utils";
import { X, Calendar, User, Activity, MapPin } from "lucide-react";

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: Client) => void;
  editingClient: Client | null;
}

export default function ClientModal({
  isOpen,
  onClose,
  onSave,
  editingClient,
}: ClientModalProps) {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [age, setAge] = useState<number>(0);
  const [weight, setWeight] = useState<number | "">("");
  const [height, setHeight] = useState<number | "">("");
  const [gym, setGym] = useState("");
  const [injuries, setInjuries] = useState("");
  const [active, setActive] = useState(true);

  // Synchronize state when opening modal for editing
  useEffect(() => {
    if (editingClient) {
      setName(editingClient.name);
      setBirthDate(editingClient.birthDate || "");
      setAge(editingClient.age || 0);
      setWeight(editingClient.weight || "");
      setHeight(editingClient.height || "");
      setGym(editingClient.gym || "");
      setInjuries(editingClient.injuries || "");
      setActive(editingClient.active !== false);
    } else {
      setName("");
      setBirthDate("");
      setAge(0);
      setWeight("");
      setHeight("");
      setGym("");
      setInjuries("");
      setActive(true);
    }
  }, [editingClient, isOpen]);

  // Compute and update age when birthDate changes
  const handleBirthDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setBirthDate(val);
    if (val) {
      const calculated = calculateAge(val);
      setAge(calculated);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert("Por favor ingresa un nombre válido");
      return;
    }

    const id = editingClient
      ? editingClient.id
      : name.toLowerCase().replace(/\s+/g, "_") + "_" + Date.now();

    const initials = name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);

    onSave({
      id,
      name: name.trim(),
      birthDate: birthDate || undefined,
      age: Number(age) || 0,
      weight: Number(weight) || 0,
      height: Number(height) || 0,
      gym: gym.trim() || "Gimnasio local",
      injuries: injuries.trim() || "Sin lesiones reportadas",
      avatar: initials || "C",
      active,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/65 z-[200] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl backdrop-blur-2xl">
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
          <h3 className="font-bebas text-2xl text-white tracking-wider">
            {editingClient ? "Editar Cliente" : "Nuevo Cliente"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Nombre */}
          <div className="space-y-1">
            <label className="text-xs uppercase text-slate-400 font-medium tracking-wider flex items-center gap-1.5">
              <User size={13} className="text-indigo-400" /> Nombre completo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Gloria Gallego"
              className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Fecha Nacimiento */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider flex items-center gap-1.5">
                <Calendar size={13} className="text-indigo-400" /> Fecha de Nacimiento
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={handleBirthDateChange}
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>

            {/* Edad (Calculada pero editable) */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider flex items-center gap-1.5">
                <Activity size={13} className="text-indigo-400" /> Edad (Años)
              </label>
              <input
                type="number"
                value={age === 0 ? "" : age}
                onChange={(e) => setAge(e.target.value === "" ? 0 : Number(e.target.value))}
                placeholder="Ej: 58"
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-slate-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Peso Inicial */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Peso inicial (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Ej: 51.2"
                step="0.1"
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-slate-500"
              />
            </div>

            {/* Estatura */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Estatura (cm)
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Ej: 146"
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-slate-500"
              />
            </div>
          </div>

          {/* Gimnasio */}
          <div className="space-y-1">
            <label className="text-xs uppercase text-slate-400 font-medium tracking-wider flex items-center gap-1.5">
              <MapPin size={13} className="text-indigo-400" /> Gym / Ubicación
            </label>
            <input
              type="text"
              value={gym}
              onChange={(e) => setGym(e.target.value)}
              placeholder="Ej: Planet Fitness · Boston, USA"
              className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-slate-500"
            />
          </div>

          {/* Lesiones */}
          <div className="space-y-1">
            <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
              Lesiones / Notas médicas importantes
            </label>
            <textarea
              value={injuries}
              onChange={(e) => setInjuries(e.target.value)}
              placeholder="Ej: Fractura dedo pie derecho, dolor leve en muñeca derecha..."
              rows={3}
              className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors resize-none text-sm placeholder-slate-500"
            />
          </div>

          {/* Estado Activo */}
          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="active"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-500/55 accent-indigo-500 bg-slate-950/40 border-white/10"
            />
            <label htmlFor="active" className="text-sm text-slate-300 font-medium cursor-pointer">
              Cliente activo y con plan habilitado
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-white/10 bg-slate-950/10">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 hover:text-white transition-colors cursor-pointer text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-indigo-500 hover:bg-indigo-400 text-white font-semibold rounded-xl transition-colors cursor-pointer text-sm shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
          >
            {editingClient ? "Actualizar Cliente" : "Crear Cliente"}
          </button>
        </div>
      </div>
    </div>
  );
}
