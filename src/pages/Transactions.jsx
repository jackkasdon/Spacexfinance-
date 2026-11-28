
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  Receipt,
} from "lucide-react";
import { supabase } from "../supabase";

export default function Transactions() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTransactions() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        navigate("/login");
        return;
      }

      const userId = authData.user.id;

      const [depositsResult, withdrawalsResult] =
        await Promise.all([
          supabase
            .from("deposit_requests")
            .select("id, amount_btc, status, created_at, txid")
            .eq("user_id", userId),

          supabase
            .from("withdrawal_requests")
            .select(
              "id, amount_btc, status, created_at, wallet_address"
            )
            .eq("user_id", userId),
        ]);

      if (depositsResult.error || withdrawalsResult.error) {
        console.error(
          "Transaction loading error:",
          depositsResult.error || withdrawalsResult.error
        );
        setError("Unable to load transaction records.");
        setLoading(false);
        return;
      }

      const deposits = (depositsResult.data || []).map((item) => ({
        ...item,
        type: "Deposit",
        reference: item.txid,
      }));

      const withdrawals = (withdrawalsResult.data || []).map(
        (item) => ({
          ...item,
          type: "Withdrawal",
          reference: item.wallet_address,
        })
      );

      const combined = [...deposits, ...withdrawals].sort(
        (a, b) =>
          new Date(b.created_at) - new Date(a.created_at)
      );

      setTransactions(combined);
      setLoading(false);
    }

    loadTransactions();
  }, [navigate]);

  const deposits = transactions.filter(
    (item) => item.type === "Deposit" && item.status === "approved"
  );

  const withdrawals = transactions.filter(
    (item) =>
      item.type === "Withdrawal" && item.status === "approved"
  );

  const pending = transactions.filter(
    (item) => item.status === "pending"
  );

  const totalDeposits = deposits.reduce(
    (sum, item) => sum + Number(item.amount_btc),
    0
  );

  const totalWithdrawals = withdrawals.reduce(
    (sum, item) => sum + Number(item.amount_btc),
    0
  );

  return (
    <main className="markets-page">
      <header className="markets-header">
        <div>
          <span className="section-label">ACCOUNT RECORDS</span>
          <h1>Transactions</h1>
          <p>Review your deposits and withdrawal requests.</p>
        </div>
        <span className="market-demo-label">ACCOUNT HISTORY</span>
      </header>

      <div className="market-disclaimer">
        These are request records, not proof of completed payments.
        Withdrawals are not transferred automatically.
      </div>

      <section className="dashboard-cards">
        <article className="dashboard-card">
          <ArrowDownToLine size={22} />
          <p>Approved deposit requests</p>
          <h2>{totalDeposits.toFixed(8)} BTC</h2>
          <span>{deposits.length} approved requests</span>
        </article>

        <article className="dashboard-card">
          <ArrowUpFromLine size={22} />
          <p>Approved withdrawal requests</p>
          <h2>{totalWithdrawals.toFixed(8)} BTC</h2>
          <span>{withdrawals.length} approved requests</span>
        </article>

        <article className="dashboard-card">
          <Clock size={22} />
          <p>Pending requests</p>
          <h2>{pending.length}</h2>
          <span>Awaiting review</span>
        </article>
      </section>

      <section className="market-assets-section">
        <div className="market-assets-heading">
          <div>
            <h2>Transaction history</h2>
            <p>Your recorded deposit and withdrawal requests</p>
          </div>
          <Receipt size={22} />
        </div>

        {loading ? (
          <div className="empty-activity">
            <p>Loading transaction history...</p>
          </div>
        ) : error ? (
          <div className="empty-activity">
            <p>{error}</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-activity">
            <Receipt size={35} />
            <h3>No transactions yet</h3>
            <p>Your deposit and withdrawal records will appear here.</p>
          </div>
        ) : (
          <div className="market-table">
            {transactions.map((transaction) => (
              <div key={`${transaction.type}-${transaction.id}`} className="market-row">
                <strong>{transaction.type}</strong>

                <span>
                  {Number(transaction.amount_btc).toFixed(8)} BTC
                </span>

                <span>
                  {new Date(transaction.created_at).toLocaleString()}
                </span>

                <span className={`ticket-status ${transaction.status}`}>
                  {transaction.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

