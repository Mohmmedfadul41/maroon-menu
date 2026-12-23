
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
        setMenuError("load_failed");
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
    <main className="luxury-menu" lang="en" dir="ltr">
      <section className="hero">
        <div className="hero-image" style={{ backgroundImage: `url(${heroImage})` }} />
        <div className="hero-overlay" />

        <header className="top-nav">
          <a className="nav-brand" href="#home"><img src="/maroon-logo.png" alt="MAROON" /></a>
<nav className={mobileMenuOpen ? "nav-links open" : "nav-links"}>
            <a href="#home" onClick={() => setMobileMenuOpen(false)}><>HOME<span className="bilingual-ar" dir="rtl">الرئيسية</span></></a>
            <a href="#menu" onClick={() => setMobileMenuOpen(false)}><>OUR MENU<span className="bilingual-ar" dir="rtl">قائمتنا</span></></a>
            <a href="#story" onClick={() => setMobileMenuOpen(false)}><>OUR STORY<span className="bilingual-ar" dir="rtl">قصتنا</span></></a>
          </nav>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X /> : <MenuIcon />}
          </button>

          <button className="nav-cta" onClick={goToMenu}>
            <>EXPLORE MENU<span className="bilingual-ar" dir="rtl">استكشف القائمة</span></> <ArrowUpRight size={15} />
          </button>
        </header>

        <div className="hero-content" id="home">
          <div className="hero-eyebrow">
            <span />
            <>THE ART OF GOOD TASTE<span className="bilingual-ar" dir="rtl">فن المذاق الرفيع</span></>
            <span />
          </div>

          <h1>
  <>Taste the<br /><em>Extraordinary.</em><span className="bilingual-ar" dir="rtl">المذاق<br /><em>الاستثنائي.</em></span></>
</h1>

          <p className="hero-description">
  <>Bold flavors. Beautiful moments.<br />Made to be remembered.<span className="bilingual-ar" dir="rtl">نكهات جريئة. لحظات جميلة.<br />تجربة لا تُنسى.</span></>
</p>

          <button className="hero-button" onClick={goToMenu}>
            <>DISCOVER OUR MENU<span className="bilingual-ar" dir="rtl">اكتشف قائمتنا</span></> <ArrowUpRight size={17} />
          </button>

          <div className="hero-bottom">
            <span><>EST. WITH PASSION<span className="bilingual-ar" dir="rtl">صُنع بشغف</span></></span>
            <span>RIYADH · SAUDI ARABIA<span className="bilingual-ar" dir="rtl">الرياض · المملكة العربية السعودية</span></span>
          </div>
        </div>

        <button className="scroll-indicator" onClick={goToMenu}>
          <span><>SCROLL TO EXPLORE<span className="bilingual-ar" dir="rtl">مرّر للاستكشاف</span></></span>
          <ArrowDown size={17} />
        </button>
      </section>

      <section className="intro-section" id="story">
        <div className="intro-label"><>A DIFFERENT KIND OF EXPERIENCE<span className="bilingual-ar" dir="rtl">تجربة مختلفة بكل تفاصيلها</span></></div>
        <div className="intro-content">
          <h2 dir="ltr">
  <>Good food is<br /><em>always a good idea.</em><span className="bilingual-ar" dir="rtl">الطعام اللذيذ<br /><em>فكرة رائعة دائماً.</em></span></>
