import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Plus, Pencil, Trash2, X, Save, Eye, EyeOff } from "lucide-react";

type Category = {
  id: number;
  name: string;
  name_ar: string;
  subtitle: string | null;
  sort_order: number;
  is_active: boolean;
};

const emptyForm = {
  name: "",
  name_ar: "",
  subtitle: "",
  sort_order: 0,
  is_active: true,
};

export default function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  async function loadCategories() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setCategories((data ?? []) as Category[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  }

  function openEditForm(category: Category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      name_ar: category.name_ar,
      subtitle: category.subtitle ?? "",
      sort_order: category.sort_order,
      is_active: category.is_active,
    });
    setShowForm(true);
    setError("");
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      name_ar: form.name_ar.trim(),
      subtitle: form.subtitle.trim() || null,
      sort_order: Number(form.sort_order),
      is_active: form.is_active,
    };

    const result = editingId === null
      ? await supabase.from("categories").insert(payload)
      : await supabase.from("categories").update(payload).eq("id", editingId);

    setSaving(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    await loadCategories();
  }

  async function toggleActive(category: Category) {
    setError("");

    const { error } = await supabase
      .from("categories")
      .update({ is_active: !category.is_active })
      .eq("id", category.id);

    if (error) {
      setError(error.message);
      return;
    }

    await loadCategories();
  }

  async function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف القسم "${category.name_ar || category.name}"؟`
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (error) {
      setError(
        "تعذر حذف القسم. قد يكون مرتبطاً بمنتجات في القائمة. يمكنك إخفاؤه بدلاً من حذفه. " +
        error.message
      );
      return;
    }

    await loadCategories();
  }

  return (
    <section className="categories-manager" dir="rtl">
      <div className="categories-manager-header">
        <div>
          <span>MAROON / CATEGORIES</span>
          <h2>إدارة الأقسام</h2>
          <p>أضف الأقسام وعدّل أسماءها وترتيبها وظهورها في قائمة العملاء.</p>
        </div>

        <button type="button" onClick={openAddForm}>
          <Plus size={18} />
          إضافة قسم
        </button>
      </div>

      {error && <p className="categories-manager-error" role="alert">{error}</p>}

      {showForm && (
        <form className="category-form" onSubmit={handleSave}>
          <div className="category-form-heading">
            <h3>{editingId === null ? "إضافة قسم جديد" : "تعديل القسم"}</h3>
            <button
              type="button"
              className="category-close"
              onClick={() => setShowForm(false)}
              aria-label="إغلاق"
            >
              <X size={20} />
            </button>
          </div>

          <div className="category-form-grid">
            <label>
              الاسم بالإنجليزية
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                placeholder="Breakfast"
              />
            </label>

            <label>
              الاسم بالعربية
              <input
                value={form.name_ar}
                onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                required
                placeholder="الفطور"
              />
            </label>

            <label className="category-form-wide">
              وصف فرعي (اختياري)
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="وصف قصير للقسم"
              />
            </label>

            <label>
              ترتيب القسم
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              />
            </label>

            <label className="category-active-field">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              القسم ظاهر للعملاء
            </label>
          </div>

          <div className="category-form-actions">
            <button type="submit" disabled={saving}>
              <Save size={17} />
              {saving ? "جارٍ الحفظ..." : "حفظ القسم"}
            </button>
            <button type="button" className="category-cancel" onClick={() => setShowForm(false)}>
              إلغاء
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="categories-manager-empty">جارٍ تحميل الأقسام...</p>
      ) : categories.length === 0 ? (
        <p className="categories-manager-empty">لا توجد أقسام حتى الآن.</p>
      ) : (
        <div className="categories-table-wrap">
          <table className="categories-table">
            <thead>
              <tr>
                <th>الترتيب</th>
                <th>القسم</th>
                <th>الاسم بالإنجليزية</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.sort_order}</td>
                  <td>{category.name_ar}</td>
                  <td>{category.name}</td>
                  <td>
                    <span className={category.is_active ? "category-status active" : "category-status inactive"}>
                      {category.is_active ? "ظاهر" : "مخفي"}
                    </span>
                  </td>
                  <td>
                    <div className="category-row-actions">
                      <button
                        type="button"
                        onClick={() => openEditForm(category)}
                        aria-label="تعديل القسم"
                        title="تعديل"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(category)}
                        aria-label={category.is_active ? "إخفاء القسم" : "إظهار القسم"}
                        title={category.is_active ? "إخفاء" : "إظهار"}
                      >
                        {category.is_active ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                      <button
                        type="button"
                        className="category-delete"
                        onClick={() => handleDelete(category)}
                        aria-label="حذف القسم"
                        title="حذف"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
