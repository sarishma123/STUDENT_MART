import { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  NotebookText,
  PencilRuler,
  Shapes,
} from 'lucide-react';
import ProductCard from '../component/productcard';

// Categories shown on the homepage, mapped to the app's category names.
const HOMEPAGE_CATEGORIES = [
  { label: 'Books', value: 'Textbooks', icon: BookOpen },
  { label: 'Notes', value: 'Notes', icon: NotebookText },
  { label: 'Electronics', value: 'Electronics', icon: Cpu },
  { label: 'Stationery', value: 'Stationery', icon: PencilRuler },
  { label: 'Hostel Items', value: 'Hostel Essentials', icon: BedDouble },
  { label: 'Others', value: 'Other', icon: Shapes },
];

// Sample items shown for preview when no real products exist yet.
const SAMPLE_PRODUCTS = [
  { id: 'sample-1', title: 'Introduction to Programming (2nd ed.)', category: 'Textbooks', price: 650, condition: 'Good', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-2', title: 'Semester 4 DBMS notes (full set)', category: 'Notes', price: 300, condition: 'Like New', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-3', title: 'Scientific calculator', category: 'Calculators', price: 900, condition: 'Good', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-4', title: 'Study desk lamp', category: 'Electronics', price: 450, condition: 'Fair', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-5', title: 'Small hostel-size microwave', category: 'Hostel Essentials', price: 2200, condition: 'Good', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-6', title: 'Notebook bundle (5 pcs)', category: 'Stationery', price: 250, condition: 'Like New', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-7', title: 'Engineering mechanics textbook', category: 'Textbooks', price: 500, condition: 'Good', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-8', title: 'Wireless mouse', category: 'Electronics', price: 350, condition: 'Good', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-9', title: 'Wall hooks & organiser set', category: 'Hostel Essentials', price: 150, condition: 'Good', seller: 'Student seller', posted: 'Sample listing', isSample: true },
  { id: 'sample-10', title: 'Backpack (laptop sleeve)', category: 'Other', price: 800, condition: 'Fair', seller: 'Student seller', posted: 'Sample listing', isSample: true },
];

const SLIDES = [
  {
    title: 'Find what you need. Sell what you don’t.',
    copy: 'Buy and sell used books, notes, electronics and essentials with students on your campus.',
    primaryLabel: 'Browse Items',
    primaryAction: 'browse',
    secondaryLabel: 'Sell Now',
    secondaryAction: 'sell',
  },
  {
    title: 'Pass the semester without breaking the bank.',
    copy: 'Score used textbooks and handwritten notes at a fraction of the new price.',
    primaryLabel: 'Shop Books',
    primaryAction: 'Textbooks',
    secondaryLabel: 'Browse Notes',
    secondaryAction: 'Notes',
  },
  {
    title: 'Hostel essentials for less.',
    copy: 'Lamps, organisers, appliances and more from students who are moving out.',
    primaryLabel: 'Shop Hostel Items',
    primaryAction: 'Hostel Essentials',
    secondaryLabel: 'Sell Now',
    secondaryAction: 'sell',
  },
];

const FOR_YOU_PAGE_SIZE = 10;

