
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import {
  User,
  ArrowLeft,
  Save,
  LogOut,
  Wallet,
  BriefcaseBusiness,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState([]);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        navigate("/login");
        return;
      }

      setUser(data.user);
      setName(data.user.user_metadata?.full_name || "");

      const [balanceResult, investmentResult] = await Promise.all([
        supabase
          .from("account_balances")
          .select("balance_btc")
          .eq("user_id", data.user.id)
          .maybeSingle(),

        supabase
          .from("investment_requests")
          .select("id, investment_type, amount_btc, status, created_at, admin_note")
          .order("created_at", { ascending: false }),
      ]);

      if (balanceResult.error) {
        setDataError("Unable to load account balance.");
      } else {
        setBalance(Number(balanceResult.data?.balance_btc || 0));
      }

      if (investmentResult.error) {
        setDataError("Unable to load investment requests.");
      } else {
        setInvestments(investmentResult.data || []);
      }

      setLoading(false);
    }

    loadProfile();
  }, [navigate]);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const updates = {
      data: { full_name: name.trim() },
    };

    if (password.trim()) {
      if (password.length < 8) {
        setMessage("Password must be at least 8 characters.");
        setSaving(false);
        return;
      }

      updates.password = password;
    }

    const { data, error } = await supabase.auth.updateUser(updates);

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setUser(data.user);
    setPassword("");
    setMessage("Profile updated successfully.");
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  function statusIcon(status) {
    if (status === "approved") return <CheckCircle size={17} />;
    if (status === "rejected") return <XCircle size={17} />;
    return <Clock size={17} />;
  }

  if (loading) {
    return <div className="dashboard-loading">Loading profile...</div>;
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
          <Link to="/portfolio">
            <BriefcaseBusiness size={18} /> Investments
          </Link>
          <Link to="/profile" className="active">
            <User size={18} /> My Profile
          </Link>
        </nav>

        <button className="logout-button" onClick={logout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p>ACCOUNT SETTINGS</p>
            <h1>My Profile</h1>
          </div>
        </header>

        <div className="profile-summary-grid">
          <article className="profile-summary-card">
            <Wallet size={25} />
            <p>Recorded Account Balance</p>
            <h2>{balance.toFixed(8)} BTC</h2>
            <span>Based on ledger entries</span>
          </article>

          <article className="profile-summary-card">
            <BriefcaseBusiness size={25} />
            <p>Investment Requests</p>
            <h2>{investments.length}</h2>
            <span>Submitted requests</span>
          </article>
        </div>

        {dataError && (
          <p className="profile-data-error">{dataError}</p>
        )}

        <div className="profile-panel">
          <div className="profile-heading">
            <User size={28} />
            <div>
              <h2>Personal information</h2>
              <p>Manage your account details.</p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="profile-form">
            <label>Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />

            <label>Email address</label>
            <input value={user.email || ""} disabled />
            <p className="profile-hint">
              Email changes are not available here.
            </p>

            <label>New password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              autoComplete="new-password"
            />

            {message && <p role="status">{message}</p>}

            <button type="submit" disabled={saving}>
              <Save size={18} />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>

        <section className="profile-investments">
          <div className="profile-heading">
            <BriefcaseBusiness size={27} />
            <div>
              <h2>My Investments</h2>
              <p>Your submitted investment categories and request statuses.</p>
            </div>
          </div>

          {investments.length === 0 ? (
            <p className="profile-empty">
              You have not submitted any investment requests yet.
            </p>
          ) : (
            <div className="profile-investment-list">
              {investments.map((item) => (
                <article
                  className="profile-investment-item"
                  key={item.id}
                >
                  <div>
                    <h3>{item.investment_type}</h3>
                    <p>
                      {Number(item.amount_btc).toFixed(8)} BTC
                    </p>
                    <span>
                      Submitted:{" "}
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>

                    {item.admin_note && (
                      <p className="profile-admin-note">
                        Admin note: {item.admin_note}
                      </p>
                    )}
                  </div>

                  <span className={`investment-status ${item.status}`}>
                    {statusIcon(item.status)}
                    {item.status}
                  </span>
                </article>
              ))}
            </div>
          )}

          <Link to="/portfolio" className="profile-investment-link">
            View investment opportunities
          </Link>
        </section>
      </section>
    </main>
  );
}

