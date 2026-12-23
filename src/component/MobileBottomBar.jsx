import { Home, LayoutGrid, PlusCircle, MessageCircle, UserCircle } from 'lucide-react';

const BOTTOM_TABS = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'categories', label: 'Browse', icon: LayoutGrid },
  { key: 'sell', label: 'Post item', icon: PlusCircle },
  { key: 'messages', label: 'Messages', icon: MessageCircle },
  { key: 'account', label: 'Account', icon: UserCircle },
];

export default function MobileBottomBar({
  currentPage,
  setCurrentPage,
  onSellClick,
}) {
  const activeKey = useMemoKey(currentPage);

  const handleTabClick = (tab) => {
    if (tab.key === 'messages') {
      setCurrentPage?.('messages');
      return;
    }
    if (tab.key === 'sell') {
      onSellClick?.();
      return;
    }
    const page = {
      categories: 'browse',
      account: 'profile',
    }[tab.key] || tab.key;
    setCurrentPage?.(page);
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
  if (page === 'browse') return 'categories';
  if (page === 'messages' || page.startsWith('conversation-')) return 'messages';
  if (page === 'add-product' || page.startsWith('edit-')) return 'sell';
  if (page === 'dashboard' || page === 'profile' || page.startsWith('change-')) return 'account';
  return 'home';
}
