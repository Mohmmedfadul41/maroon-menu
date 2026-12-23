
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Flame,
  Menu as MenuIcon,
  X,
  Star,
} from "lucide-react";
import "./App.css";
import { getMenuData } from "./lib/menuService";

const heroImage =
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1800";

function App() {
  const [language, setLanguage] = useState<"en" | "ar">("en");
  const isArabic = language === "ar";
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [sections, setSections] = useState<any[]>([]);
  const [drinks, setDrinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function loadMenu() {
      try {
        const data = await getMenuData();

        const mappedSections = data.categories.map((category: any) => ({
          id: String(category.id),
          title: category.name,
          arabic: category.name_ar,
          subtitle: category.subtitle ?? "",
          products: data.products
            .filter((product: any) => product.category_id === category.id)
            .map((product: any) => ({
              id: product.id,
              name: product.name,
              arabic: product.name_ar,
              description: product.description ?? "",
              arabicDescription: product.description_ar ?? "",
              ingredients: product.ingredients ?? "",
              ingredientsAr: product.ingredients_ar ?? "",
              allergens: product.allergens ?? "",
              allergensAr: product.allergens_ar ?? "",
              price: product.price,
              calories: product.calories ?? 0,
              image: product.image_url ?? "",
              tag: product.tag ?? null,
            })),
        }));

        setSections(mappedSections);

    setDrinks(
  data.drinks.map((drink: any) => ({
    name: drink.name,
    arabic: drink.name_ar,
    price: drink.price,
    image_url: drink.image_url,
  }))
);
      } catch (error) {
        console.error("Menu loading error:", error);
        setMenuError("تعذر تحميل القائمة. حاول تحديث الصفحة.");
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);
  const menuObserverRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    menuObserverRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    document
      .querySelectorAll(".food-card, .food-section-heading, .drinks-area")
      .forEach((element) => menuObserverRef.current?.observe(element));

    return () => menuObserverRef.current?.disconnect();
  }, [activeCategory, sections]);

  const filteredSections =
    activeCategory === "all"
      ? sections
      : sections.filter((section) => section.id === activeCategory);

  const goToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main className="luxury-menu" lang={language} dir="ltr">
      <section className="hero">
        <div className="hero-image" style={{ backgroundImage: `url(${heroImage})` }} />
        <div className="hero-overlay" />

        <header className="top-nav">
          <a className="nav-brand" href="#home">MAROON<span>.</span></a>

          <button
            className="language-toggle"
            onClick={() => setLanguage(isArabic ? "en" : "ar")}
            aria-label={isArabic ? "تغيير اللغة" : "Change language"}
          >
            {isArabic ? "EN" : "عربي"}
          </button>

          <nav className={mobileMenuOpen ? "nav-links open" : "nav-links"}>
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>{isArabic ? "الرئيسية" : "HOME"}</a>
            <a href="#menu" onClick={() => setMobileMenuOpen(false)}>{isArabic ? "قائمتنا" : "OUR MENU"}</a>
            <a href="#story" onClick={() => setMobileMenuOpen(false)}>{isArabic ? "قصتنا" : "OUR STORY"}</a>
          </nav>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X /> : <MenuIcon />}
          </button>

          <button className="nav-cta" onClick={goToMenu}>
            {isArabic ? "استكشف القائمة" : "EXPLORE MENU"} <ArrowUpRight size={15} />
          </button>
        </header>

        <div className="hero-content" id="home">
          <div className="hero-eyebrow">
            <span />
            {isArabic ? "فن المذاق الرفيع" : "THE ART OF GOOD TASTE"}
            <span />
          </div>

          <h1>
            {isArabic ? (
              <>المذاق<br /><em>الاستثنائي.</em></>
            ) : (
              <>Taste the<br /><em>Extraordinary.</em></>
            )}
          </h1>

          <p className="hero-description">
            {isArabic ? (
              <>نكهات جريئة. لحظات جميلة.<br />تجربة لا تُنسى.</>
            ) : (
              <>Bold flavors. Beautiful moments.<br />Made to be remembered.</>
            )}
          </p>

          <button className="hero-button" onClick={goToMenu}>
            {isArabic ? "اكتشف قائمتنا" : "DISCOVER OUR MENU"} <ArrowUpRight size={17} />
          </button>

          <div className="hero-bottom">
            <span>{isArabic ? "صُنع بشغف" : "EST. WITH PASSION"}</span>
            <span>{isArabic ? "الرياض · المملكة العربية السعودية" : "RIYADH · SAUDI ARABIA"}</span>
          </div>
        </div>

        <button className="scroll-indicator" onClick={goToMenu}>
          <span>{isArabic ? "مرّر للاستكشاف" : "SCROLL TO EXPLORE"}</span>
          <ArrowDown size={17} />
        </button>
      </section>

      <section className="intro-section" id="story">
        <div className="intro-label">{isArabic ? "تجربة مختلفة بكل تفاصيلها" : "A DIFFERENT KIND OF EXPERIENCE"}</div>
        <div className="intro-content">
          <h2 dir={isArabic ? "rtl" : "ltr"}>
  {isArabic ? (
    <>الطعام اللذيذ<br /><em>فكرة رائعة دائماً.</em></>
  ) : (
    <>Good food is<br /><em>always a good idea.</em></>
  )}
