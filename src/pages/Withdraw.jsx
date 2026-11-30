import { useEffect, useState } from "react";
import { validate } from "bitcoin-address-validation";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import {
  ArrowLeft,
  ArrowUpFromLine,
  LogOut,
  Clock,
} from "lucide-react";

export default function Withdraw() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [amount, setAmount] = useState("");
  const [wallet, setWallet] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
const [requests, setRequests] = useState([]);
const [historyLoading, setHistoryLoading] = useState(true);
    useEffect(() => {
    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        console.error("Authentication error:", error?.message);
        setLoading(false);
        navigate("/login");
        return;
      }

      setUser(data.user);

      const {
        data: history,
        error: historyError,
      } = await supabase
        .from("withdrawal_requests")
        .select(
          "id, amount_btc, wallet_address, status, created_at, admin_note"
        )
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      if (historyError) {
        console.error(
          "Withdrawal history error:",
          historyError.message
        );
      } else {
        setRequests(history || []);
      }

      setHistoryLoading(false);
      setLoading(false);
    }

    loadUser();
  }, [navigate]);

  async function submitRequest(e) {
    e.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setMessage("Enter a valid withdrawal amount.");
      return;
    }

    if (!validate(wallet.trim(), "mainnet")) {
  setMessage("Enter a valid Bitcoin mainnet wallet address.");
  return;
}

    setSending(true);
    setMessage("");

    const { error } = await supabase
      .from("withdrawal_requests")
      .insert({
        user_id: user.id,
        amount_btc: value,
        wallet_address: wallet.trim(),
        status: "pending",
      });

    setSending(false);

    if (error) {
  if (error.code === "23505") {
    setMessage(
      "You already have a pending withdrawal request. Please wait for it to be reviewed."
    );
  } else {
    setMessage("Request failed: " + error.message);
  }

  return;
}

    setAmount("");
setWallet("");
setMessage("Your withdrawal request was submitted for review.");

const { data: updatedRequests, error: historyError } =
  await supabase
    .from("withdrawal_requests")
    .select("id, amount_btc, wallet_address, status, created_at, admin_note")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

if (!historyError) {
  setRequests(updatedRequests || []);
}
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) {
    return <div className="dashboard-loading">Loading withdrawal...</div>;
  }

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-brand">
          SPACEX FINANCE
        </Link>

        <nav>
          <Link to="/dashboard">
            <ArrowLeft size={18} /> Dashboard
          </Link>
          <Link to="/withdraw" className="active">
            <ArrowUpFromLine size={18} /> Withdraw
          </Link>
        </nav>

        <button className="logout-button" onClick={logout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p>ACCOUNT SERVICES</p>
            <h1>Withdraw Bitcoin</h1>
          </div>
        </header>

        <div className="profile-panel">
          <div className="profile-heading">
            <ArrowUpFromLine size={28} />
            <div>
              <h2>Withdrawal Request</h2>
              <p>Submit your request for administrative review.</p>
            </div>
          </div>

          <form onSubmit={submitRequest} className="profile-form">
            <label>Withdrawal amount (BTC)</label>
            <input
              type="number"
              step="0.00000001"
              min="0.00000001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.001"
              required
            />

            <label>Bitcoin receiving wallet</label>
            <input
              type="text"
              value={wallet}
              onChange={(e) => setWallet(e.target.value)}
              placeholder="Enter your BTC wallet address"
              required
            />

            <button type="submit" disabled={sending}>
              <ArrowUpFromLine size={18} />
              {sending ? "Submitting..." : "Submit withdrawal request"}
            </button>

            {message && <p role="status">{message}</p>}
          </form>

          <p className="withdrawal-notice">
            <Clock size={17} />
            All requests are pending until reviewed and verified.
            Submitting a request does not transfer Bitcoin.
          </p>
                </div>

        <div className="profile-panel">
          <div className="profile-heading">
            <Clock size={28} />
            <div>
              <h2>My Withdrawal History</h2>
              <p>Track your submitted withdrawal requests.</p>
            </div>
          </div>

          {historyLoading ? (
            <p>Loading withdrawal history...</p>
          ) : requests.length === 0 ? (
            <p>You haven't submitted any withdrawal requests yet.</p>
          ) : (
            <div className="support-ticket-list">
              {requests.map((request) => (
                <div className="support-ticket" key={request.id}>
                  <div>
                    <h3>{Number(request.amount_btc).toFixed(8)} BTC</h3>
                    <p>Wallet: {request.wallet_address}</p>
                    <small>
                      {new Date(request.created_at).toLocaleString()}
                    </small>
                    {request.admin_note && (
                      <p>Admin note: {request.admin_note}</p>
                    )}
                  </div>

                  <span className={`ticket-status ${request.status}`}>
                    {request.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      
    </main>
  );
}
