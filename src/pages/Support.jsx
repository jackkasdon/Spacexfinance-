
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import { ArrowLeft, LifeBuoy, Send, LogOut } from "lucide-react";

export default function Support() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [category, setCategory] = useState("Account access");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
const [tickets, setTickets] = useState([]);
const [ticketsLoading, setTicketsLoading] = useState(true);
  useEffect(() => {
    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        navigate("/login");
        return;
      }

      setUser(data.user);
const { data: ticketData } = await supabase
  .from("support_tickets")
  .select("id, category, subject, status, created_at")
  .eq("user_id", data.user.id)
  .order("created_at", { ascending: false });

setTickets(ticketData || []);
setTicketsLoading(false);      
setLoading(false);
    }

    loadUser();
  }, [navigate]);

  async function submitTicket(e) {
    e.preventDefault();
    setSending(true);
    setMessage("");

    const { error } = await supabase
      .from("support_tickets")
      .insert({
        user_id: user.id,
        email: user.email,
        category,
        subject: subject.trim(),
        description: description.trim(),
        status: "open",
      });

    setSending(false);

    if (error) {
      setMessage("Unable to submit ticket: " + error.message);
      return;
    }

    setSubject("");
    setDescription("");
    setMessage("Your support ticket was submitted successfully.");
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) return <div className="dashboard-loading">Loading support...</div>;

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-brand">SPACEX FINANCE</Link>
        <nav>
          <Link to="/dashboard"><ArrowLeft size={18} /> Dashboard</Link>
          <Link to="/support" className="active"><LifeBuoy size={18} /> Support Center</Link>
        </nav>
        <button className="logout-button" onClick={logout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p>HELP & ASSISTANCE</p>
            <h1>Support Center</h1>
          </div>
        </header>

        <div className="profile-panel">
          <div className="profile-heading">
            <LifeBuoy size={28} />
            <div>
              <h2>Submit a support ticket</h2>
              <p>Describe your issue and our team can review it.</p>
            </div>
          </div>

          <form onSubmit={submitTicket} className="profile-form">
            <label>Issue category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Account access</option>
              <option>Deposit question</option>
              <option>Withdrawal question</option>
              <option>Profile settings</option>
              <option>Technical issue</option>
              <option>Other</option>
            </select>

            <label>Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Briefly describe your issue"
              required
              maxLength={120}
            />

            <label>Message</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain how we can help..."
              rows={6}
              required
              maxLength={3000}
            />

            {message && <p role="status">{message}</p>}

            <button type="submit" disabled={sending}>
              <Send size={18} />
              {sending ? "Submitting..." : "Submit ticket"}
            </button>
          </form>
                </div>

        <div className="profile-panel">
          <div className="profile-heading">
            <LifeBuoy size={28} />
            <div>
              <h2>My Support Tickets</h2>
              <p>Track the status of your submitted requests.</p>
            </div>
          </div>

          {ticketsLoading ? (
            <p>Loading your tickets...</p>
          ) : tickets.length === 0 ? (
            <p>You haven't submitted any support tickets yet.</p>
          ) : (
            <div className="support-ticket-list">
              {tickets.map((ticket) => (
                <div className="support-ticket" key={ticket.id}>
                  <div>
                    <h3>{ticket.subject}</h3>
                    <p>{ticket.category}</p>
                    <small>
                      {new Date(ticket.created_at).toLocaleString()}
                    </small>
                  </div>

                  <span className={`ticket-status ${ticket.status}`}>
                    {ticket.status.replace("_", " ")}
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

