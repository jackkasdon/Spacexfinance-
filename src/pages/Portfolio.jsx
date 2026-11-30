
import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import {
  Brain,
  Satellite,
  Car,
  Sun,
  Database,
  Send,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

const investmentTypes = [
  { name: "Artificial Intelligence & Robotics", icon: Brain, description: "AI, automation and robotics technology." },
  { name: "Space & Satellite Technology", icon: Satellite, description: "Satellite communications and space infrastructure." },
  { name: "Electric Vehicles", icon: Car, description: "Electric mobility and battery technology." },
  { name: "Renewable Energy", icon: Sun, description: "Solar power and energy storage." },
  { name: "Digital Infrastructure", icon: Database, description: "Cloud computing and data infrastructure." },
];

export default function Portfolio() {
  const [selected, setSelected] = useState(investmentTypes[0].name);
  const [amount, setAmount] = useState("");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRequests() {
    const { data, error } = await supabase
      .from("investment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Unable to load investment requests.");
    } else {
      setRequests(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function submitRequest(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter a valid BTC amount greater than zero.");
      return;
    }

    if (numericAmount > 21000000) {
      setError("Enter a valid BTC amount.");
      return;
    }

    setSubmitting(true);

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setError("Please sign in again.");
      setSubmitting(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("investment_requests")
      .insert({
        user_id: user.id,
        investment_type: selected,
        amount_btc: numericAmount,
        status: "pending",
      });

    if (insertError) {
      setError(insertError.message);
    } else {
      setMessage("Investment request submitted for admin review.");
      setAmount("");
      await loadRequests();
    }

    setSubmitting(false);
  }

  function statusIcon(status) {
    if (status === "approved") return <CheckCircle size={17} />;
    if (status === "rejected") return <XCircle size={17} />;
    return <Clock size={17} />;
  }

  if (loading) {
    return <div className="markets-page">Loading investments...</div>;
  }

  return (
    <main className="markets-page investment-page">
      <header className="markets-header">
        <div>
          <span className="section-label">SPACEX FINANCE INVESTMENTS</span>
          <h1>Investment Opportunities</h1>
          <p>Explore technology investment categories and submit a request.</p>
        </div>
        <span className="market-demo-label">REQUEST ONLY</span>
      </header>

      <div className="market-disclaimer">
        Independent investment platform. Not affiliated with Elon Musk,
        SpaceX, Tesla or Starlink telecommunications. These categories
        are thematic selections only. Submitting a request does not
        transfer funds, purchase assets or guarantee returns.
      </div>

      <section className="investment-types">
        <h2>Select an investment category</h2>

        <div className="investment-grid">
          {investmentTypes.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.name}
                className={`investment-type-card ${
                  selected === item.name ? "selected" : ""
                }`}
                onClick={() => setSelected(item.name)}
              >
                <Icon size={27} />
                <strong>{item.name}</strong>
                <span>{item.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="investment-form-section">
        <h2>Submit investment request</h2>

        <form onSubmit={submitRequest}>
          <label>Selected category</label>
          <input value={selected} readOnly />

          <label>Amount (BTC)</label>
          <input
            type="number"
            min="0.00000001"
            step="0.00000001"
            placeholder="Enter BTC amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          {error && <p className="investment-error">{error}</p>}
          {message && <p className="investment-success">{message}</p>}

          <button type="submit" disabled={submitting}>
            <Send size={18} />
            {submitting ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      </section>

      <section className="investment-history">
        <h2>My investment requests</h2>

        {requests.length === 0 ? (
          <p>No investment requests submitted yet.</p>
        ) : (
          <div className="market-table">
            {requests.map((request) => (
              <div className="market-row" key={request.id}>
                <strong>{request.investment_type}</strong>
                <span>
                  {Number(request.amount_btc).toFixed(8)} BTC
                </span>
                <span>{new Date(request.created_at).toLocaleDateString()}</span>
                <span className={`investment-status ${request.status}`}>
                  {statusIcon(request.status)}
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

