// Pure rules for an approval decision, shared by the form and the server action.

export const NOTE_MAX = 2000;

export type DecisionInput = { decision: "approved" | "changes_requested"; note: string };

export function parseDecision(form: FormData): { ok: true; input: DecisionInput } | { ok: false; error: string } {
  const decision = String(form.get("decision") ?? "");
  const note = String(form.get("note") ?? "").trim();
  if (decision !== "approved" && decision !== "changes_requested") return { ok: false, error: "Choose approve or request changes." };
  if (decision === "changes_requested" && !note) return { ok: false, error: "Tell us what to change." };
  if (note.length > NOTE_MAX) return { ok: false, error: `Keep the note under ${NOTE_MAX} characters.` };
  return { ok: true, input: { decision, note } };
}
