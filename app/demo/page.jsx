import QuadernPrototype from "../_components/quadern-prototype";

export const metadata = {
  title: "SeJus · Demo",
  robots: { index: false },
};

// Demo pública: dades ficticies, sense compte, sense base de dades ni crides a la IA.
export default function DemoPage() {
  return <QuadernPrototype initialScreen="home" demo />;
}
