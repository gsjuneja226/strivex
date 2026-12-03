"use client";
import React, { useState } from "react";
import { Camera, Upload, Plus, ShieldAlert, Loader2 } from "lucide-react";

export interface ScannedMeal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ukAllergens: string[];
  usAllergens: string[];
}

export function MealScanner({
  edSafeMode,
  onAddScannedMeal,
}: {
  edSafeMode: boolean;
  onAddScannedMeal: (meal: ScannedMeal) => void;
}) {
  const [notes, setNotes] = useState("");
  const [filename, setFilename] = useState("meal-photo.jpg");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScannedMeal | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const runScan = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/nutrition/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename, notes }),
      });
      const data = await res.json();
      if (data.scan) {
        setResult({
          id: `scan-${Date.now()}`,
          name: data.scan.mealName,
          calories: data.scan.calories,
          protein: data.scan.protein,
          carbs: data.scan.carbs,
          fat: data.scan.fat,
          ukAllergens: data.scan.ukAllergens,
          usAllergens: data.scan.usAllergens,
        });
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-navy">
            <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">
              Scan
            </span>
            Meal Photo &amp; Allergens
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Upload a meal photo or describe your plate to estimate macros and flag UK 14 / US 9 allergens.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-navy bg-white text-navy hover:bg-navy hover:text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors self-start">
          <Upload size={14} />
          <span>Upload Photo</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-6 space-y-3">
          {previewUrl && (
            <div className="h-40 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <img src={previewUrl} alt="Meal preview" className="w-full h-full object-cover" />
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional: e.g. grilled salmon, quinoa, avocado..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-navy"
            />
            <button
              type="button"
              onClick={runScan}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-navy hover:bg-coral-dark text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
              <span>{loading ? "Scanning..." : "Analyze Meal"}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          {result ? (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase text-coral-dark font-bold">
                    Vision Estimate
                  </div>
                  <div className="text-base font-bold text-navy">{result.name}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onAddScannedMeal(result)}
                  className="px-3.5 py-1.5 rounded-full bg-coral-dark hover:bg-navy text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors flex-shrink-0"
                >
                  <Plus size={12} />
                  <span>Log Meal</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-xl bg-white border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Energy</div>
                  <div className={`text-sm font-mono font-bold text-navy ${edSafeMode ? "blur-sm select-none" : ""}`}>
                    {result.calories}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Protein</div>
                  <div className="text-sm font-mono font-bold text-navy">{result.protein}g</div>
                </div>
                <div className="p-2 rounded-xl bg-white border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Carbs</div>
                  <div className="text-sm font-mono font-bold text-navy">{result.carbs}g</div>
                </div>
                <div className="p-2 rounded-xl bg-white border border-slate-200">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Fat</div>
                  <div className="text-sm font-mono font-bold text-navy">{result.fat}g</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px]">
                <div className="flex items-center gap-1.5 font-bold text-navy">
                  <ShieldAlert size={13} className="text-coral-dark" />
                  <span>Allergen Notices</span>
                </div>
                <div className="text-slate-600">
                  <span className="font-bold text-navy">UK 14:</span> {result.ukAllergens.join(", ")}
                </div>
                <div className="text-slate-600">
                  <span className="font-bold text-navy">US 9:</span> {result.usAllergens.join(", ")}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
              Upload a photo or enter ingredients and click <span className="font-bold text-navy">Analyze Meal</span> to preview macros &amp; allergen flags.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
