import { ui } from "./i18n/config";
import type { TimerSettings } from "./intervalTimer";

export function TimerPhaseFields({ settings, onChange }: {
  settings: Pick<TimerSettings, "move1Label" | "holdLabel" | "move2Label">;
  onChange: (patch: Partial<TimerSettings>) => void;
}) {
  return <fieldset className="timer-phase-names">
    <legend>{ui("Własne nazwy faz")}</legend>
    <p className="footnote">{ui("Opcjonalnie. Puste pole przywraca nazwę domyślną.")}</p>
    <div className="grid three">
      {([["move1Label", "Nazwa fazy w górę", "Góra"], ["holdLabel", "Nazwa pauzy", "Pauza"], ["move2Label", "Nazwa fazy w dół", "Dół"]] as const).map(([key, label, fallback]) => <label key={key}>{ui(label)}<input type="text" maxLength={60} value={settings[key] ?? ""} placeholder={ui(fallback)} onChange={event => onChange({ [key]: event.target.value })} /></label>)}
    </div>
  </fieldset>;
}
