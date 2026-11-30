
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  { name: "NeuralCore AI", price: 500, icon: Brain, description: "Artificial intelligence, automation and robotics." },
  { name: "AstroNova Space", price: 2500, icon: Satellite, description: "Space exploration, satellites and orbital technology." },
  { name: "VoltEdge Mobility", price: 5000, icon: Car, description: "Electric vehicles, batteries and autonomous mobility." },
  { name: "SolarNexus Energy", price: 10000, icon: Sun, description: "Solar power, renewable energy and energy storage." },
  { name: "QuantumGrid Infrastructure", price: 50000, icon: Database, description: "Cloud computing, digital networks and connectivity." },
];

export default function Portfolio() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(investmentTypes[0].name);
  const [amount, setAmount] = useState(String(investmentTypes[0].price));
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

    if (!Number.isFinite(numericAmount) || numericAmount < 500 || numericAmount > 50000) {
      setError("Investment amount must be between $500 and $50,000.");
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

    const { data: requestData, error: insertError } = await supabase
      .from("investment_requests")
      .insert({
        user_id: user.id,
        investment_type: selected,
        amount_btc: null,
        amount_usd: numericAmount,
        status: "pending",
      })
      .select("id")
      .single();

    if (insertError) {
      setError(insertError.message);
    } else {
      await loadRequests();
      navigate("/deposit", {
        state: {
          investmentType: selected,
          amountUsd: numericAmount,
          investmentRequestId: requestData.id,
        },
      });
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
                onClick={() => { setSelected(item.name); setAmount(String(item.price)); }}
              >
                <Icon size={27} />
                <strong>{item.name}</strong>
                <strong>${item.price.toLocaleString("en-US")} USD</strong>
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

          <label>Investment amount (USD)</label>
          <input
            type="number"
            min="500"
            step="0.01"
            max="50000"
            placeholder="Enter amount in USD (500 - 50000)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          {error && <p className="investment-error">{error}</p>}
          {message && <p className="investment-success">{message}</p>}

          <button type="submit" disabled={submitting}>
            <Send size={18} />
            {submitting ? "Submitting..." : "Continue to Deposit"}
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
                  {request.amount_usd != null ? `${Number(request.amount_usd).toLocaleString("en-US", { minimumFractionDigits: 2 })} USD` : `${Number(request.amount_btc).toFixed(8)} BTC`}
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

