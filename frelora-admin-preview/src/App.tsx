// The frame around every screen: side menu, clock, "Design preview" label and the "nothing was saved" message.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LIVE } from "./live";
import { Gate, LiveChanges, LiveCustomer, LiveCustomers, LiveOverview, LiveQuotes, LiveShipments, signOut } from "./live-screens";
import { Icon } from "./parts";
import { Clock } from "./clock";
import { AddCustomer, Changes, CustomerPage, Customers, Overview, Quotes, ShipmentPage, Shipments } from "./screens";
import { EMPTY, PreviewContext, type ViewState } from "./state";

/** Provided only by the private preview link, so that typing survives when a new version is published. */
interface Hot { data?: ViewState; snapshot?: (save: () => ViewState) => void; ready?: (start: (kept?: ViewState) => void) => void }
declare global { interface Window { claude?: { hot?: Hot } } }

const MENU = [
  { page: "overview", icon: "gauge-high", name: "Overview", screen: LIVE ? <LiveOverview /> : <Overview /> },
  { page: "shipments", icon: "boxes-stacked", name: "Shipments", screen: LIVE ? <LiveShipments /> : <Shipments /> },
  { page: "customers", icon: "users", name: "Customers", screen: LIVE ? <LiveCustomers /> : <Customers /> },
  { page: "quotes", icon: "file-lines", name: "Quote requests", screen: LIVE ? <LiveQuotes /> : <Quotes /> },
  { page: "changes", icon: "clock-rotate-left", name: "Change record", screen: LIVE ? <LiveChanges /> : <Changes /> },
];

/** Pages of the site that the menu leads back to. */
const SITE = [
  { href: "/index.html", icon: "globe", name: "Main page" },
  { href: "/services.html", icon: "ship", name: "Services" },
  { href: "/tracking.html", icon: "map-location-dot", name: "Tracking" },
];

function find(page: string): { menu: string; screen: ReactNode } {
  if (LIVE && /^customer\.\d+$/.test(page)) return { menu: "customers", screen: <LiveCustomer key={page} id={page.slice(9)} /> };
  if (!LIVE && page === "shipment") return { menu: "shipments", screen: <ShipmentPage /> };
  if (!LIVE && page === "customer") return { menu: "customers", screen: <CustomerPage /> };
  if (page === "add-customer") return { menu: "customers", screen: <AddCustomer /> };
  const item = MENU.find((m) => m.page === page) ?? MENU[0];
  return { menu: item.page, screen: item.screen };
}

/** Choices this browser remembers: dark mode, and whether the side menu shows its names. */
const recall = (key: string) => { try { return localStorage.getItem(`frelora-admin-${key}`); } catch { return null; } };
const remember = (key: string, value: string) => { try { localStorage.setItem(`frelora-admin-${key}`, value); } catch { /* the choice just isn't remembered */ } };

/** Phones and tablets, where the menu slides over the page. The same width is used in styles.css. */
const SMALL = matchMedia("(max-width:1080px)");

export function App() {
  const [page, setPage] = useState(() => location.hash.slice(1));
  const [view, setView] = useState<ViewState>(EMPTY);
  const [dark, setDark] = useState(() => recall("mode") === "dark");
  const [small, setSmall] = useState(SMALL.matches);
  const [wide, setWide] = useState(() => recall("menu") === "open"); // on a computer: icons with names, or icons only
  const [over, setOver] = useState(false); // on a phone or tablet: the menu is over the page
  const [message, setMessage] = useState("");
  // Changes add up, so two in a row don't undo each other.
  const change = (part: Partial<ViewState>) => setView((old) => ({ ...old, ...part }));
  const main = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null), latest = useRef(view), timer = useRef(0);
  latest.current = view;

  useEffect(() => {
    const hot = window.claude?.hot, start = (kept?: ViewState) => { if (kept?.forms) setView({ ...EMPTY, ...kept }); };
    hot?.snapshot?.(() => latest.current);
    if (hot?.ready) hot.ready(start); else start(hot?.data);
    const move = () => { setPage(location.hash.slice(1)); setOver(false); scrollTo(0, 0); main.current?.parentElement?.scrollTo(0, 0); main.current?.focus({ preventScroll: true }); };
    const resize = () => { setSmall(SMALL.matches); setOver(false); };
    addEventListener("hashchange", move); SMALL.addEventListener("change", resize);
    return () => { removeEventListener("hashchange", move); SMALL.removeEventListener("change", resize); };
  }, []);

  useEffect(() => {
    document.body.dataset.mode = dark ? "dark" : "light";
    remember("mode", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => { remember("menu", wide ? "open" : "closed"); }, [wide]);
  useEffect(() => {
    if (!over) return;
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOver(false); button.current?.focus(); } };
    addEventListener("keydown", escape);
    return () => removeEventListener("keydown", escape);
  }, [over]);

  const say = (text: string) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 3500);
  };
  const nothing = (what = "saved") => say(`Design preview: nothing was ${what}`);
  const { menu, screen } = find(page), open = small ? over : wide;
  const frame = (
    <div id="app" data-menu={open ? "open" : "closed"}>
      <div className="top">
        <div className="pv"><span><Icon name="circle-info" />{LIVE ? "Laptop test" : "Design preview"}</span><b>Admin</b></div>
        <div className="head">
          <a className="logo" href="#overview" aria-label="Frelora, overview"><i className="fas fa-globe" aria-hidden="true" />Frelora<span>.</span></a>
          <Clock />
          <button type="button" className="mode" aria-label={dark ? "Use light mode" : "Use dark mode"} onClick={() => setDark(!dark)}><Icon name={dark ? "sun" : "moon"} /></button>
        </div>
      </div>
      <button type="button" className="burger" ref={button} aria-label={open ? "Close the menu" : "Open the menu"} aria-expanded={open} aria-controls="menu" onClick={() => (small ? setOver(!over) : setWide(!wide))}><Icon name={small && over ? "xmark" : "bars"} /></button>
      <nav id="menu" aria-label="Admin">{MENU.map((m) => <a key={m.page} href={`#${m.page}`} title={open ? undefined : m.name} aria-current={m.page === menu ? "page" : undefined} onClick={() => setOver(false)}><Icon name={m.icon} /><span>{m.name}</span></a>)}
        {LIVE && <div className="site"><b>Website</b>{SITE.map((p) => <a key={p.href} href={p.href} title={open ? undefined : p.name}><Icon name={p.icon} /><span>{p.name}</span></a>)}</div>}
        {LIVE && <button type="button" className="out" title={open ? undefined : "Sign out"} onClick={signOut}><Icon name="right-from-bracket" /><span>Sign out</span></button>}</nav>
      {small && over && <div className="shade" onClick={() => setOver(false)} />}
      <div className="page" inert={small && over}><main ref={main} tabIndex={-1}>{screen}</main></div>
    </div>
  );
  return (
    <PreviewContext value={{ view, nothing, say, change }}>
      {LIVE ? <Gate>{frame}</Gate> : frame}
      <div id="toast" role="status" hidden={!message}>{message}</div>
    </PreviewContext>
  );
}
