// The connection to the accounts test on this laptop. The design preview is built without it (LIVE is false there).
import { useCallback, useEffect, useState } from "react";

export const LIVE = import.meta.env.MODE === "live";

const WORDS: Record<string, string> = {
  "x.bad": "The email or password is not right.",
  "x.many": "Too many tries. Wait 15 minutes, then try again.",
  "x.link": "This link was already used or is no longer valid. Restart the test to get a new one.",
  "x.exists": "A customer with this email is already saved. You can find them in Customers.",
  "x.none": "This customer was not found.",
  "x.phone": "Check the phone number.", "v.email": "Check the email address.", "v.pass": "Check the password rules.",
  "v.common": "That password is easy to guess or was used here before. Choose another one.",
  "x.signin": "You were signed out. Sign in again.",
};
export class Refused extends Error {}

/** Called when the server says that nobody is signed in any more. */
let onSignedOut = () => {};
export const whenSignedOut = (then: () => void) => { onSignedOut = then; };

/** Asks the server. With `data` it sends a change, without it only reads. */
export async function ask<T>(path: string, data?: object): Promise<T> {
  let res: Response, body: { error?: string };
  try {
    res = await fetch(`/api/admin/${path}`, data ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {});
    body = await res.json();
  } catch { throw new Refused("No answer. Check that the black START window is still open."); }
  if (res.ok) return body as T;
  if (body.error === "x.signin") onSignedOut();
  throw new Refused(WORDS[body.error ?? ""] ?? "Something went wrong. Please try again.");
}

/** Reads from the server when the screen opens and, with `every`, again after that many seconds. */
export function useData<T>(path: string, every = 0) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const load = useCallback(() => ask<T>(path).then((d) => { setData(d); setError(""); }, (e: Error) => setError(e.message)), [path]);
  useEffect(() => {
    load();
    if (!every) return;
    const timer = setInterval(() => { if (!document.hidden) load(); }, every * 1000);
    return () => clearInterval(timer);
  }, [load, every]);
  return { data, error, load };
}
