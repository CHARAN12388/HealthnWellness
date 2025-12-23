
import { HistoryEntry } from "./types";

export function calculateBMI(weight: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weight / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): { label: string; color: string; border: string; bg: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-sky-500', border: 'border-sky-500', bg: 'bg-sky-500/10' };
  if (bmi < 25) return { label: 'Healthy', color: 'text-emerald-500', border: 'border-emerald-500', bg: 'bg-emerald-500/10' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-500', border: 'border-amber-500', bg: 'bg-amber-500/10' };
  return { label: 'Obese', color: 'text-rose-500', border: 'border-rose-500', bg: 'bg-rose-500/10' };
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function extractYoutubeId(url: string): string | null {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[7].length === 11) ? match[7] : null;
}

export function getYoutubeThumbnail(url: string): string {
  const id = extractYoutubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : '';
}

export function getYoutubeEmbedUrl(url: string): string {
  const id = extractYoutubeId(url);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : url;
}

export function exportHistoryToCSV(history: HistoryEntry[]) {
  if (!history || history.length === 0) {
    alert("No history data available to export.");
    return;
  }

  const headers = ["Date", "Weight (kg)", "BMI", "Completed Exercises"];
  const rows = history.map(entry => [
    entry.date,
    entry.weight,
    entry.bmi,
    (entry.completedExercises || []).join("; ")
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
  ].join("\n");

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `vitalize_health_history_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
