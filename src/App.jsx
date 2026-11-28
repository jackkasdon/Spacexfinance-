
import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Globe,
  Wallet,
  BarChart3,
  ChevronRight,
  Activity,
  LockKeyhole,
} from "lucide-react";
import { supabase } from "./supabase";

import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Support from "./pages/Support";
import Markets from "./pages/Markets";
import Portfolio from "./pages/Portfolio";
import Transactions from "./pages/Transactions";
import Deposit from "./pages/Deposit";
import Withdraw from "./pages/Withdraw";
import Admin from "./pages/Admin";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import "./App.css";

const assets = [
  { name: "Bitcoin", symbol: "BTC", id: "bitcoin" },
  { name: "Ethereum", symbol: "ETH", id: "ethereum" },
  { name: "Solana", symbol: "SOL", id: "solana" },
  { name: "BNB", symbol: "BNB", id: "binancecoin" },
];

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
const [marketPrices, setMarketPrices] = useState({});
const [marketLoading, setMarketLoading] = useState(true);
const [marketError, setMarketError] = useState("");

useEffect(() => {
  let active = true;

  async function loadPrices() {
    try {
      const ids = assets.map((asset) => asset.id).join(",");

      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
      );

      if (!response.ok) {
        throw new Error("Market prices are temporarily unavailable.");
      }

      const data = await response.json();

      if (active) {
        setMarketPrices(data);
        setMarketError("");
      }
    } catch (error) {
      if (active) setMarketError(error.message);
    } finally {
      if (active) setMarketLoading(false);
    }
  }

  loadPrices();

  const interval = setInterval(loadPrices, 60000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, []);
  return (
    <div className="site">
      <header className="navbar">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">S</span>
          <span>STARLINK<span className="brand-light">.</span></span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#markets" onClick={closeMenu}>Markets</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <Link to="/about" onClick={closeMenu}>About</Link>
          <a href="#contact" onClick={closeMenu}>Contact</a>
        </nav>

        <div className="nav-actions">
          <Link to="/login" className="login-link">Log in</Link>
          <Link to="/register" className="button button-small">Get Started</Link>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="status-dot"></span>
              YOUR INDEPENDENT FINANCIAL PLATFORM
            </div>

            <h1>
              Navigate the markets.
              <span> Explore new possibilities.</span>
            </h1>

            <p>
              Discover financial markets, explore digital assets
              and manage your portfolio through one modern platform.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="button">
                Create Account <ArrowRight size={18} />
              </Link>
              <a href="#markets" className="button button-outline">
                Explore Markets
              </a>
            </div>

            <div className="hero-trust">
              <div><ShieldCheck size={17} /> Account security</div>
              <div><Activity size={17} /> Market information</div>
            </div>
          </div>

          <div className="hero-visual">
  <div className="visual-glow"></div>

  <div className="market-window">
    <div className="window-top">
      <span>LIVE MARKET OVERVIEW</span>
      <span className="live-label">MARKET DATA</span>
    </div>

    <div className="visual-balance">
      <span>Bitcoin market price</span>
      <h2>
        {marketLoading
          ? "Loading..."
          : marketPrices.bitcoin?.usd
            ? "$" + marketPrices.bitcoin.usd.toLocaleString("en-US")
            : "Unavailable"}
      </h2>

      {marketPrices.bitcoin?.usd_24h_change != null && (
        <span className={
          marketPrices.bitcoin.usd_24h_change >= 0
            ? "market-up"
            : "market-down"
        }>
          {marketPrices.bitcoin.usd_24h_change >= 0 ? "+" : ""}
          {marketPrices.bitcoin.usd_24h_change.toFixed(2)}% (24H)
        </span>
      )}
    </div>

    <div className="chart-visual">
      <BarChart3 size={75} />
      <p>View live historical charts</p>
      <Link to="/markets">Explore markets <ArrowRight size={15} /></Link>
    </div>

    <div className="window-bottom">
      <span>Source: CoinGecko</span>
      <span>Updated periodically</span>
    </div>
  </div>
</div>
</section>

<section className="markets-section section" id="markets">
  <div className="section-heading">
    <div>
      <span className="section-label">MARKET WATCH</span>
      <h2>Explore digital assets</h2>
      <p>Current cryptocurrency market prices.</p>
    </div>

    <Link to="/markets" className="text-link">
      View markets <ArrowRight size={17} />
    </Link>
  </div>

  {marketError && (
    <p className="investment-error">{marketError}</p>
  )}

  <div className="asset-grid">
    {assets.map((asset) => {
      const market = marketPrices[asset.id];

      return (
        <Link
          to="/markets"
          className="asset-card"
          key={asset.symbol}
        >
          <div className="asset-top">
            <span className="asset-symbol">
              {asset.symbol.slice(0, 1)}
            </span>
            <span className="live-label">LIVE</span>
          </div>

          <h3>{asset.name}</h3>
          <span className="asset-ticker">{asset.symbol}</span>

          <div className="asset-price">
            <strong>
              {marketLoading
                ? "Loading..."
                : market?.usd != null
                  ? "$" + market.usd.toLocaleString("en-US")
                  : "Unavailable"}
            </strong>

            {market?.usd_24h_change != null && (
              <span className={
                market.usd_24h_change >= 0
                  ? "market-up"
                  : "market-down"
              }>
                {market.usd_24h_change >= 0 ? "+" : ""}
                {market.usd_24h_change.toFixed(2)}%
              </span>
            )}
          </div>
        </Link>
      );
    })}
  </div>

  <p className="chart-footnote">
    Market data supplied by CoinGecko. Prices may be delayed.
    This information is not investment advice.
  </p>
</section>
               
       

        <section className="features-section section" id="features">
          <div className="center-heading">
            <span className="section-label">THE PLATFORM</span>
            <h2>Everything in one place</h2>
            <p>
              Tools designed to help you explore financial information
              and manage your account.
            </p>
          </div>

          <div className="feature-grid">
            <Feature icon={<BarChart3 />} title="Market Insights"
              description="Explore market information and visual chart tools." />
            <Feature icon={<Wallet />} title="Portfolio Overview"
              description="Review your account activity and portfolio records." />
            <Feature icon={<ShieldCheck />} title="Account Protection"
              description="Account access and permissions designed with security in mind." />
            <Feature icon={<Globe />} title="Global Access"
              description="Access your platform through a responsive web experience." />
            <Feature icon={<Activity />} title="Activity Tracking"
              description="Keep track of recorded account activity and transactions." />
            <Feature icon={<LockKeyhole />} title="Private Account"
              description="Personal account information protected by access controls." />
          </div>
        </section>

        <section className="about-section section" id="about">
          <div>
            <span className="section-label">ABOUT STARLINK</span>
            <h2>A modern approach to financial technology.</h2>
          </div>
          <div className="about-copy">
            <p>
              Starlink is an independently developed financial-platform
              project focused on accessible market information,
              account tools and portfolio management.
            </p>
            <Link to="/register" className="text-link">
              Explore the platform <ChevronRight size={18} />
            </Link>
          </div>
        </section>

        <section className="cta-section" id="contact">
          <span className="section-label">GET STARTED</span>
          <h2>Explore your financial dashboard.</h2>
          <p>Create an account to explore the platform features.</p>
          <Link to="/register" className="button">
            Create Your Account <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon">S</span>
          <span>STARLINK<span className="brand-light">.</span></span>
        </Link>

        <p>
          An independent financial-platform project.
          Not affiliated with SpaceX, Elon Musk or the Starlink
          telecommunications brand.
        </p>

        <div className="footer-links">
  <Link to="/about">About</Link>
  <a href="#features">Features</a>
  <a href="#contact">Contact</a>
  <Link to="/privacy">Privacy Policy</Link>
  <Link to="/terms">Terms & Conditions</Link>
</div>
          
  

        <div className="footer-bottom">
          © {new Date().getFullYear()} Starlink. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon, title, description }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
function ProtectedRoute({ children }) {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (mounted) {
        setSession(error ? null : data.session);
        setChecking(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
        setChecking(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return <main className="auth-page">Checking account...</main>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/register" element={<Register />} />
        <Route path="/markets" element={<Markets />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Protected account pages */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />
        <Route
          path="/profile"
          element={<ProtectedRoute><Profile /></ProtectedRoute>}
        />
        <Route
          path="/support"
          element={<ProtectedRoute><Support /></ProtectedRoute>}
        />
        <Route
          path="/portfolio"
          element={<ProtectedRoute><Portfolio /></ProtectedRoute>}
        />
        <Route
          path="/transactions"
          element={<ProtectedRoute><Transactions /></ProtectedRoute>}
        />
        <Route
          path="/deposit"
          element={<ProtectedRoute><Deposit /></ProtectedRoute>}
        />
        <Route
          path="/withdraw"
          element={<ProtectedRoute><Withdraw /></ProtectedRoute>}
        />

        {/* Admin page has its own admin permission check */}
        <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}


export default App;

