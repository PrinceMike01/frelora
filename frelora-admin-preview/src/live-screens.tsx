// The admin screens that work with the accounts test: sign in, customers, change record.
// Shipments and quote requests are closed here, and the server has no way to write them.
import { useEffect, useState, type ReactNode } from "react";
import { when } from "./clock";
import { email, filled, useForm } from "./form";
import { ask, useData, whenSignedOut } from "./live";
import { Back, Empty, Fact, Foot, Header, Icon, Rows, Search } from "./parts";
import { go, usePreview } from "./state";

interface Customer { id: number; name: string; email: string; phone: string; added: string }
interface Change { id: string; at: string; by: string; action: string; customer: string }

const CLOSED = "Shipments open once the company is confirmed";
const Problem = ({ text }: { text: string }) => text ? <p className="err problem" role="alert">{text}</p> : null;

/* ---------- sign in ---------- */
const strong = (value: string) => filled(value) || (value.length >= 12 && /\p{Lu}/u.test(value) && /\p{Ll}/u.test(value) && /[^\p{L}\p{N}\s]/u.test(value) ? "" : "Use at least 12 characters, with a capital letter, a small letter and a special character.");

function Door({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return <div className="door"><span className="logo"><i className="fas fa-globe" aria-hidden="true" />Frelora<span>.</span></span><h1>{title}</h1><p>{sub}</p>{children}</div>;
}
function SignIn({ done }: { done: () => void }) {
  const { field, error, busy, form } = useForm("signin", { email, password: filled }, async (v) => { await ask("signin", v); done(); });
  return <Door title="Admin sign in" sub="For staff only. Customers track with their number and never sign in.">
    <form className="card" {...form}>
      <label className="wide">Email<input type="email" autoComplete="username" placeholder="Your admin email" {...field("email")} /></label>
      <label className="wide">Password<input type="password" autoComplete="current-password" placeholder="Your admin password" {...field("password")} /></label>
      {error}<div className="wide"><button className="btn" disabled={busy}>{busy ? "Checking" : "Sign in"}</button></div>
    </form>
    <Foot>First time? Use the set up link in the black START window.</Foot>
  </Door>;
}
function SetUp({ token, done }: { token: string; done: () => void }) {
  const { view } = usePreview();
  const same = (value: string) => value === (view.forms.setup?.password ?? "") ? "" : "The two passwords are not the same.";
  const { field, error, busy, form } = useForm("setup", { name: filled, email, password: strong, password2: same }, async ({ name, email, password }) => { await ask("setup", { token, name, email, password }); done(); });
  return <Door title="Set up the admin" sub="This is the one admin account for the test on this laptop.">
    <form className="card" {...form}>
      <label className="wide">Your name<input autoComplete="name" placeholder="Shown in the change record" {...field("name")} /></label>
      <label className="wide">Email<input type="email" autoComplete="username" placeholder="You sign in with this" {...field("email")} /></label>
      <label className="wide">Password<input type="password" autoComplete="new-password" placeholder="At least 12 characters" {...field("password")} /></label>
      <label className="wide">Password again<input type="password" autoComplete="new-password" placeholder="Type it once more" {...field("password2")} /></label>
      <p className="note wide">Include a capital letter, a small letter and a special character. Use a password you don't use anywhere else.</p>
      {error}<div className="wide"><button className="btn" disabled={busy}>{busy ? "Saving" : "Create the admin"}</button></div>
    </form>
  </Door>;
}

/** The frame and its screens are shown only after the server says who is signed in. The server checks again on every request. */
export function Gate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<"wait" | "out" | "in">("wait");
  const [token, setToken] = useState(() => /^#setup\.(.+)$/.exec(location.hash)?.[1] ?? "");
  const enter = () => { setToken(""); if (/^#?$|^#setup/.test(location.hash)) go("overview"); setState("in"); };
  useEffect(() => {
    whenSignedOut(() => setState("out"));
    addEventListener("hashchange", () => { if (location.hash.startsWith("#setup.")) location.reload(); }); // the link pasted into this open tab
    if (token) { history.replaceState(null, "", location.pathname); setState("out"); return; } // the key doesn't stay in the address
    ask("me").then(() => setState("in"), () => setState("out"));
  }, []);
  if (state === "wait") return null;
  if (state === "in") return children;
  return token ? <SetUp token={token} done={enter} /> : <SignIn done={enter} />;
}
export const signOut = () => ask("signout", {}).catch(() => {}).then(() => location.reload());

/* ---------- screens ---------- */
const useCustomers = () => useData<{ customers: Customer[] }>("customers", 5);
const useChanges = () => useData<{ changes: Change[] }>("changes", 5);

export function LiveOverview() {
  const { data, error } = useCustomers(), changes = useChanges().data?.changes;
  const count = (list?: unknown[]) => list ? list.length : "–";
  return <>
    <Header title="Overview" sub="What is saved in this test" />
    <Problem text={error} />
    <div className="tiles">
      <button type="button" onClick={() => go("customers")}><span>Customers</span><strong>{count(data?.customers)}</strong></button>
    </div>
    <div className="two">
      <section><h2>Latest changes</h2>
        {changes?.length ? <ul className="log">{changes.slice(0, 5).map((c) => <li key={c.id}><b>{c.action}</b><span>{[c.customer, c.by, when(c.at)].filter(Boolean).join(", ")}</span></li>)}</ul> : <Empty title="No changes yet" text="Each change shows here with who made it and when." />}
        <button type="button" className="link" onClick={() => go("changes")}>Open the change record</button></section>
      <section><h2>Shipments</h2><Empty title={CLOSED} text="Until then nothing about a shipment can be added here." /></section>
    </div>
  </>;
}

export function LiveCustomers() {
  const { view } = usePreview(), { data, error } = useCustomers();
  const find = (view.search.customers ?? "").trim().toLowerCase();
  const customers = data?.customers.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(find)) ?? [];
  return <>
    <Header title="Customers" sub="The people the company books for. They don't need an account."><div className="tools"><Search id="customers" hint="Search by name or email" /><button type="button" className="btn" onClick={() => go("add-customer")}><Icon name="user-plus" />Add customer</button></div></Header>
    <Problem text={error} />
    <Rows columns={["Customer", "Email", "Phone", "Added"]} empty={data && <Empty title={find ? "Nothing matches your search" : "No customers yet"} text="Press Add customer to save the first one." />}
      rows={customers.map((c) => ({ key: c.id, cells: [<a className="link" href={`#customer.${c.id}`}>{c.name}</a>, c.email, c.phone || <span className="blank">Not given</span>, when(c.added)] }))} />
    <Foot>Opening a customer is added to the change record.</Foot>
  </>;
}

export function LiveCustomer({ id }: { id: string }) {
  const { data, error } = useData<Customer>(`customers/${id}`);
  return <>
    <Back to="customers">All customers</Back>
    <Header title={data?.name ?? "Customer"} sub={data?.email ?? ""} />
    <Problem text={error} />
    {data && <><section className="card pairs three"><Fact label="Added" value={when(data.added)} /><Fact label="Phone" value={data.phone || "Not given"} /><Fact label="Email" value={data.email} /></section>
      <h2>Shipments for this customer</h2><div className="card flush"><Empty title={CLOSED} text="Until then nothing about a shipment can be added here." /></div></>}
  </>;
}

export function LiveChanges() {
  const { view } = usePreview(), { data, error } = useChanges();
  const find = (view.search.changes ?? "").trim().toLowerCase();
  const changes = data?.changes.filter((c) => `${c.action} ${c.customer} ${c.by}`.toLowerCase().includes(find)) ?? [];
  return <>
    <Header title="Change record" sub="Who changed what, and when"><Search id="changes" hint="Search the change record" /></Header>
    <Problem text={error} />
    <Rows columns={["Time", "Change", "Customer", "Made by"]} empty={data && <Empty title={find ? "Nothing matches your search" : "No changes yet"} text="Each change shows here with who made it and when." />}
      rows={changes.map((c) => ({ key: c.id, cells: [when(c.at), <b>{c.action}</b>, c.customer || <span className="blank">None</span>, c.by] }))} />
    <Foot>This record can't be edited or deleted.</Foot>
  </>;
}

export const LiveShipments = () => <><Header title="Shipments" sub="Every shipment belongs to a booked order from a customer" /><div className="card flush"><Empty title={CLOSED} text="Until then no shipment, code or update can be made here." /></div></>;
export const LiveQuotes = () => <><Header title="Quote requests" sub="Sent from the Get a quote page" /><div className="card flush"><Empty title="Quote requests are not saved yet" text="The quote form on the site doesn't send anything for now." /></div></>;