</h2>
          <p dir={isArabic ? "rtl" : "ltr"}>
            {isArabic ? "نؤمن أن كل طبق يحمل حكاية، وكل نكهة تصنع لحظة تستحق أن تعيشها." : "We believe every dish tells a story, and every flavor creates a moment worth remembering."}
          </p>
        </div>
        <div className="intro-stamp">
          <Star size={19} />
          <span>{isArabic ? <>صُنع<br />بشغف</> : <>MADE WITH<br />PASSION</>}</span>
        </div>
      </section>

      <section className="menu-area" id="menu">
        <div className="menu-heading">
          <div className="section-eyebrow">{isArabic ? "اكتشف قائمتنا" : "EXPLORE OUR SELECTION"}</div>
          <h2>{isArabic ? "قائمة الطعام" : <>Our <em>Menu</em></>}</h2>
          <p>{isArabic ? "قائمة مختارة بعناية لتجربة لا تُنسى" : "A carefully curated menu for an unforgettable experience."}</p>
        </div>

        <div className="category-tabs">
          <button
            className={activeCategory === "all" ? "selected" : ""}
            onClick={() => setActiveCategory("all")}
          >
            {isArabic ? "الكل" : "ALL"}
          </button>
          <button
            className={activeCategory === "drinks" ? "selected" : ""}
            onClick={() => setActiveCategory("drinks")}
          >
            {isArabic ? "المشروبات" : "DRINKS"}
          </button>
          {sections.map((section) => (
            <button
              key={section.id}
              className={activeCategory === section.id ? "selected" : ""}
              onClick={() => setActiveCategory(section.id)}
            >
              {isArabic ? section.arabic : section.title}
            </button>
          ))}
        </div>

        {loading && (
          <p className="menu-loading">
            {isArabic ? "جاري تحميل القائمة..." : "Loading menu..."}
          </p>
        )}

        {menuError && (
          <p className="menu-error">
            {menuError}
          </p>
        )}

        {!loading && !menuError && filteredSections.map((section, sectionIndex) => (
          <section className="food-section" key={section.id}>
            <div className="food-section-heading">
              <div className="section-number">0{sectionIndex + 1}</div>
              <div className="section-title-group">
                <span>{section.subtitle}</span>
                <h3>{isArabic ? section.arabic : section.title}</h3>
              </div>
              <div className="section-title-arabic" dir="rtl">
                {section.arabic}
              </div>
              <div className="section-line" />
            </div>

            <div className="mobile-product-hint" dir={isArabic ? "rtl" : "ltr"}>
              <span>☝️</span>
              <span>{isArabic ? "اضغط على المنتج لعرض التفاصيل" : "Tap a product to view details"}</span>
            </div>

            <div className="food-grid">
              {section.products.map((product: any, index: number) => (
                <article
                  className="food-card"
                  key={product.name}
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={() => setSelectedProduct(product)}
                >
                  <div className="food-card-image">
                    <img src={product.image} alt={product.name} loading="lazy" />
                    {product.tag && <span className="food-tag">{product.tag}</span>}
                    <span className="food-card-number">0{index + 1}</span>
                    <span className="food-card-arrow"><ArrowUpRight size={20} /></span>
                  </div>

                  <div className="food-card-info">
                    <div className="food-card-title">
                      <h4>{isArabic ? product.arabic : product.name}</h4>
                      
                    </div>

                    <p>{isArabic ? product.arabicDescription : product.description}</p>

                    <div className="food-card-bottom">
                      <span className="food-calories">
                        <Flame size={14} /> {product.calories} KCAL
                      </span>
                      <strong>{product.price} <small>SAR</small></strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        {(activeCategory === "all" || activeCategory === "drinks") && (
          <section className="drinks-area">
            <div className="drinks-heading">
              <span>{isArabic ? "انتعش بلحظتك" : "REFRESH YOUR MOMENT"}</span>
              <h3>{isArabic ? "المشروبات" : <>Drinks <em>& More</em></>}</h3>
              
            </div>
            <div className="drinks-grid">
  {drinks.map((drink) => (
    <div className="drink-card" key={drink.name}>
      {drink.image_url && (
        <div className="drink-card-image">
          <img
            src={drink.image_url}
            alt={isArabic ? drink.arabic : drink.name}
            loading="lazy"
          />
        </div>
      )}
      <div className="drink-card-info">
        <strong>{isArabic ? drink.arabic : drink.name}</strong>
        <b>{drink.price} {isArabic ? "ر.س" : "SAR"}</b>
      </div>
    </div>
  ))}
</div>
          </section>
        )}
      </section>

      <footer className="luxury-footer">
        <div className="footer-brand">MAROON<span>.</span></div>
        <p>{isArabic ? "طعام لذيذ. مزاج رائع. لحظات جميلة." : "GOOD FOOD. GOOD MOOD. GOOD MOMENTS."}</p>
        <span>{isArabic ? "صُنع بشغف، وقُدّم بحب." : "Made with passion, served with love."}</span>
        <div className="footer-bottom">
          <span>{isArabic ? "الرياض · المملكة العربية السعودية" : "RIYADH · SAUDI ARABIA"}</span>
          <span>© MAROON 2026</span>
        </div>
      </footer>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={isArabic ? "العودة إلى أعلى الصفحة" : "Back to top"}
          title={isArabic ? "العودة للأعلى" : "Back to top"}
          style={{
            position: "fixed",
            bottom: "28px",
            right: "24px",
            zIndex: 999,
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            border: "1px solid #c5a46d",
            background: "#76232f",
            color: "#f5efe6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
          }}
        >
          <ArrowUp size={23} />
        </button>
      )}

      {selectedProduct && (
        <div className="product-modal" onClick={() => setSelectedProduct(null)}>
          <div className="product-modal-content" onClick={(event) => event.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
              aria-label={isArabic ? "إغلاق" : "Close"}
            >
              <X />
            </button>
            <img src={selectedProduct.image} alt={selectedProduct.name} />
            <div className="modal-info">
              <span>{isArabic ? "اختيار مارون المميز" : "MAROON SIGNATURE SELECTION"}</span>
              <h3>{isArabic ? selectedProduct.arabic : selectedProduct.name}</h3>
              
              <div className="modal-description">
              
                <h4>{isArabic ? "عن الطبق" : "ABOUT THE DISH"}</h4>
              
                <p>{isArabic ? selectedProduct.arabicDescription : selectedProduct.description}</p>
              
              </div>
              
              
              
              {(isArabic ? selectedProduct.ingredientsAr : selectedProduct.ingredients) && (
              
                <div className="modal-detail-section">
              
                  <h4>{isArabic ? "المكونات" : "INGREDIENTS"}</h4>
              
                  <p>{isArabic ? selectedProduct.ingredientsAr : selectedProduct.ingredients}</p>
              
                </div>
              
              )}
              
              
              
              {(isArabic ? selectedProduct.allergensAr : selectedProduct.allergens) && (
              
                <div className="modal-allergens">
              
                  <h4>{isArabic ? "مسببات الحساسية" : "ALLERGEN INFORMATION"}</h4>
              
                  <p>{isArabic ? selectedProduct.allergensAr : selectedProduct.allergens}</p>
              
                </div>
              
              )}
              
              
              
              <div className="modal-bottom">
                <strong>{selectedProduct.price} {isArabic ? "ر.س" : "SAR"}</strong>
                <span><Flame size={15} /> {selectedProduct.calories} KCAL</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;






















