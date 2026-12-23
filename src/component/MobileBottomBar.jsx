import { Home, LayoutGrid, PlusCircle, MessageCircle, UserCircle } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';

const BOTTOM_TABS = [
  { key: 'home', label: 'Home', icon: Home, path: '/' },
  { key: 'categories', label: 'Categories', icon: LayoutGrid, path: '/browse' },
  { key: 'sell', label: 'Sell', icon: PlusCircle, path: '/products/new' },
  { key: 'messages', label: 'Messages', icon: MessageCircle },
  { key: 'account', label: 'Account', icon: UserCircle, path: '/profile' },
];

export default function MobileBottomBar({
  currentPage,
  setCurrentPage,
  isLoggedIn,
  onLoginClick,
  onSellClick,
  onShowToast,
}) {
  const navigate = useNavigate();

  const activeKey = useMemoKey(currentPage);

  const handleTabClick = (tab) => {
    if (tab.key === 'messages') {
      onShowToast?.('Messages are coming soon!', 'success');
      return;
    }
    if (!isLoggedIn && (tab.key === 'account' || tab.key === 'sell')) {
      navigate(tab.path, { replace: true, state: { from: location.pathname } });
      return;
    }
    setCurrentPage?.(tab.key === 'categories' ? 'browse' : tab.key);
  };

  return (
    <nav className="mobile-bottom-bar" aria-label="Main navigation">
      {BOTTOM_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            className={`mobile-bottom-bar__tab ${isActive ? 'mobile-bottom-bar__tab--active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleTabClick(tab)}
          >
            <Icon size={20} aria-hidden="true" />
            <span className="mobile-bottom-bar__label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// Simple memo kept inline: derive active key from current page path.
function useMemoKey(currentPage) {
  const page = currentPage || 'home';
  if (page === 'add-product' || page.startsWith('edit-')) return 'sell';
  if (page === 'dashboard' || page === 'profile' || page.startsWith('change-')) return 'account';
  return 'home';
}
