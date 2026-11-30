
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabase";
import {
  Wallet,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  LogOut,
  LayoutDashboard,
  User,
  Activity,
  Clock,
    Receipt,
  BriefcaseBusiness,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
const [balance, setBalance] = useState(0);  
const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        navigate("/login");
        return;
      }

      setUser(data.user);
const { data: balanceData, error: balanceError } = await supabase
  .from("account_balances")
  .select("balance_btc")
  .eq("user_id", data.user.id)
  .maybeSingle();

if (balanceError) {
  console.error("Balance loading error:", balanceError);
  setHistoryError("Unable to load account balance.");
} else {
  setBalance(Number(balanceData?.balance_btc || 0));
}
      const [depositResult, withdrawalResult] = await Promise.all([
        supabase
          .from("deposit_requests")
          .select("id, amount_btc, status, created_at")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("withdrawal_requests")
          .select("id, amount_btc, status, created_at")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false }),
      ]);

      if (depositResult.error || withdrawalResult.error) {
        console.error(
          "Dashboard history error:",
          depositResult.error || withdrawalResult.error
        );
        setHistoryError("Unable to load account activity.");
      } else {
        setDeposits(depositResult.data || []);
        setWithdrawals(withdrawalResult.data || []);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [navigate]);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) {
    return <div className="dashboard-loading">Loading account...</div>;
  }

  const name =
    user?.user_metadata?.full_name ||
    user?.email ||
    "Account holder";

  const approvedDeposits = deposits.filter(
    (item) => item.status === "approved"
  );

  const approvedWithdrawals = withdrawals.filter(
    (item) => item.status === "approved"
  );

  const pendingCount = [...deposits, ...withdrawals].filter(
    (item) => item.status === "pending"
  ).length;


  const recentActivity = [
    ...deposits.map((item) => ({ ...item, type: "Deposit" })),
    ...withdrawals.map((item) => ({ ...item, type: "Withdrawal" })),
  ]
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 5);

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">SPACEX FINANCE</Link>

        <nav>
          <a href="#overview" className="active">
            <LayoutDashboard size={18} /> Overview
          </a>
          <a href="#portfolio">
            <Wallet size={18} /> Portfolio
          </a>
          <Link to="/portfolio">
            <BriefcaseBusiness size={18} /> Investments
          </Link>          
<a href="#activity">
            <Activity size={18} /> Activity
          </a>

          <Link to="/deposit">
            <ArrowDownToLine size={18} /> Deposit Bitcoin
          </Link>
          <Link to="/withdraw">
            <ArrowUpFromLine size={18} /> Withdraw Bitcoin
          </Link>
          <Link to="/transactions">
            <Receipt size={18} /> Transactions
          </Link>
          <Link to="/profile">
            <User size={18} /> My Profile
          </Link>
          <Link to="/support">
            <Activity size={18} /> Support Center
          </Link>
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>

      <section className="dashboard-main" id="overview">
        <header className="dashboard-header">
          <div>
            <p>ACCOUNT OVERVIEW</p>
            <h1>Welcome, {name}</h1>
          </div>
          <div className="dashboard-user">
            <User size={20} />
            <span>{user?.email}</span>
          </div>
        </header>

        <div className="dashboard-notice">
          Account request records only. These figures are not a verified
          wallet balance, available funds or investment returns.
        </div>

        <div className="dashboard-cards">
          <article className="dashboard-card">
  <Wallet size={22} />
  <p>Recorded Account Balance</p>
  <h2>{balance.toFixed(8)} BTC</h2>
  <span>Based on verified ledger entries</span>
</article>

          <article className="dashboard-card">
  <ArrowUpFromLine size={22} />
  <p>Approved withdrawal requests</p>
  <h2>{approvedWithdrawals.length}</h2>
  <span>Approved requests</span>
</article>

          <article className="dashboard-card">
            <Clock size={22} />
            <p>Pending requests</p>
            <h2>{pendingCount}</h2>
            <span>Awaiting review</span>
          </article>
        </div>

        <section className="dashboard-section" id="portfolio">
          <h2>Quick actions</h2>

          <div className="dashboard-actions">
            <Link to="/deposit">
              <ArrowDownToLine size={20} />
              Deposit Bitcoin
            </Link>

            <Link to="/withdraw">
              <ArrowUpFromLine size={20} />
              Withdraw Bitcoin
            </Link>

            <Link to="/markets">
              <TrendingUp size={20} />
              Explore markets
            </Link>

            <Link to="/transactions">
              <Receipt size={20} />
              View transactions
            </Link>
          </div>
        </section>

        <section className="dashboard-section" id="activity">
          <h2>Recent activity</h2>

          {historyError ? (
            <p className="empty-activity">{historyError}</p>
          ) : recentActivity.length === 0 ? (
            <p className="empty-activity">
              No account activity to display yet.
            </p>
          ) : (
            <div className="market-table">
              {recentActivity.map((item) => (
                <div className="market-row" key={`${item.type}-${item.id}`}>
                  <strong>
                    {item.type === "Deposit" ? (
                      <ArrowDownToLine size={16} />
                    ) : (
                      <ArrowUpFromLine size={16} />
                    )}
                    {" "}{item.type}
                  </strong>

                  <span>
                    {Number(item.amount_btc).toFixed(8)} BTC
                  </span>

                  <span>
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>

                  <span className={`ticket-status ${item.status}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p>
            <Link to="/transactions">View all transactions →</Link>
          </p>
        </section>
      </section>
    </main>
  );
}

