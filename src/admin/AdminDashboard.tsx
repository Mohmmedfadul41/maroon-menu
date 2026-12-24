import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import CategoriesManager from "./CategoriesManager";
import ProductsManager from "./ProductsManager";
import DrinksManager from "./DrinksManager";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Coffee,
  Layers3,
  LogOut,
  ArrowUpRight,
  ArrowUp,
} from "lucide-react";

type Stats = {
  categories: number;
  products: number;
  drinks: number;
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    categories: 0,
    products: 0,
    drinks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showBackToTop, setShowBackToTop] = useState(false);
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        navigate("/admin/login", { replace: true });
        return;
      }

      const { data: adminResult, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError || adminResult !== true) {
        await supabase.auth.signOut();
        navigate("/admin/login", { replace: true });
        return;
      }
      const [categories, products, drinks] = await Promise.all([
        supabase.from("categories").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("drinks").select("id", { count: "exact", head: true }),
      ]);

      setStats({
        categories: categories.count ?? 0,
        products: products.count ?? 0,
        drinks: drinks.count ?? 0,
      });

      setLoading(false);
    }

    loadDashboard();
  }, [navigate]);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  }

  const cards = [
    {
      title: "الأقسام",
      value: stats.categories,
      icon: Layers3,
      description: "إدارة أقسام القائمة",
    },
    {
      title: "الأطعمة",
      value: stats.products,
      icon: UtensilsCrossed,
      description: "إدارة الوجبات والمنتجات",
    },
    {
      title: "المشروبات",
      value: stats.drinks,
      icon: Coffee,
      description: "إدارة قائمة المشروبات",
    },
  ];

  if (loading) {
    return (
      <main className="admin-dashboard" dir="rtl">
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
          <p>جارٍ التحقق من صلاحيات الدخول...</p>
        </div>
      </main>
    );
  }
  return (
    <main className="admin-dashboard" dir="rtl">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>MAROON</span>
          <small>ADMINISTRATION</small>
        </div>

        <nav>
          <a className="active" href="/admin">
            <LayoutDashboard size={19} />
            لوحة التحكم
          </a>
          <a href="#categories">
            <Layers3 size={19} />
            الأقسام
          </a>
          <a href="#products">
            <UtensilsCrossed size={19} />
            الأطعمة
          </a>
          <a href="#drinks">
            <Coffee size={19} />
            المشروبات
          </a>
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>MAROON / ADMIN</span>
            <h1>لوحة التحكم</h1>
            <p>إدارة القائمة والمحتوى</p>
          </div>
          <div className="admin-status">
            <span />
            لوحة الإدارة
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>مرحباً بك في MAROON</span>
            <h2>إدارة قائمتك أصبحت أسهل.</h2>
            <p>تابع الأقسام والأطعمة والمشروبات من مكان واحد.</p>
          </div>
          <ArrowUpRight size={42} />
        </section>

        <div className="admin-section-title">
          <h2>نظرة عامة</h2>
          <span>إحصائيات القائمة</span>
        </div>

        <section className="admin-stats">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article className="admin-stat-card" key={card.title}>
                <div className="admin-stat-icon">
                  <Icon size={23} />
                </div>
                <span>{card.title}</span>
                <strong>{loading ? "..." : card.value}</strong>
                <small>{card.description}</small>
              </article>
            );
          })}
        </section>

        <section id="categories">
          <CategoriesManager />
        </section>

        <section id="products">
          <ProductsManager />
        </section>

        <section id="drinks">
          <DrinksManager />
        </section>
      {showBackToTop && (
        <button
          className="admin-back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp size={24} />
        </button>
      )}
      </section>
    </main>
  );
}

import './Admin.css';
