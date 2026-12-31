import { DELAYS, SOURCES, STAGES, STATUSES, TRANSPORT } from "./data";
import { email, filled, phone, useForm } from "./form";
import { ask, LIVE } from "./live";
import { Back, Empty, Fact, Foot, Header, Icon, Search, Table, Tabs } from "./parts";
import { go, usePreview } from "./state";

const SHIPMENT_COLUMNS = ["Code", "Customer", "Route", "Travels by", "Status", "Last confirmed place", "Expected"];
const LOCKED = "This record can't be edited or deleted.";

/** A filter other than the first one, or a search, gets its own empty message. */
function useFiltered(id: string) {
  const { view } = usePreview();
  if (view.search[id]?.trim()) return "Nothing matches your search";
  const tab = view.tabs[id];
  return tab && tab !== "All" ? `Nothing under “${tab}”` : "";
}

export function Overview() {
  const { view, change } = usePreview();
  const open = (status: string) => { change({ tabs: { ...view.tabs, shipments: status } }); go("shipments"); };
  return <>
    <Header title="Overview" sub="What needs attention today" />
    <div className="tiles">
      {["In transit", "Out for delivery", "Held up"].map((s) => <button key={s} type="button" onClick={() => open(s)}><span>{s}</span><strong>0</strong></button>)}
      <button type="button" onClick={() => go("quotes")}><span>New quote requests</span><strong>0</strong></button>
    </div>
    <div className="two">
      <section><h2>Needs attention</h2><Empty title="Nothing needs attention" text="Delays, missing updates and new quote requests show here." /></section>
      <section><h2>Latest changes</h2><Empty title="No changes yet" text="Each update shows here with who made it and when." page="changes" link="Open the change record" /></section>
    </div>
  </>;
}

export function Shipments() {
  return <>
    <Header title="Shipments" sub="Every shipment belongs to a booked order from a customer" />
    <div className="bar"><Tabs id="shipments" names={["All", ...STATUSES.slice(1)]} /><Search id="shipments" hint="Search by code or customer" /></div>
    <Table columns={SHIPMENT_COLUMNS}><Empty title={useFiltered("shipments") || "No shipments yet"} text="Shipments show here once an order is booked." page="shipment" link="View the shipment page" /></Table>
  </>;
}

function UpdateForm() {
  const { field, error, form } = useForm("update", { status: filled, by: filled, place: filled, date: filled, time: filled, source: filled });
  const choice = (name: string, label: string, hint: string, options: string[]) => (
    <label>{label}<select {...field(name)}><option value="">{hint}</option>{options.map((o) => <option key={o}>{o}</option>)}</select></label>
  );
  return (
    <form className="card" {...form}>
      <div className="wide"><h2>Record an update</h2><p className="lead">Enter only what the company has confirmed.</p></div>
      {choice("status", "Status", "Choose the status", STATUSES)}{choice("by", "Travels by", "Choose the transport", TRANSPORT)}
      <label className="wide">Place<input autoComplete="off" placeholder="Current location" {...field("place")} /></label>
      <label>Date of the update<input type="date" {...field("date")} /></label><label>Time of the update<input type="time" {...field("time")} /></label>
      {choice("source", "Where the update came from", "Choose the source", SOURCES)}{choice("delay", "Reason for a delay", "Choose if there is a delay", DELAYS)}
      <label>New expected date<input type="date" {...field("due")} /></label>
      {error}
      <div className="wide end"><button className="btn">Save update</button><p>The customer sees the update on the tracking page, in fixed wording.</p></div>
    </form>
  );
}

export const ShipmentPage = () => <>
  <Back to="shipments">All shipments</Back>
  <Header title="Shipment" sub="The code, customer and route show here" />
  <div className="det">
    <div className="col">
      <section className="card flush">
        <div className="map"><Icon name="map-location-dot" />The map shows the last confirmed place</div>
        <div className="facts"><Fact label="Last confirmed place" value="Not recorded" /><Fact label="When" value="Not recorded" /><Fact label="Source" value="Not recorded" /></div>
      </section>
      <section className="card"><h2>Journey</h2><Empty title="No journey yet" text="Each part shows its transport, from where to where, and if it is done." /></section>
      <section className="card"><h2>Change record</h2><Empty title="No changes yet" text="Each update shows here with who made it and when." /><Foot>{LOCKED}</Foot></section>
    </div>
    <div className="col">
      <section className="card"><h2>Stages</h2><ul className="stages">{STAGES.map((name) => <li key={name}><i /><div><b>{name}</b><span>Not yet</span></div></li>)}</ul></section>
      <section className="card"><h2>Parcel photo</h2><div className="photo"><Icon name="camera" />No photo yet</div></section>
    </div>
  </div>
  <UpdateForm />
