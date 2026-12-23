import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__grid">
        <section className="site-footer__section" aria-labelledby="about-title">
          <h3 id="about-title" className="site-footer__section-title">About</h3>
          <p className="site-footer__section-text">
            Student Mart is a student-to-student marketplace for used books, notes,
            electronics and everyday essentials on campus. We make it easy to
            save money and pass things on.
          </p>
        </section>

        <section className="site-footer__section" aria-labelledby="safety-title">
          <h3 id="safety-title" className="site-footer__section-title">Help &amp; Safety</h3>
          <ul className="site-footer__tips">
            <li>Meet in public places on campus.</li>
            <li>Inspect items before paying.</li>
            <li>Never pay in advance to strangers.</li>
            <li>Report suspicious listings immediately.</li>
          </ul>
          <Link to="/privacy" className="site-footer__text-link">Safety and privacy</Link>
        </section>

        <section className="site-footer__section" aria-labelledby="contact-title">
          <h3 id="contact-title" className="site-footer__section-title">Contact</h3>
          <address className="site-footer__contact">
            <p>Questions or feedback?</p>
            <a href="mailto:support@studentmart.example" className="site-footer__link">support@studentmart.example</a>
          </address>
        </section>
      </div>

      <nav className="site-footer__legal" aria-label="Legal">
        <Link className="site-footer__link" to="/privacy">
          Privacy
        </Link>
        <Link className="site-footer__link" to="/terms">
          Terms
        </Link>
        <Link className="site-footer__link" to="/refund">
          Refunds
        </Link>
        <Link className="site-footer__link" to="/cookies">
          Cookies
        </Link>
        <Link className="site-footer__link" to="/data-deletion">
          Delete account
        </Link>
      </nav>

      <p className="site-footer__copyright">
        © {new Date().getFullYear()} Student Mart. All rights reserved.
      </p>
    </footer>
  );
}