</h2>
          <p dir="ltr">
            <>We believe every dish tells a story, and every flavor creates a moment worth remembering.<span className="bilingual-ar" dir="rtl">نؤمن أن كل طبق يحمل حكاية، وكل نكهة تصنع لحظة تستحق أن تعيشها.</span></>
          </p>
        </div>
        <div className="intro-stamp">
          <Star size={19} />
          <span><>MADE WITH<br />PASSION<span className="bilingual-ar" dir="rtl">صُنع<br />بشغف</span></></span>
        </div>
      </section>

      <section className="menu-area" id="menu">
        <div className="menu-heading">
          <div className="section-eyebrow"><>EXPLORE OUR SELECTION<span className="bilingual-ar" dir="rtl">اكتشف قائمتنا</span></></div>
          <h2><>Our <em>Menu</em><span className="bilingual-ar" dir="rtl">قائمة الطعام</span></></h2>
          <p><>A carefully curated menu for an unforgettable experience.<span className="bilingual-ar" dir="rtl">قائمة مختارة بعناية لتجربة لا تُنسى</span></></p>
        </div>

        <div className="category-tabs">
          <button
            className={activeCategory === "all" ? "selected" : ""}
            onClick={() => setActiveCategory("all")}
          >
            <>ALL<span className="bilingual-ar" dir="rtl">الكل</span></>
          </button>
          <button
            className={activeCategory === "drinks" ? "selected" : ""}
            onClick={() => setActiveCategory("drinks")}
          >
            <>DRINKS<span className="bilingual-ar" dir="rtl">المشروبات</span></>
          </button>
          {sections.map((section) => (
            <button
              key={section.id}
              className={activeCategory === section.id ? "selected" : ""}
              onClick={() => setActiveCategory(section.id)}
            >
              <>{section.title}<span className="bilingual-ar" dir="rtl">{section.arabic}</span></>
            </button>
          ))}
        </div>

        {loading && (
          <p className="menu-loading">
            <>Loading menu...<span className="bilingual-ar" dir="rtl">جاري تحميل القائمة...</span></>
          </p>
        )}

        {menuError && (
          <p className="menu-error">
            <>Unable to load the menu. Please refresh the page.<span className="bilingual-ar" dir="rtl">تعذر تحميل القائمة. حاول تحديث الصفحة.</span></>
          </p>
        )}

        {!loading && !menuError && filteredSections.map((section, sectionIndex) => (
          <section className="food-section" key={section.id}>
            <div className="food-section-heading">
              <div className="section-number">0{sectionIndex + 1}</div>
              <div className="section-title-group">
                <span>{section.subtitle}</span>
                <h3><>{section.title}<span className="bilingual-ar" dir="rtl">{section.arabic}</span></></h3>
              </div>
              <div className="section-line" />
            </div>

            <div className="mobile-product-hint" dir="ltr">
              <span>☝️</span>
              <span><>Tap a product to view details<span className="bilingual-ar" dir="rtl">اضغط على المنتج لعرض التفاصيل</span></></span>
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
                    {product.tag && (
  <span className="food-tag">
    {product.tag}
    <span className="bilingual-ar" dir="rtl">
      {({
        "Bestseller": "الأكثر مبيعاً",
        "Popular": "الأكثر طلباً",
        "New": "جديد",
        "Featured": "مميز",
        "Recommended": "موصى به",
        "Hot": "الأكثر رواجاً",
        "Spicy": "حار"
      } as Record<string, string>)[product.tag] || product.tag}
    </span>
  </span>
)}
                    <span className="food-card-number">0{index + 1}</span>
                    <span className="food-card-arrow"><ArrowUpRight size={20} /></span>
                  </div>

                  <div className="food-card-info">
                    <div className="food-card-title">
                      <h4>{product.name}<span className="bilingual-ar" dir="rtl">{product.arabic}</span></h4>
                      
                    </div>

                    <p>{product.description}{product.arabicDescription && <span className="bilingual-ar" dir="rtl">{product.arabicDescription}</span>}</p>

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
              <span>REFRESH YOUR MOMENT<span className="bilingual-ar" dir="rtl">انتعش بلحظتك</span></span>
              <h3>Drinks <em>& More</em><span className="bilingual-ar" dir="rtl">المشروبات</span></h3>
              
            </div>
            <div className="drinks-grid">
  {drinks.map((drink) => (
    <div className="drink-card" key={drink.name}>
      {drink.image_url && (
        <div className="drink-card-image">
          <img
            src={drink.image_url}
            alt={drink.name}
            loading="lazy"
          />
        </div>
      )}
      <div className="drink-card-info">
        <strong>{drink.name}<span className="bilingual-ar" dir="rtl">{drink.arabic}</span></strong>
        <b>{drink.price} SAR / ر.س</b>
      </div>
    </div>
  ))}
</div>
          </section>
        )}
      </section>

      <footer className="luxury-footer">
        <div className="footer-brand">MAROON<span>.</span></div>
        <p>GOOD FOOD. GOOD MOOD. GOOD MOMENTS.<span className="bilingual-ar" dir="rtl">طعام لذيذ. مزاج رائع. لحظات جميلة.</span></p>
        <span>Made with passion, served with love.<span className="bilingual-ar" dir="rtl">صُنع بشغف، وقُدّم بحب.</span></span>
        <div className="footer-bottom">
          <span>RIYADH · SAUDI ARABIA<span className="bilingual-ar" dir="rtl">الرياض · المملكة العربية السعودية</span></span>
          <span>© MAROON 2026</span>
        </div>
      </footer>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top / العودة إلى أعلى الصفحة"
          title="Back to top / العودة للأعلى"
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
              aria-label="Close / إغلاق"
            >
              <X />
            </button>
            <img src={selectedProduct.image} alt={selectedProduct.name} />
            <div className="modal-info">
              <span><>MAROON SIGNATURE SELECTION<span className="bilingual-ar" dir="rtl">اختيار مارون المميز</span></></span>
              <h3> <>{selectedProduct.name}<span className="bilingual-ar" dir="rtl">{selectedProduct.arabic}</span></></h3>
              
              <div className="modal-description">
              
                <h4><>ABOUT THE DISH<span className="bilingual-ar" dir="rtl">عن الطبق</span></></h4>
              
                <p> <>{selectedProduct.description}<span className="bilingual-ar" dir="rtl">{selectedProduct.arabicDescription}</span></></p>
              
              </div>
              
              
              
              {(selectedProduct.ingredients || selectedProduct.ingredientsAr) && (
              
                <div className="modal-detail-section">
              
                  <h4><>INGREDIENTS<span className="bilingual-ar" dir="rtl">المكونات</span></></h4>
              
                  <p> <>{selectedProduct.ingredients}<span className="bilingual-ar" dir="rtl">{selectedProduct.ingredientsAr}</span></></p>
              
                </div>
              
              )}
              
              
              
              {(selectedProduct.allergens || selectedProduct.allergensAr) && (
              
                <div className="modal-allergens">
              
                  <h4><>ALLERGEN INFORMATION<span className="bilingual-ar" dir="rtl">مسببات الحساسية</span></></h4>
              
                  <p> <>{selectedProduct.allergens}<span className="bilingual-ar" dir="rtl">{selectedProduct.allergensAr}</span></></p>
              
                </div>
              
              )}
              
              
              
              <div className="modal-bottom">
                <strong>{selectedProduct.price} SAR / ر.س</strong>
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






