</>;

export const Customers = () => <>
  <Header title="Customers" sub="The people the company books for. They don't need an account."><div className="tools"><Search id="customers" hint="Search by name or email" /><button type="button" className="btn" onClick={() => go("add-customer")}><Icon name="user-plus" />Add customer</button></div></Header>
  <Table columns={["Customer", "Email", "Phone", "Added", "Shipments"]}><Empty title={useFiltered("customers") || "No customers yet"} text="Customers show here once they are added." page="customer" link="View the customer page" /></Table>
  <Foot>Opening a customer is added to the change record.</Foot>
</>;

/** The contact details of someone the company books for. Customers have no account. */
export function AddCustomer() {
  const { say } = usePreview();
  const save = async (values: Record<string, string>) => { await ask("customers", values); say("Customer saved"); go("customers"); };
  const { field, error, busy, form } = useForm("customer", { name: filled, email, phone }, LIVE ? save : undefined);
  return <>
    <Back to="customers">All customers</Back>
    <Header title="Add customer" sub="The contact details of someone the company books for" />
    <form className="card narrow" {...form}>
      <label className="wide">Full name<input autoComplete="off" placeholder="First and last name" {...field("name")} /></label>
      <label>Email<input type="email" autoComplete="off" placeholder="The customer's own email" {...field("email")} /></label>
      <label>Phone<input type="tel" autoComplete="off" placeholder="Start with the country code" {...field("phone")} /></label>
      <p className="note wide"><b>No account or password.</b> The customer follows a shipment with its tracking number on the tracking page.</p>
      {error}
      <div className="wide end"><button className="btn" disabled={busy}>Add customer</button><button type="button" className="btn ghost" onClick={() => go("customers")}>Cancel</button></div>
    </form>
  </>;
}

export const CustomerPage = () => <>
  <Back to="customers">All customers</Back>
  <Header title="Customer" sub="The name and email show here" />
  <section className="card pairs three"><Fact label="Added" value="Not recorded" /><Fact label="Phone" value="Not given" /><Fact label="Shipments" value="0" /></section>
  <h2>Shipments for this customer</h2>
  <Table columns={SHIPMENT_COLUMNS.filter((c) => c !== "Customer")}><Empty title="No shipments yet" text="Open a shipment to see it and record an update." page="shipment" link="View the shipment page" /></Table>
</>;

export function Quotes() {
  const { nothing } = usePreview();
  return <>
    <Header title="Quote requests" sub="Sent from the Get a quote page" />
    <div className="bar"><Tabs id="quotes" names={["All", "New", "Answered", "Closed"]} /></div>
    <div className="split">
      <section className="card"><Empty title={useFiltered("quotes") || "No quote requests yet"} text="Requests show here, newest first." /></section>
      <section className="card" id="request">
        <h2>Request</h2>
        <div className="pairs">{["Customer", "Email", "Service", "Received", "From", "To"].map((l) => <Fact key={l} label={l} value="Not given" />)}<Fact label="Handled by" value="Nobody yet" /></div>
        <span className="lab">Message</span><p className="msg blank">The customer's message shows here.</p>
        <div className="acts"><button type="button" className="btn" onClick={() => nothing("sent")}><Icon name="reply" />Answer by email</button><button type="button" className="btn ghost" onClick={() => nothing()}>Take this request</button><button type="button" className="btn ghost" onClick={() => nothing()}>Close it</button></div>
        <Foot>Who answered, and when, goes into the change record.</Foot>
      </section>
    </div>
  </>;
}

export const Changes = () => <>
  <Header title="Change record" sub="Who changed what, and when" />
  <div className="bar"><Tabs id="changes" names={["All", "Staff", "Warehouse scans"]} /><Search id="changes" hint="Search by code or staff name" /></div>
  <Table columns={["Time", "Shipment", "Change", "Before", "Source", "Made by"]}><Empty title={useFiltered("changes") || "No changes yet"} text="Each update shows here with who made it and when." /></Table>
  <Foot>{LOCKED}</Foot>
</>;
