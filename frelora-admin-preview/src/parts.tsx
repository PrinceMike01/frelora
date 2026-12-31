// Small building blocks that every screen shares.
import type { ReactNode } from "react";
import { go, usePreview } from "./state";

export const Icon = ({ name }: { name: string }) => <i className={`fas fa-${name}`} aria-hidden="true" />;

export const Header = ({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) => (
  <header><div><h1>{title}</h1><p>{sub}</p></div>{children}</header>
);
export const Back = ({ to, children }: { to: string; children: ReactNode }) => (
  <button type="button" className="back" onClick={() => go(to)}><Icon name="arrow-left" /> {children}</button>
);
export const Fact = ({ label, value }: { label: string; value: string }) => <div><span className="lab">{label}</span><span className="blank">{value}</span></div>;
export const Foot = ({ children }: { children: ReactNode }) => <p className="foot">{children}</p>;

/** What a list says while there is nothing in it, with an optional way to look at the page behind it. */
export const Empty = ({ title, text, page, link }: { title: string; text: string; page?: string; link?: string }) => (
  <div className="none"><b>{title}</b><p>{text}</p>{page && <button type="button" className="link" onClick={() => go(page)}>{link}</button>}</div>
);

/** Filter buttons. The choice is remembered under `id` while the page is open. */
export function Tabs({ id, names }: { id: string; names: string[] }) {
  const { view, change } = usePreview();
  const on = view.tabs[id] ?? names[0];
  return (
    <div className="tabs" role="group" aria-label="Filter">
      {names.map((name) => <button key={name} type="button" data-v={name} aria-pressed={on === name} onClick={() => change({ tabs: { ...view.tabs, [id]: name } })}>{name} 0</button>)}
    </div>
  );
}

export function Search({ id, hint }: { id: string; hint: string }) {
  const { view, change } = usePreview();
  return (
    <div className="find"><Icon name="magnifying-glass" />
      <input type="search" id={`find-${id}`} aria-label={hint} placeholder={hint} value={view.search[id] ?? ""} onChange={(e) => change({ search: { ...view.search, [id]: e.target.value } })} />
    </div>
  );
}

/** The columns of a list, with its empty message below them. */
export const Table = ({ columns, children }: { columns: string[]; children: ReactNode }) => (
  <div className="card flush data"><table>
    <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
    <tbody><tr><td colSpan={columns.length}>{children}</td></tr></tbody>
  </table></div>
);

/** A list with real rows. On a narrow page each row becomes a card, so every cell carries its column name. */
export const Rows = ({ columns, rows, empty }: { columns: string[]; rows: { key: string | number; cells: ReactNode[] }[]; empty?: ReactNode }) => (
  <div className="card flush data"><table>
    <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((r) => <tr key={r.key} className="row">{r.cells.map((cell, i) => <td key={columns[i]} data-label={columns[i]}><div>{cell}</div></td>)}</tr>) : <tr><td colSpan={columns.length}>{empty}</td></tr>}</tbody>
  </table></div>
);
