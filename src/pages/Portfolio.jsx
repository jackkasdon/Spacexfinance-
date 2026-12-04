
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
  {
    name: "NeuralCore AI",
    min: 5000,
    max: 10000,
    icon: Brain,
    description: "Artificial intelligence, automation and robotics.",
    details: "Technology category focused on AI, automation and robotics."
  },
  {
    name: "AstroNova Space",
    min: 15000,
    max: 25000,
    icon: Satellite,
    description: "Space exploration, satellites and orbital technology.",
    details: "Technology category focused on space exploration and satellite systems."
  },
  {
    name: "VoltEdge Mobility",
    min: 30000,
    max: 50000,
    icon: Car,
    description: "Electric vehicles, batteries and autonomous mobility.",
    details: "Technology category focused on electric mobility and battery systems."
  },
  {
    name: "SolarNexus Energy",
    min: 55000,
    max: 100000,
    icon: Sun,
    description: "Solar power, renewable energy and energy storage.",
    details: "Technology category focused on renewable energy and storage."
  },
  {
    name: "QuantumGrid Infrastructure",
    min: 100000,
    max: 250000,
    icon: Database,
    description: "Cloud computing, digital networks and connectivity.",
    details: "Technology category focused on digital and computing infrastructure."
  },
];

export default function Portfolio() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(investmentTypes[0].name);
const [expandedInvestment, setExpandedInvestment] = useState("");
const [amount, setAmount] = useState(String(investmentTypes[0].min));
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

    const selectedInvestment = investmentTypes.find(
  (item) => item.name === selected
);

if (
  !selectedInvestment ||
  !Number.isFinite(numericAmount) ||
  numericAmount < selectedInvestment.min ||
  numericAmount > selectedInvestment.max
) {
  setError(
    `Investment amount must be between $${selectedInvestment?.min.toLocaleString()} and $${selectedInvestment?.max.toLocaleString()}.`
  );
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
      const expanded = expandedInvestment === item.name;

      return (
        <button
          type="button"
          key={item.name}
          className={`investment-type-card ${
            selected === item.name ? "selected" : ""
          }`}
          onClick={() => {
            setSelected(item.name);
            setAmount(String(item.min));
            setError("");
            setExpandedInvestment(expanded ? "" : item.name);
          }}
        >
          <Icon size={27} />
          <strong>{item.name}</strong>

          <strong>
            ${item.min.toLocaleString("en-US")} – $
            {item.max.toLocaleString("en-US")} USD
          </strong>

          <span>{item.description}</span>

          <span>{expanded ? "Hide details ▲" : "View details ▼"}</span>

          {expanded && (
            <div className="investment-details">
              <p>{item.details}</p>
              <p>
                <strong>Minimum:</strong> $
                {item.min.toLocaleString("en-US")} USD
              </p>
              <p>
                <strong>Maximum:</strong> $
                {item.max.toLocaleString("en-US")} USD
              </p>
              <p>
                <strong>Investment status:</strong> Request only
              </p>
             <p>
  <strong>Return rate:</strong> 20% total
</p>
<p>
  <strong>Investment duration:</strong> 3 months
</p>
<p>
  <strong>Estimated profit:</strong> $
  {(item.min * 0.20).toLocaleString("en-US")} – $
  {(item.max * 0.20).toLocaleString("en-US")} USD
</p>
<p>
  <strong>Total payout:</strong> $
  {(item.min * 1.20).toLocaleString("en-US")} – $
  {(item.max * 1.20).toLocaleString("en-US")} USD
</p>
<p>
  Payout figures are stated projections based on the selected amount
  and are subject to the platform's actual contractual and financial obligations.
</p>
            </div>
          )}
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
            min={investmentTypes.find((item) => item.name === selected).min}
step="0.01"
max={investmentTypes.find((item) => item.name === selected).max}
placeholder="Enter amount within the selected investment range"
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

