import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function Privacy() {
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
        <span className="about-eyebrow">PRIVACY & DATA</span>
        <h1>Privacy Policy</h1>
        <p>
          This policy explains how the SPACEX FINANCE platform handles
          information when you use its website and services.
        </p>
      </section>

      <section className="about-disclaimer">
        <ShieldCheck size={28} />

        <h2>1. Information We Collect</h2>
        <p>
          Depending on the features you use, information may include
          your email address, account profile details, support
          messages, transaction references and files you voluntarily
          submit.
        </p>

        <h2>2. How Information Is Used</h2>
        <p>
          Information may be used to operate accounts, respond to
          support requests, review submitted transaction information,
          maintain security and improve the platform.
        </p>

        <h2>3. Data Storage and Security</h2>
        <p>
          The platform uses third-party infrastructure, including
          Supabase, for authentication and database services.
          Reasonable security measures should be maintained, but
          no internet service can guarantee absolute security.
        </p>

        <h2>4. Uploaded Files</h2>
        <p>
          Files submitted through platform forms may be stored
          privately for review. Do not upload passwords, wallet
          recovery phrases, private keys or unrelated sensitive
          documents.
        </p>

        <h2>5. Sharing of Information</h2>
        <p>
          Information may be processed by service providers needed
          to operate the platform or disclosed when legally required.
          It should not be sold as a user-data product.
        </p>

        <h2>6. Data Retention</h2>
        <p>
          Information may be retained while an account or support
          request is active, or for legitimate security, operational
          and legal purposes.
        </p>

        <h2>7. Your Choices</h2>
        <p>
          You may contact the platform through its Support Center
          to request assistance with your account information.
          Applicable privacy rights depend on your location.
        </p>

        <h2>8. Policy Updates</h2>
        <p>
          This policy may be updated as the platform develops.
          Changes should be published on this page.
        </p>

        <h2>9. Contact</h2>
        <p>
          For privacy questions, use the Support Center available
          through your SPACEX FINANCE account.
        </p>

        <p>
          <strong>Important:</strong> This is an initial policy
          template and must be reviewed for applicable laws and
          actual platform practices before the website accepts
          real customer funds or sensitive information.
        </p>
      </section>

      <footer className="about-footer">
        © {new Date().getFullYear()} SPACEX FINANCE. Independent project.
      </footer>
    </main>
  );
}
