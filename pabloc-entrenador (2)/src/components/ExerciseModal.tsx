import React, { useState, useEffect } from "react";
import { Exercise } from "../types";
import { EXERCISE_PRESETS } from "../presets";
import { X, Search, Image as ImageIcon, Sparkles, HelpCircle } from "lucide-react";
import { getExerciseFallbackImage } from "../utils";

interface ExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (targetDay: number, exercise: Exercise, exIndex: number | null) => void;
  editingExercise: Exercise | null;
  editingDayIndex: number;
  editingExIndex: number | null;
  dayTitles: string[];
}

export default function ExerciseModal({
  isOpen,
  onClose,
  onSave,
  editingExercise,
  editingDayIndex,
  editingExIndex,
  dayTitles,
}: ExerciseModalProps) {
  const [name, setName] = useState("");
  const [block, setBlock] = useState("A");
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(12);
  const [unit, setUnit] = useState("Reps");
  const [notes, setNotes] = useState("");
  const [img, setImg] = useState("");
  const [targetDay, setTargetDay] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Gallery view search / preset selection
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showPresetGallery, setShowPresetGallery] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 2MB para preservar el rendimiento local)");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImg(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 2MB para preservar el rendimiento local)");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImg(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Synchronize when opening
  useEffect(() => {
    if (editingExercise) {
      setName(editingExercise.name);
      setBlock(editingExercise.block);
      setSets(editingExercise.sets);
      setReps(editingExercise.reps);
      setUnit(editingExercise.unit);
      setNotes(editingExercise.notes || "");
      setImg(editingExercise.img || "");
      setTargetDay(editingDayIndex);
    } else {
      setName("");
      setBlock("A");
      setSets(3);
      setReps(12);
      setUnit("Reps");
      setNotes("");
      setImg("");
      setTargetDay(editingDayIndex);
    }
    setSearchQuery("");
    setShowPresetGallery(false);
  }, [editingExercise, editingDayIndex, editingExIndex, isOpen]);

  if (!isOpen) return null;

  // Filter exercise presets
  const filteredPresets = EXERCISE_PRESETS.filter((preset) => {
    const matchesSearch = preset.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || preset.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectPreset = (preset: typeof EXERCISE_PRESETS[0]) => {
    setName(preset.name);
    setImg(preset.img);
    if (!notes) {
      setNotes(preset.notes);
    }
    // Set matching default block or default based on day category if possible
    if (preset.category === "Pierna") {
      setBlock("A");
    } else if (preset.category === "Brazo") {
      setBlock("B");
    }
    setShowPresetGallery(false);
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert("Por favor ingresa un nombre para el ejercicio");
      return;
    }

    const ex: Exercise = {
      name: name.trim(),
      block: (block || "A").toUpperCase(),
      sets: Number(sets) || 3,
      reps: Number(reps) || 12,
      unit,
      notes: notes.trim(),
      img: img.trim(),
      weights: editingExercise && editingExercise.sets === Number(sets)
        ? editingExercise.weights
        : Array(Number(sets)).fill(""),
    };

    onSave(targetDay, ex, editingExIndex);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/65 z-[210] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl max-w-4xl w-full my-8 flex flex-col md:flex-row shadow-2xl overflow-hidden max-h-[90vh] backdrop-blur-2xl">
        
        {/* LEFT COLUMN: Input Fields */}
        <div className="flex-1 p-6 space-y-4 overflow-y-auto border-b md:border-b-0 md:border-r border-white/10">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <h3 className="font-bebas text-2xl text-white tracking-wider">
              {editingExIndex !== null ? "Editar Ejercicio" : "Añadir Ejercicio"}
            </h3>
            <span className="text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-full font-medium">
              {editingExIndex !== null ? "Registro Existente" : "Nuevo"}
            </span>
          </div>

          {/* Quick toggle button for Gallery */}
          <button
            type="button"
            onClick={() => setShowPresetGallery(!showPresetGallery)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            <Sparkles size={14} />
            {showPresetGallery ? "Ocultar Galería de Ejercicios" : "¡Elegir de la Galería de Ejercicios!"}
          </button>

          {/* Nombre */}
          <div className="space-y-1">
            <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
              Nombre de Ejercicio
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Prensa de Pierna (Pies altos)"
              className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Día */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Día Destinado
              </label>
              <select
                value={targetDay}
                onChange={(e) => setTargetDay(Number(e.target.value))}
                className="w-full bg-slate-950/40 border border-white/10 text-white px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/55 transition-colors text-sm cursor-pointer [&>option]:bg-slate-900"
              >
                {dayTitles.map((title, idx) => (
                  <option key={idx} value={idx}>
                    Día {idx + 1} - {(title.split(":")[1] || title).trim()}
                  </option>
                ))}
              </select>
            </div>

            {/* Bloque */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Bloque (A/B/C/D)
              </label>
              <input
                type="text"
                value={block}
                maxLength={1}
                onChange={(e) => setBlock(e.target.value.toUpperCase())}
                placeholder="A"
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors text-center font-bold"
              />
            </div>

            {/* Series */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Series (Sets)
              </label>
              <input
                type="number"
                value={sets}
                min={1}
                max={10}
                onChange={(e) => setSets(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Reps */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Repeticiones
              </label>
              <input
                type="number"
                value={reps}
                min={1}
                onChange={(e) => setReps(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>

            {/* Unidad */}
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Unidad
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/55 transition-colors text-sm cursor-pointer [&>option]:bg-slate-900"
              >
                <option value="Reps">Reps (Repeticiones)</option>
                <option value="Seg">Seg (Segundos)</option>
                <option value="Min">Min (Minutos)</option>
              </select>
            </div>
          </div>

          {/* URL Imagen */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider flex justify-between">
                <span>Opción A: URL de Imagen o GIF del Ejercicio</span>
                <span className="text-[10px] text-slate-500 lowercase">(Ej: https://site.com/anim.gif)</span>
              </label>
              <input
                type="url"
                value={img.startsWith("data:") ? "" : img}
                onChange={(e) => setImg(e.target.value)}
                placeholder="https://gymbros-gifs.com/press.gif"
                className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500/50 text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
                Opción B: Subir Imagen o GIF desde tu equipo
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-500/10"
                    : "border-white/10 hover:border-white/20 bg-slate-950/20"
                }`}
              >
                <input
                  type="file"
                  id="file-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="file-upload" className="cursor-pointer block space-y-1">
                  <div className="flex justify-center text-indigo-400">
                    <ImageIcon size={20} />
                  </div>
                  <p className="text-xs text-slate-300 font-medium h-5">
                    Arrastra aquí tu foto o <span className="text-indigo-400 underline">búscala en tu equipo</span>
                  </p>
                  <p className="text-[9px] text-slate-500">
                    Soporta PNG, JPG, JPEG, GIF (Máx 2MB)
                  </p>
                </label>
              </div>
            </div>
          </div>

          {/* Notas */}
          <div className="space-y-1">
            <label className="text-xs uppercase text-slate-400 font-medium tracking-wider">
              Indicaciones / Recomendaciones
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Mantener la pelvis firme contra la máquina, sostener 1 seg arriba..."
              rows={3}
              className="w-full bg-slate-950/40 border border-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:border-indigo-500/50 transition-colors resize-none text-sm placeholder-slate-500"
            />
          </div>

          {/* Live image preview */}
          {img && (
            <div className="relative border border-white/10 rounded-2xl overflow-hidden bg-slate-950/30 flex flex-col items-center justify-center p-3">
              <div className="absolute top-2 left-2 bg-slate-900/80 px-2.5 py-1 border border-white/10 rounded-full text-[10px] text-slate-300 uppercase tracking-wider flex items-center gap-1 leading-tight">
                <ImageIcon size={10} className="text-indigo-400" /> Vista Previa de Imagen
              </div>
              <button
                type="button"
                onClick={() => setImg("")}
                className="absolute top-2 right-2 bg-rose-600/80 hover:bg-rose-500 border border-rose-500/15 px-2.5 py-1 rounded-xl text-[10px] text-white uppercase tracking-wider cursor-pointer font-bold transition-all"
              >
                Limpiar
              </button>
              <img
                src={img}
                alt="Vista previa de ejercicio"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const fallback = getExerciseFallbackImage(name);
                  (e.target as HTMLImageElement).src = fallback;
                }}
                className="max-h-[140px] max-w-full object-contain rounded-xl mt-4"
              />
            </div>
          )}

          {/* Footer of inputs */}
          <div className="flex justify-end gap-3 pt-2">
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
              Confirmar Guardar
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Gallery of presets (Responsive Toggleable Sidebar) */}
        {(!showPresetGallery) ? (
          <div className="hidden md:flex flex-col w-[320px] bg-slate-950/20 p-6 justify-center items-center text-center space-y-4">
            <HelpCircle size={44} className="text-slate-600" />
            <h4 className="font-bebas text-lg text-slate-300">¿No tienes imagen?</h4>
            <p className="text-xs text-slate-500 leading-relaxed max-w-[200px]">
              Haz clic en el botón de abajo para buscar y seleccionar ejercicios precargados con hermosos GIFs animados de entrenamiento.
            </p>
            <button
              onClick={() => setShowPresetGallery(true)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-indigo-300 border border-white/10 rounded-xl cursor-pointer text-xs font-semibold uppercase tracking-wider transition-all"
            >
              Abrir Galería
            </button>
          </div>
        ) : (
          <div className="w-full md:w-[420px] bg-slate-950/20 p-5 flex flex-col overflow-hidden max-h-[80vh] md:max-h-full border-t md:border-t-0 border-white/10">
            <div className="flex justify-between items-center pb-3 border-b border-white/10">
              <h4 className="font-bebas text-lg text-indigo-400 tracking-wider flex items-center gap-1.5">
                <Sparkles size={16} /> Galería de Ejercicios
              </h4>
              <button
                onClick={() => setShowPresetGallery(false)}
                className="text-slate-500 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Filters */}
            <div className="my-3 select-container">
              <div className="flex gap-2 overflow-x-auto pb-1.5">
                {["All", "Pierna", "Brazo", "Abdomen"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 text-xs rounded-full font-medium shrink-0 cursor-pointer transition-all ${
                      selectedCategory === cat
                        ? "bg-indigo-500 text-white"
                        : "bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {cat === "All" ? "Todos font" : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                <Search size={14} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar ejercicio..."
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredPresets.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No se encontraron ejercicios con ese filtro.
                </div>
              ) : (
                filteredPresets.map((preset, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectPreset(preset)}
                    className="flex gap-3 bg-slate-900/30 hover:bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 p-2.5 rounded-2xl cursor-pointer transition-all"
                  >
                    {preset.img ? (
                      <img
                        src={preset.img}
                        alt={preset.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const fallback = getExerciseFallbackImage(preset.name);
                          (e.target as HTMLImageElement).src = fallback;
                        }}
                        className="w-12 h-12 object-cover rounded-xl bg-slate-950 border border-white/10"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-slate-850 rounded-xl flex items-center justify-center text-slate-500 font-bebas">
                        💪
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-white font-semibold truncate">
                        {preset.name}
                      </div>
                      <div className="text-[10px] text-indigo-300 mt-0.5 font-medium">
                        {preset.category}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">
                        {preset.notes}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="text-[10px] text-slate-500 text-center mt-3 border-t border-white/10 pt-2.5">
              Haz clic sobre un ejercicio para autocargar su información e imagen.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
