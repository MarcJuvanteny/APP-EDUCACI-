import WeeklyCalendar from "../../_components/weekly-calendar";

export const metadata = { robots: { index: false } };

// Calendari de la demo: sense client de Supabase, amb els events d'exemple del component.
export default function DemoProgramacioPage() {
  return <WeeklyCalendar demo />;
}
