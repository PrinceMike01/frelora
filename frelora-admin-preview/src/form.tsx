// What every form shares: the typed values, which fields are missing or wrong, and sending.
import { useState, type FormEvent, type ReactNode } from "react";
import { usePreview } from "./state";

/** `checks` gives the message for each field that must be right; a field without a check is optional.
    `send` saves the values. Without it the form is only a design and says that nothing was saved. */
export function useForm(id: string, checks: Record<string, (value: string) => string>, send?: (values: Record<string, string>) => Promise<unknown>) {
  const { view, change, nothing } = usePreview();
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const [refused, setRefused] = useState("");
  const [busy, setBusy] = useState(false);
  const values = view.forms[id] ?? {};
  const set = (next: Record<string, string>) => change({ forms: { ...view.forms, [id]: next } });
  const field = (name: string) => ({
    id: `${id}-${name}`, value: values[name] ?? "", "aria-invalid": Boolean(wrong[name]) || undefined, "aria-describedby": wrong[name] ? `${id}-error` : undefined,
    onChange: (e: { target: { value: string } }) => {
      const { [name]: _, ...others } = wrong;
      setWrong(others); setRefused(""); set({ ...values, [name]: e.target.value });
    },
  });
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found = Object.entries(checks).map(([name, check]) => [name, check(clean(name, values[name]))]).filter(([, text]) => text);
    setWrong(Object.fromEntries(found)); setRefused("");
    if (found.length) return document.getElementById(`${id}-${found[0][0]}`)?.focus();
    if (!send) return nothing();
    setBusy(true);
    try { await send(Object.fromEntries(Object.keys(values).map((name) => [name, clean(name, values[name])]))); set({}); }
    catch (problem) { setRefused((problem as Error).message); }
    finally { setBusy(false); }
  };
  const text = [...new Set(Object.values(wrong))].join(" ") || refused;
  const error: ReactNode = text && <p className="err wide" role="alert" id={`${id}-error`}>{text}</p>;
  return { field, error, busy, form: { id, noValidate: true, onSubmit } };
}
/** Spaces around a value are dropped, except in a password. */
const clean = (name: string, value = "") => name.startsWith("password") ? value : value.trim();

export const filled = (value: string) => value ? "" : "Fill in the marked fields.";
export const email = (value: string) => filled(value) || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Check the email address.");
export const phone = (value: string) => filled(value) || (/^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, "")) ? "" : "Check the phone number.");
