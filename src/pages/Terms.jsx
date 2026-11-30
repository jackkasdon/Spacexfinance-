
import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";

export default function Terms() {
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
        <span className="about-eyebrow">PLATFORM AGREEMENT</span>
        <h1>Terms & Conditions</h1>
        <p>
          These terms describe the conditions for accessing and
          using the independent SPACEX FINANCE platform.
        </p>
      </section>

      <section className="about-disclaimer">
        <FileText size={28} />

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing the website, you agree to these terms.
          If you do not agree, please stop using the platform.
        </p>

        <h2>2. Eligibility and Accounts</h2>
        <p>
          You must provide accurate registration information and
          keep your login credentials secure. You are responsible
          for activity carried out through your account.
        </p>

        <h2>3. Platform Services</h2>
        <p>
          SPACEX FINANCE provides cryptocurrency market information,
          historical charts, account interfaces and request
          management tools. Market information is supplied by
          third-party providers and may be delayed. Features may
          change or become unavailable.
        </p>

        <h2>4. Investment Information and Risk</h2>
        <p>
          Investment categories on this platform are thematic
          selections and request submissions only. They do not
          represent actual asset purchases, executed investments
          or guaranteed returns. Cryptocurrency markets are
          volatile, and market information is not financial advice.
        </p>

        <h2>5. Deposits and Transactions</h2>
        <p>
          Submission of a transaction reference or screenshot does
          not establish that a payment has been received. Any
          transaction review must be independently verified.
          A pending request is not an approved deposit, and
          approval alone does not confirm that funds have been
          credited or transferred.
        </p>

        <h2>6. Prohibited Activities</h2>
        <p>
          Users must not attempt unauthorized access, manipulate
          platform records, submit fraudulent information or
          interfere with the website's operation.
        </p>

        <h2>7. Third-Party Services</h2>
        <p>
          The platform may rely on external providers for hosting,
          authentication, market information and infrastructure.
          Their services may have separate terms and privacy policies.
        </p>

        <h2>8. Availability</h2>
        <p>
          We may modify, suspend or discontinue features during
          maintenance, development or security reviews.
        </p>

        <h2>9. Regulatory Status</h2>
        <p>
          The platform is not represented as a licensed investment
          service. Financial services must not be offered until
          all applicable legal and regulatory requirements have
          been satisfied.
        </p>

        <h2>10. Independent Project</h2>
        <p>
          SPACEX FINANCE is an independent project and is not affiliated
          with, endorsed by or connected to SpaceX, Elon Musk,
          Tesla or the SPACEX FINANCE telecommunications service.
        </p>

        <h2>11. Contact</h2>
        <p>
          For questions about these terms, contact the platform
          through its Support Center.
        </p>

        <p>
          <strong>Important:</strong> This is an initial terms
          template, not legal advice. Obtain qualified legal
          review before launching commercial or financial services.
        </p>
      </section>

      <footer className="about-footer">
        © {new Date().getFullYear()} SPACEX FINANCE. Independent project.
      </footer>
    </main>
  );
}

