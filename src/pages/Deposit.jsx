import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "../supabase";
import { Copy, Bitcoin, Upload, Clock } from "lucide-react";

const BTC_ADDRESS =
  "bc1q5dcquajve5mcx5hphhnlywkkk62r9rhzzkgaq6";

export default function Deposit() {
  const location = useLocation();
  const investment = location.state;
  const [amount, setAmount] = useState("");
  const [txid, setTxid] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(BTC_ADDRESS);
      setMessage("Bitcoin address copied.");
      setError("");
    } catch {
      setError("Copy failed. Please copy the address manually.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    const btcAmount = Number(amount);

    if (!Number.isFinite(btcAmount) || btcAmount <= 0) {
      setError("Enter a valid BTC amount.");
      return;
    }

    if (!/^[a-fA-F0-9]{64}$/.test(txid.trim())) {
  setError("Enter a valid 64-character Bitcoin transaction ID.");
  return;
}

    if (!file) {
      setError("Upload your payment screenshot.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Screenshot must be smaller than 5 MB.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Upload a JPG, PNG, or WEBP image.");
      return;
    }

    setLoading(true);

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in before submitting a deposit.");
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath =
        `${user.id}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("deposit-proofs")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("deposit_requests")
        .insert({
          user_id: user.id,
          amount_btc: btcAmount,
          txid: txid.trim(),
          receiving_address: BTC_ADDRESS,
          proof_path: filePath,
          status: "pending",
        });

      if (insertError) {
        await supabase.storage
          .from("deposit-proofs")
          .remove([filePath]);

        throw insertError;
      }

      setMessage(
        "Deposit submitted successfully. Your request is pending verification."
      );

      setAmount("");
      setTxid("");
      setFile(null);
      e.target.reset();
    } catch (err) {
  if (err.code === "23505") {
    setError(
      "This Bitcoin transaction ID has already been submitted. Please check your TXID."
    );
  } else {
    setError(err.message || "Could not submit deposit.");
  }
} finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-icon">
          <Bitcoin size={30} />
        </div>

        <h1>Bitcoin Deposit</h1>

        <p>
          Send Bitcoin to the wallet below, then submit your
          transaction details for verification.
        </p>

        {investment?.investmentType && investment?.amountUsd && (
          <div className="deposit-wallet">
            <span>Selected investment</span>
            <strong>{investment.investmentType}</strong>
            <span>Requested amount</span>
            <strong>
              {Number(investment.amountUsd).toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </strong>
          </div>
        )}

        <div className="deposit-wallet">
          <span>BTC receiving address</span>

          <code>{BTC_ADDRESS}</code>

          <button type="button" onClick={copyAddress}>
            <Copy size={16} /> Copy address
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Amount sent (BTC)</label>

          <input
            className="auth-input"
            type="number"
            step="0.00000001"
            min="0.00000001"
            placeholder="0.001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <label>Bitcoin transaction ID (TXID)</label>

          <input
            className="auth-input"
            type="text"
            placeholder="Enter your transaction ID"
            value={txid}
            onChange={(e) => setTxid(e.target.value)}
            required
          />

          <label>Payment screenshot</label>

          <input
            className="auth-input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
          >
            <Upload size={17} />
            {loading ? "Submitting..." : "Submit deposit"}
          </button>
        </form>

        {message && (
          <p className="auth-success">{message}</p>
        )}

        {error && (
          <p className="auth-error">{error}</p>
        )}

        <div className="deposit-notice">
          <Clock size={17} />
          <span>
            Deposits remain pending until an administrator
            independently verifies the blockchain transaction.
            Screenshots alone do not confirm payment.
          </span>
        </div>
      </section>
    </main>
  );
}
