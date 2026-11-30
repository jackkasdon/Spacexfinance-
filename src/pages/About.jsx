import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Globe,
  BarChart3,
  Wallet,
  Info,
} from "lucide-react";

export default function About() {
  return (
    <main className="about-page">
      <header className="about-nav">
        <Link to="/" className="brand">
          <span className="brand-icon">S</span>
          SPACEX FINANCE<span className="brand-light">.</span>
        </Link>

        <Link to="/" className="about-back">
          <ArrowLeft size={17} /> Back Home
        </Link>
      </header>

      <section className="about-hero">
        <span className="about-eyebrow">ABOUT OUR PLATFORM</span>

        <h1>
          Discover a more informed way to explore financial markets.
        </h1>

        <p>
          SPACEX FINANCE is an independent digital platform providing
          cryptocurrency market information, account tools and
          investment request management.
        </p>
      </section>

      <section className="about-content">
        <div className="about-block">
          <Info size={28} />
          <h2>Who We Are</h2>
          <p>
            SPACEX FINANCE is an independently developed financial
            technology project focused on accessible market
            information and digital account tools.
          </p>
        </div>

        <div className="about-block">
          <Globe size={28} />
          <h2>Our Purpose</h2>
          <p>
            Our purpose is to make cryptocurrency market
            information and account management easier to
            explore through a clear digital experience.
          </p>
        </div>

        <div className="about-block">
          <BarChart3 size={28} />
          <h2>Market Information</h2>
          <p>
            Explore cryptocurrency prices and historical
            market charts supplied by CoinGecko. Market
            information may be delayed and is not financial advice.
          </p>
        </div>

        <div className="about-block">
          <Wallet size={28} />
          <h2>Account Tools</h2>
          <p>
            Registered users can review recorded account
            activity, submit deposit and withdrawal requests,
            and explore technology-themed investment categories.
            These requests do not themselves execute transactions
            or purchase investments.
          </p>
        </div>
      </section>

      <section className="about-disclaimer">
        <ShieldCheck size={28} />

        <h2>Important Information</h2>

        <p>
          SPACEX FINANCE is an independent project and is not
          affiliated with, endorsed by, or connected to
          SpaceX, Elon Musk, Tesla or the SPACEX FINANCE
          telecommunications service.
        </p>

        <p>
          The platform is not presented as a licensed
          investment service. Investment categories are
          thematic selections and request submissions only.
          They do not represent actual asset purchases,
          guaranteed returns or an offer to invest.
        </p>

        <p>
          Cryptocurrency prices are provided for information
          purposes. Always independently verify financial
          transactions before making decisions.
        </p>
      </section>

      <footer className="about-footer">
        © {new Date().getFullYear()} SPACEX FINANCE. Independent project.
      </footer>
    </main>
  );
}
