
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabase";
import {
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  LogOut,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function Admin() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
const [activityLogs, setActivityLogs] = useState([]); 
 const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [admin, setAdmin] = useState(false);
  const [reviewing, setReviewing] = useState("");
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [adjustmentType, setAdjustmentType] = useState("add");
  const [adjustmentAmount, setAdjustmentAmount] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [adjusting, setAdjusting] = useState(false);
  const [userBalances, setUserBalances] = useState({});
  async function loadRequests() {
    setError("");
    setMessage("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      navigate("/login");
      return;
    }

    const { data: adminRecord, error: adminError } =
      await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (adminError || !adminRecord) {
      setAdmin(false);
      setError("Administrator access denied.");
      setLoading(false);
      return;
    }

    setAdmin(true);

    const [depositResult, withdrawalResult] = await Promise.all([
      supabase
        .from("deposit_requests")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("withdrawal_requests")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (depositResult.error) {
      setError(depositResult.error.message);
    } else {
      const requests = await Promise.all(
        (depositResult.data || []).map(async (deposit) => {
          const { data: proof } = await supabase.storage
            .from("deposit-proofs")
            .createSignedUrl(deposit.proof_path, 300);

          return {
            ...deposit,
            proofUrl: proof?.signedUrl || null,
          };
        })
      );
const { data: activityData, error: activityError } =
  await supabase
    .from("admin_activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

if (activityError) {
  setError(activityError.message);
} else {
  setActivityLogs(activityData || []);
}
      setDeposits(requests);
    }

    if (withdrawalResult.error) {
      setError((previous) =>
        previous
          ? `${previous} | ${withdrawalResult.error.message}`
          : withdrawalResult.error.message
      );
    } else {
      setWithdrawals(withdrawalResult.data || []);
    }

    setLoading(false);
  }
  async function loadUsers() {
    const { data, error } = await supabase.rpc("admin_list_users");

    if (error) {
      setError(error.message);
      return;
    }

    const userList = data || [];
    setUsers(userList);

    const balanceMap = {};

    for (const user of userList) {
      const { data: balanceData, error: balanceError } = await supabase
        .from("account_balances_usd")
        .select("balance_usd")
        .eq("user_id", user.user_id)
        .maybeSingle();

      if (!balanceError) {
        balanceMap[user.user_id] = Number(balanceData?.balance_usd || 0);
      }
    }

    setUserBalances(balanceMap);
  }
  useEffect(() => {
  loadRequests();
  loadUsers();
}, []);

  async function reviewRequest(type, requestId, status) {
    const note = window.prompt(
      `Optional admin note for this ${status} decision:`
    );

    if (note === null) return;

    const confirmed = window.confirm(
      `Are you sure you want to ${status} this ${type} request?`
    );

    if (!confirmed) return;

    const key = `${type}-${requestId}`;
    setReviewing(key);
    setError("");
    setMessage("");

    const functionName =
      type === "deposit"
        ? "review_deposit_request"
        : "review_withdrawal_request";

    const { error: reviewError } = await supabase.rpc(
      functionName,
      {
        p_request_id: requestId,
        p_status: status,
        p_admin_note: note.trim() || null,
      }
    );

    if (reviewError) {
      setError(reviewError.message);
    } else {
      setMessage(
        `${type === "deposit" ? "Deposit" : "Withdrawal"} request ${status}.`
      );
      await loadRequests();
    }

    setReviewing("");
  }
  async function handleBalanceAdjustment(e) {
    e.preventDefault();

    if (!selectedUser) {
      setError("Please select a user first.");
      return;
    }

    const amount = Number(adjustmentAmount);

    if (
      !Number.isFinite(amount) ||
      amount < 0 ||
      (adjustmentType !== "set" && amount <= 0)
    ) {
      setError("Enter a valid USD amount.");
      return;
    }

    if (!adjustmentReason.trim() || adjustmentReason.trim().length < 5) {
      setError("Please provide a reason of at least 5 characters.");
      return;
    }

    const confirmed = window.confirm(
      `Confirm ${adjustmentType} adjustment of $${amount.toFixed(2)} for ${selectedUser.email}?`
    );

    if (!confirmed) return;

    setAdjusting(true);
    setError("");
    setMessage("");

    const { data, error } = await supabase.rpc(
      "admin_adjust_user_balance",
      {
        p_user_id: selectedUser.user_id,
        p_adjustment_type: adjustmentType,
        p_amount_usd: amount,
        p_reason: adjustmentReason.trim(),
      }
    );

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        `Balance updated successfully. New recorded balance: $${Number(data.new_balance_usd).toFixed(2)}`
      );

      setAdjustmentAmount("");
      setAdjustmentReason("");
      await loadUsers();
    }

    setAdjusting(false);
  }
  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) {
    return <div className="admin-page">Loading admin dashboard...</div>;
  }

  if (!admin) {
    return (
      <div className="admin-page">
        <h2>Access denied</h2>
        <p>{error}</p>
        <Link to="/dashboard">Return to dashboard</Link>
      </div>
    );
  }

  const pendingDeposits = deposits.filter(
    (item) => item.status === "pending"
  ).length;

  const pendingWithdrawals = withdrawals.filter(
    (item) => item.status === "pending"
  ).length;

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <ShieldCheck size={28} />
          <h1>SPACEX FINANCE Admin</h1>
          <p>Deposit and withdrawal review center</p>
        </div>

        <button onClick={handleLogout}>
          <LogOut size={17} /> Sign out
        </button>
      </header>

      <section className="admin-summary">
        <div>
          <span>Total deposits</span>
          <h2>{deposits.length}</h2>
        </div>

        <div>
          <span>Pending deposits</span>
          <h2>{pendingDeposits}</h2>
        </div>

        <div>
          <span>Total withdrawals</span>
          <h2>{withdrawals.length}</h2>
        </div>

        <div>
          <span>Pending withdrawals</span>
          <h2>{pendingWithdrawals}</h2>
        </div>
      </section>

      {error && <p className="admin-error">{error}</p>}
      {message && <p className="admin-success">{message}</p>}

      <div className="admin-section-heading">
        <h2>Request management</h2>

        <button
          onClick={() => {
            setLoading(true);
            loadRequests();
          }}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

        <h2>Deposit requests</h2>  <h2>Deposit requests</h2><section className="admin-deposits">
        <h2>Deposit requests</h2>

        {deposits.length === 0 ? (
          <p>No deposit requests have been submitted yet.</p>
        ) : (
          deposits.map((deposit) => (
            <article className="admin-deposit-card" key={deposit.id}>
              <div className="admin-deposit-top">
                <strong>{deposit.amount_btc} BTC</strong>
                <span className={`status-${deposit.status}`}>
                  {deposit.status}
                </span>
              </div>

              <p>
                <strong>TXID:</strong>
                <code>{deposit.txid}</code>
              </p>

              <p>
                <strong>User ID:</strong>
                <code>{deposit.user_id}</code>
              </p>

              <p>
                <Clock size={15} />
                {new Date(deposit.created_at).toLocaleString()}
              </p>

              {deposit.proofUrl ? (
                <a
                  href={deposit.proofUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View payment screenshot
                  <ExternalLink size={15} />
                </a>
              ) : (
                <p>Proof image unavailable.</p>
              )}

              {deposit.admin_note && (
                <p>
                  <strong>Admin note:</strong> {deposit.admin_note}
                </p>
              )}

              {deposit.status === "pending" && (
                <div className="admin-review-actions">
                  <button
                    disabled={reviewing === `deposit-${deposit.id}`}
                    onClick={() =>
                      reviewRequest("deposit", deposit.id, "approved")
                    }
                  >
                    <CheckCircle size={16} /> Approve
                  </button>

                  <button
                    disabled={reviewing === `deposit-${deposit.id}`}
                    onClick={() =>
                      reviewRequest("deposit", deposit.id, "rejected")
                    }
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </section>

      <section className="admin-deposits">
        <h2>Withdrawal requests</h2>

        {withdrawals.length === 0 ? (
          <p>No withdrawal requests have been submitted yet.</p>
        ) : (
          withdrawals.map((withdrawal) => (
            <article className="admin-deposit-card" key={withdrawal.id}>
              <div className="admin-deposit-top">
                <strong>{withdrawal.amount_btc} BTC</strong>
                <span className={`status-${withdrawal.status}`}>
                  {withdrawal.status}
                </span>
              </div>

              <p>
                <strong>Wallet address:</strong>
                <code>{withdrawal.wallet_address}</code>
              </p>

              <p>
                <strong>User ID:</strong>
                <code>{withdrawal.user_id}</code>
              </p>

              <p>
                <Clock size={15} />
                {new Date(withdrawal.created_at).toLocaleString()}
              </p>

              {withdrawal.admin_note && (
                <p>
                  <strong>Admin note:</strong> {withdrawal.admin_note}
                </p>
              )}

              {withdrawal.status === "pending" && (
                <div className="admin-review-actions">
                  <button
                    disabled={reviewing === `withdrawal-${withdrawal.id}`}
                    onClick={() =>
                      reviewRequest(
                        "withdrawal",
                        withdrawal.id,
                        "approved"
                      )
                    }
                  >
                    <CheckCircle size={16} /> Approve
                  </button>

                  <button
                    disabled={reviewing === `withdrawal-${withdrawal.id}`}
                    onClick={() =>
                      reviewRequest(
                        "withdrawal",
                        withdrawal.id,
                        "rejected"
                      )
                    }
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </section>
      <section className="admin-deposits">
        <h2>Admin Activity Log</h2>
        <p>Latest 100 administrator actions.</p>

        {activityLogs.length === 0 ? (
          <p>No administrator activity recorded yet.</p>
        ) : (
          activityLogs.map((log) => (
            <article className="admin-deposit-card" key={log.id}>
              <div className="admin-deposit-top">
                <strong>
                  {log.request_type} {log.action}
                </strong>
                <span className={`status-${log.action}`}>
                  {log.action}
                </span>
              </div>

              <p>
                <strong>Admin ID:</strong>{" "}
                <code>{log.admin_user_id}</code>
              </p>

              <p>
                <strong>Request ID:</strong>{" "}
                <code>{log.request_id}</code>
              </p>

              <p>
                <Clock size={15} />
                {new Date(log.created_at).toLocaleString()}
              </p>

              <p>
                <strong>Admin note:</strong>{" "}
                {log.admin_note || "No note provided"}
              </p>
            </article>
          ))
        )}
      </section>
      <p className="admin-warning">
        Deposit approval does not automatically credit an account.
        Withdrawal approval does not confirm that a BTC transfer was made.
        Verify blockchain transactions independently before taking action.
      </p>
    </main>
  );
}

