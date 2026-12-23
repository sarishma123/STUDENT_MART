import { LogIn, LogOut, Menu, Plus, Search, X } from 'lucide-react';
import { useState } from 'react';

export default function Header({
  currentUser,
  setCurrentPage,
  handleLogout,
  onLoginClick,
  onSellClick,
  isLoggedIn,
  searchQuery,
  onSearchChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const goTo = (page) => {
    setCurrentPage(page);
    setMenuOpen(false);
  };

  return (
    <header className="site-header" aria-label="Main">
      <div className="site-header__brand">
        <button type="button" className="site-brand" onClick={() => goTo('home')}>
          <span className="site-brand__name">Student Mart</span>
        </button>
      </div>

      <div className="site-header__actions">
        {isLoggedIn ? (
          <>
            <button
              type="button"
              className="site-header__cta site-header__cta--highlight"
              onClick={onSellClick}
              aria-label="Post a new item"
            >
              <Plus size={16} /> Sell
            </button>
            <button
              type="button"
              className="site-header__icon-button"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <LogOut size={16} />
            </button>
          </>
        ) : (
          <button
            type="button"
            className="site-header__cta"
            onClick={onLoginClick}
            aria-label="Sign in"
          >
            <LogIn size={16} /> Sign In
          </button>
        )}
      </div>

      {/* Search bar — sticky, centered, takes full width on mobile */}
      <div className="home-search-wrapper">
        <div className="home-search-box">
          <Search size={18} className="home-search-icon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search books, notes, electronics..."
            value={searchQuery || ''}
            onChange={(e) => onSearchChange(e.target.value)}
            className="home-search-input"
            aria-label="Search items"
          />
        </div>

        {menuOpen ? (
          <nav className={`site-nav ${menuOpen ? 'site-nav--open' : ''}`}>
            <button onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle menu">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <button onClick={() => goTo('home')} className="site-nav__link">
              Home
            </button>
            <button onClick={() => goTo('browse')} className="site-nav__link">
              Browse
            </button>
            {currentUser?.role === 'admin' && (
              <button onClick={() => goTo('admin')} className="site-nav__link">
                Admin
              </button>
            )}
            <button onClick={() => goTo('dashboard')} className="site-nav__link">
              Dashboard
            </button>
            <button onClick={() => goTo('profile')} className="site-nav__link">
              {currentUser?.name || 'Profile'}
            </button>
          </nav>
        ) : (
          <button
            type="button"
            className="site-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}
      </div>
    </header>
  );
}
