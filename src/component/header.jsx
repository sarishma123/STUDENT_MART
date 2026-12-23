import { LogIn, LogOut, Menu, Plus, Search, X } from 'lucide-react';
import { useState } from 'react';

export default function Header({
  currentUser,
  currentPage,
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

      <nav
        id="primary-navigation"
        className={`site-nav ${menuOpen ? 'site-nav--open' : ''}`}
        aria-label="Main navigation"
      >
        <button
          type="button"
          className="site-nav__link"
          aria-current={currentPage === 'home' ? 'page' : undefined}
          onClick={() => goTo('home')}
        >
          Home
        </button>
        <button
          type="button"
          className="site-nav__link"
          aria-current={currentPage === 'browse' ? 'page' : undefined}
          onClick={() => goTo('browse')}
        >
          Browse
        </button>
        {isLoggedIn && (
          <button
            type="button"
            className="site-nav__link"
            aria-current={currentPage === 'messages' || currentPage.startsWith('conversation-') ? 'page' : undefined}
            onClick={() => goTo('messages')}
          >
            Messages
          </button>
        )}
        {isLoggedIn && (
          <button
            type="button"
            className="site-nav__link"
            aria-current={currentPage === 'dashboard' ? 'page' : undefined}
            onClick={() => goTo('dashboard')}
          >
            Dashboard
          </button>
        )}
        {currentUser?.role === 'admin' && (
          <button
            type="button"
            className="site-nav__link"
            aria-current={currentPage === 'admin' ? 'page' : undefined}
            onClick={() => goTo('admin')}
          >
            Admin
          </button>
        )}
        {isLoggedIn && (
          <button
            type="button"
            className="site-nav__link"
            aria-current={currentPage === 'profile' ? 'page' : undefined}
            onClick={() => goTo('profile')}
          >
            {currentUser?.name || 'Profile'}
          </button>
        )}
      </nav>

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

      <button
        type="button"
        className="site-menu-toggle"
        onClick={() => setMenuOpen((open) => !open)}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
}
