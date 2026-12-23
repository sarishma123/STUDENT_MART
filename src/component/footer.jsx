import { Navigate, useNavigate } from 'react-router-dom';

export default function Footer({ setCurrentPage }) {
  const navigate = useNavigate();

  const goTo = (page) => {
    navigate(page);
    setCurrentPage?.(page);
  };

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
          <h3 id="safety-title" className="site-footer__section-title">Safety tips</h3>
          <ul className="site-footer__tips">
            <li>Meet in public places on campus.</li>
            <li>Inspect items before paying.</li>
            <li>Never pay in advance to strangers.</li>
            <li>Report suspicious listings immediately.</li>
          </ul>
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
        <button type="button" className="site-footer__link" onClick={() => goTo('/privacy')}>
          Privacy
        </button>
        <button type="button" className="site-footer__link" onClick={() => goTo('/terms')}>
          Terms
        </button>
        <button type="button" className="site-footer__link" onClick={() => goTo('/refund')}>
          Refunds
        </button>
        <button type="button" className="site-footer__link" onClick={() => goTo('/cookies')}>
          Cookies
        </button>
        <button type="button" className="site-footer__link" onClick={() => goTo('/data-deletion')}>
          Delete account
        </button>
      </nav>

      <p className="site-footer__copyright">
        © {new Date().getFullYear()} Student Mart. All rights reserved.
      </p>
    </footer>
  );
}
