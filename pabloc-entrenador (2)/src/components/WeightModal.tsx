import React, { useState, useEffect } from "react";
import { WeightEntry } from "../types";
import { X, Trophy, MessageSquare } from "lucide-react";

interface WeightModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: WeightEntry) => void;
  clientName: string;
}

export default function WeightModal({
  isOpen,
  onClose,
  onSave,
  clientName,
}: WeightModalProps) {
  const [kg, setKg] = useState<number | "">("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");

  // Set today as default date when opening
  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().split("T")[0];
      setDate(today);
      setKg("");
      setNote("");
    }
  }, [isOpen]);

  const handleQuickFreq = (type: string) => {
    if (type === "inicio") {
      setNote("Peso de inicio del programa");
    } else if (type === "mensual") {
      setNote("Seguimiento mensual regular");
    } else if (type === "reunion") {
      setNote("Medición en sesión presencial");
    }
  };

  const handleSave = () => {
    if (!kg || Number(kg) <= 0) {
      alert("Por favor ingresa un peso válido");
      return;
    }
    if (!date) {
      alert("Por favor selecciona una fecha");
      return;
    }

    onSave({
      kg: Number(kg),
      date,
      note: note.trim(),
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/65 z-[200] flex items-center justify-center p-4 backdrop-blur-md">
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl max-w-md w-full shadow-2xl backdrop-blur-2xl">
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
          <h3 className="font-bebas text-2xl text-white tracking-wider flex items-center gap-2">
            <Trophy className="text-indigo-400" size={20} /> Registrar Peso Corporal
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-3.5 text-xs text-indigo-300 leading-relaxed">
            Registra el peso actual de <strong>{clientName}</strong> para visualizar su evolución, IMC y porcentaje de cambio en los gráficos interactivos de progreso.
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Peso kg */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                value={kg}
                onChange={(e) => setKg(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Ej: 51.2"
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 text-lg font-bold transition-all placeholder-slate-500"
              />
            </div>

            {/* Fecha */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Fecha de Control
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 text-sm transition-all"
              />
            </div>
          </div>

          {/* Nota */}
          <div className="space-y-1">
            <label className="text-xs uppercase text-slate-400 font-medium tracking-wider flex items-center gap-1">
              <MessageSquare size={12} className="text-slate-500" /> Notas sobre esta medición (opcional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej: Medido en ayunas fin de mes"
              className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 text-sm transition-all placeholder-slate-500"
            />
          </div>

          {/* Quick Freq Selectors */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] uppercase text-slate-500 font-medium tracking-wider">
              Plantillas rápidas de comentarios:
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickFreq("inicio")}
                className="px-3 py-1.5 text-[11px] bg-slate-950/40 hover:bg-slate-950/70 border border-white/10 text-slate-300 rounded-lg cursor-pointer transition-colors"
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => handleQuickFreq("mensual")}
                className="px-3 py-1.5 text-[11px] bg-slate-950/40 hover:bg-slate-950/70 border border-white/10 text-slate-300 rounded-lg cursor-pointer transition-colors"
              >
                Mensual
              </button>
              <button
                type="button"
                onClick={() => handleQuickFreq("reunion")}
                className="px-3 py-1.5 text-[11px] bg-slate-950/40 hover:bg-slate-950/70 border border-white/10 text-slate-300 rounded-lg cursor-pointer transition-colors"
              >
                Reunión
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-white/10 bg-slate-950/10">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 hover:text-white transition-colors cursor-pointer text-sm font-medium"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-indigo-500 hover:bg-indigo-400 text-white font-semibold rounded-xl transition-colors cursor-pointer text-sm shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
          >
            Guardar Peso
          </button>
        </div>
      </div>
    </div>
  );
}
