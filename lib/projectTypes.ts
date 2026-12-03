// Display labels for the projectType values the backend stores.
// Keep in sync with the enum in lib/validators/contact.ts.
export const PROJECT_TYPE_LABELS: Record<string, string> = {
  AERIAL_PHOTOGRAPHY_VIDEOGRAPHY: "Aerial Photography & Videography",
  INSPECTION_AND_SURVEY: "Inspection & Survey",
  THREE_DIMENSIONAL_RENDERING: "3D Rendering",
  FPV_SCOUTING: "FPV Scouting",
  OTHER: "Other",
};

export function projectTypeLabel(value: string): string {
  return PROJECT_TYPE_LABELS[value] ?? value;
}