export default function HomePage({
  products = [],
  filteredProducts = products,
  searchQuery,
  selectedCategory,
  wishlist,
  onToggleWishlist,
  onViewDetails,
  onSellClick,
  onSeeAll,
  onSelectCategoryClick,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(FOR_YOU_PAGE_SIZE);

  const hasProducts = products.length > 0;

  const previewProducts = useMemo(
    () => (hasProducts ? products : SAMPLE_PRODUCTS),
    [hasProducts, products],
  );

  const previewFilteredProducts = useMemo(() => {
    if (hasProducts) return filteredProducts;
    if (!searchQuery.trim() && (selectedCategory === 'All' || !selectedCategory)) {
      return SAMPLE_PRODUCTS;
    }
    const query = searchQuery.trim().toLowerCase();
    return SAMPLE_PRODUCTS.filter((product) => {
      const matchesQuery = !query
        || product.title.toLowerCase().includes(query)
        || product.category.toLowerCase().includes(query);
      const matchesCategory = selectedCategory && selectedCategory !== 'All'
        ? product.category === selectedCategory
        : true;
      return matchesQuery && matchesCategory;
    });
  }, [hasProducts, filteredProducts, searchQuery, selectedCategory]);

  const newestProducts = previewProducts.slice(0, 10);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((index) => (index + 1) % SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setVisibleCount(FOR_YOU_PAGE_SIZE);
  }, [searchQuery, selectedCategory]);

  const goToSlide = (index) => {
    setSlideIndex((index + SLIDES.length) % SLIDES.length);
  };

  const handleSlideAction = (action) => {
    if (action === 'sell') {
      onSellClick?.();
    } else if (action === 'browse') {
      onSeeAll?.();
    } else {
      onSelectCategoryClick?.(action);
    }
  };

  const visibleForYou = previewFilteredProducts.slice(0, visibleCount);

  const handleToggleWishlist = (productId) => {
    if (typeof productId === 'string' && productId.startsWith('sample-')) return;
    onToggleWishlist?.(productId);
  };

  const handleViewDetails = (productId) => {
    if (typeof productId === 'string' && productId.startsWith('sample-')) return;
    onViewDetails?.(productId);
  };

  const renderProductCard = (product) => (
    <ProductCard
      key={product.id}
      product={product}
      isWishlisted={wishlist.includes(product.id)}
      isPreview={product.isSample}
      onToggleWishlist={() => handleToggleWishlist(product.id)}
      onViewDetails={() => handleViewDetails(product.id)}
    />
  );

  return (
    <div className="page page--wide home-page">
      <div className="home-layout">
        <aside className="home-sidebar" aria-label="Categories">
          <h2 className="home-sidebar__title">Categories</h2>
          <nav className="home-sidebar__list">
            <button
              type="button"
              className={`home-sidebar__item ${(!selectedCategory || selectedCategory === 'All') ? 'home-sidebar__item--active' : ''}`}
              onClick={() => onSelectCategoryClick?.('All')}
            >
              All Items
            </button>
            {HOMEPAGE_CATEGORIES.map(({ label, value, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`home-sidebar__item ${selectedCategory === value ? 'home-sidebar__item--active' : ''}`}
                onClick={() => onSelectCategoryClick?.(value)}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="home-main">
          <div className="home-chips" aria-label="Categories">
            <button
              type="button"
              className={`home-chip ${(!selectedCategory || selectedCategory === 'All') ? 'home-chip--active' : ''}`}
              onClick={() => onSelectCategoryClick?.('All')}
            >
              All
            </button>
            {HOMEPAGE_CATEGORIES.map(({ label, value, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`home-chip ${selectedCategory === value ? 'home-chip--active' : ''}`}
                onClick={() => onSelectCategoryClick?.(value)}
              >
                <Icon size={14} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          <section
            className="home-banner"
            aria-label="Featured"
            aria-roledescription="carousel"
          >
            {SLIDES.map((slide, index) => (
              <div
                key={slide.title}
                className={`home-banner__slide ${index === slideIndex ? 'home-banner__slide--active' : ''}`}
                aria-hidden={index !== slideIndex}
              >
                <h2 className="home-banner__title">{slide.title}</h2>
                <p className="home-banner__copy">{slide.copy}</p>
                <div className="home-banner__actions">
                  <button
                    type="button"
                    className="btn btn-highlight"
                    onClick={() => handleSlideAction(slide.primaryAction)}
                    tabIndex={index === slideIndex ? 0 : -1}
                  >
                    {slide.primaryLabel}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleSlideAction(slide.secondaryAction)}
                    tabIndex={index === slideIndex ? 0 : -1}
                  >
                    {slide.secondaryLabel}
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              className="home-banner__nav home-banner__nav--prev"
              aria-label="Previous slide"
              onClick={() => goToSlide(slideIndex - 1)}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="home-banner__nav home-banner__nav--next"
              aria-label="Next slide"
              onClick={() => goToSlide(slideIndex + 1)}
            >
              <ChevronRight size={20} />
            </button>

            <div className="home-banner__dots" role="tablist" aria-label="Slides">
              {SLIDES.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  role="tab"
                  aria-selected={index === slideIndex}
                  aria-label={`Slide ${index + 1}`}
                  className={`home-banner__dot ${index === slideIndex ? 'home-banner__dot--active' : ''}`}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
          </section>

          {!hasProducts && (
            <section className="home-empty-banner" aria-label="No items yet">
              <p className="home-empty-banner__text">
                These are sample listings. Post an item to add the first real listing.
              </p>
              <button type="button" className="btn btn-highlight" onClick={onSellClick}>
                Post an item
              </button>
            </section>
          )}

          <section className="home-section" aria-label="Just posted">
            <div className="home-section__head">
              <h2 className="home-section__title">Just Posted</h2>
              <button type="button" className="home-section__link" onClick={onSeeAll}>
                See all
              </button>
            </div>
            <div className="home-scroll-row">
              {newestProducts.map(renderProductCard)}
            </div>
          </section>

          <section className="home-section" aria-label="Shop by category">
            <h2 className="home-section__title">Shop by Category</h2>
            <div className="home-category-tiles">
              {HOMEPAGE_CATEGORIES.map(({ label, value, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className="home-category-tile"
                  onClick={() => onSelectCategoryClick?.(value)}
                >
                  <span className="home-category-tile__icon">
                    <Icon size={26} aria-hidden="true" />
                  </span>
                  <span className="home-category-tile__label">{label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="home-section" aria-label="For you">
            <h2 className="home-section__title">For You</h2>
            {previewFilteredProducts.length > 0 ? (
              <>
                <div className="home-foryou-grid">
                  {visibleForYou.map(renderProductCard)}
                </div>
                {visibleCount < previewFilteredProducts.length && (
                  <div className="home-load-more">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setVisibleCount((count) => count + FOR_YOU_PAGE_SIZE)}
                    >
                      Load more
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <p className="muted">No items match your search. Try a different keyword or category.</p>
              </div>
            )}
          </section>

          {!hasProducts && (
            <p className="home-sample-note muted">
              Sample listings are for display only and cannot be saved or opened.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
