// Placeholder screen. Remy builds the real UI; this only proves the data layer imports cleanly.
import { PRESETS } from "@shared/presets";

export default function App() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Rule Radar</h1>
      <p className="mt-2 text-sm opacity-70">Data layer scaffold. The UI is not built yet.</p>
      <ul className="mt-4 list-disc pl-6 text-sm">
        {PRESETS.map((p) => (
          <li key={p.id}>{p.label}</li>
        ))}
      </ul>
    </main>
  );
}
