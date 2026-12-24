import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Plus, Pencil, Trash2, X, Save, Eye, EyeOff, Image as ImageIcon
} from "lucide-react";

type Drink = {
  id: number;
  name: string;
  name_ar: string;
  price: number;
  is_available: boolean;
  sort_order: number;
  image_url: string | null;
};

const emptyForm = {
  name: "",
  name_ar: "",
  price: 0,
  is_available: true,
  sort_order: 0,
  image_url: "",
};

export default function DrinksManager() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  async function loadDrinks() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("drinks")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) setError(error.message);
    else setDrinks((data ?? []) as Drink[]);

    setLoading(false);
  }

  useEffect(() => {
    loadDrinks();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setShowForm(true);
    setError("");
  }

  function openEditForm(drink: Drink) {
    setEditingId(drink.id);
    setForm({
      name: drink.name,
      name_ar: drink.name_ar,
      price: Number(drink.price),
      is_available: drink.is_available,
      sort_order: drink.sort_order,
      image_url: drink.image_url ?? "",
    });
    setImageFile(null);
    setImagePreview(drink.image_url ?? "");
    setShowForm(true);
    setError("");
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("اختر صورة بصيغة JPG أو PNG أو WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      setError("حجم الصورة يجب ألا يتجاوز 500 ميجابايت.");
      e.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function uploadImage() {
    if (!imageFile) return form.image_url || null;

    const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `drinks/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("menu-images")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("menu-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }
  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setError("أدخل سعراً صحيحاً.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const imageUrl = await uploadImage();

      const payload = {
        name: form.name.trim(),
        name_ar: form.name_ar.trim(),
        price: Number(form.price),
        is_available: form.is_available,
        sort_order: Number(form.sort_order),
        image_url: imageUrl,
      };

      const result = editingId === null
        ? await supabase.from("drinks").insert(payload)
        : await supabase.from("drinks").update(payload).eq("id", editingId);

      if (result.error) throw result.error;

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setImageFile(null);
      setImagePreview("");
      await loadDrinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء الحفظ.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(drink: Drink) {
    setError("");

    const { error } = await supabase
      .from("drinks")
      .update({ is_available: !drink.is_available })
      .eq("id", drink.id);

    if (error) setError(error.message);
    else await loadDrinks();
  }

  async function handleDelete(drink: Drink) {
    if (!window.confirm(`هل أنت متأكد من حذف المشروب "${drink.name_ar}"؟`)) {
      return;
    }

    setError("");

    const { error } = await supabase
      .from("drinks")
      .delete()
      .eq("id", drink.id);

    if (error) setError(error.message);
    else await loadDrinks();
  }

  return (
    <section className="products-manager" dir="rtl">
      <div className="products-manager-header">
        <div>
          <span>MAROON / DRINKS</span>
          <h2>إدارة المشروبات</h2>
          <p>أضف المشروبات وعدّل أسعارها وصورها وحالة ظهورها للعملاء.</p>
        </div>
        <button type="button" onClick={openAddForm}>
          <Plus size={18} />
          إضافة مشروب
        </button>
      </div>

      {error && <p className="products-manager-error" role="alert">{error}</p>}

      {showForm && (
        <form className="product-form" onSubmit={handleSave}>
          <div className="product-form-heading">
            <h3>{editingId === null ? "إضافة مشروب جديد" : "تعديل المشروب"}</h3>
            <button
              type="button"
              className="product-close"
              onClick={() => setShowForm(false)}
              aria-label="إغلاق"
            >
              <X size={20} />
            </button>
          </div>

          <div className="product-form-grid">
            <label>
              الاسم بالإنجليزية
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Iced Latte"
                required
              />
            </label>

            <label>
              الاسم بالعربية
              <input
                value={form.name_ar}
                onChange={e => setForm({ ...form, name_ar: e.target.value })}
                placeholder="آيس لاتيه"
                required
              />
            </label>

            <label>
              السعر
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                required
              />
            </label>

            <label>
              ترتيب المشروب
              <input
                type="number"
                value={form.sort_order}
                onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })}
              />
            </label>

            <label className="product-image-upload">
              صورة المشروب
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
              <small>JPG أو PNG أو WEBP — الحد الأقصى 500MB</small>
            </label>

            {imagePreview && (
              <div className="product-image-preview">
                <img src={imagePreview} alt="معاينة المشروب" />
                <button
                  type="button"
                  className="remove-image-button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview("");
                    setForm((current) => ({ ...current, image_url: "" }));
                  }}
                >
                  إزالة الصورة
                </button>
              </div>
            )}

            <label className="product-active-field">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={e => setForm({ ...form, is_available: e.target.checked })}
              />
              المشروب متاح ويظهر للعملاء
            </label>
          </div>

          <div className="product-form-actions">
            <button type="submit" disabled={saving}>
              <Save size={17} />
              {saving ? "جارٍ الحفظ..." : "حفظ المشروب"}
            </button>
            <button
              type="button"
              className="product-cancel"
              onClick={() => setShowForm(false)}
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="products-manager-empty">جارٍ تحميل المشروبات...</p>
      ) : drinks.length === 0 ? (
        <p className="products-manager-empty">لا توجد مشروبات حتى الآن.</p>
      ) : (
        <div className="products-table-wrap">
          <table className="products-table">
            <thead>
              <tr>
                <th>الصورة</th>
                <th>المشروب</th>
                <th>السعر</th>
                <th>الترتيب</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {drinks.map(drink => (
                <tr key={drink.id}>
                  <td>
                    {drink.image_url ? (
                      <img
                        className="product-table-image"
                        src={drink.image_url}
                        alt={drink.name_ar}
                      />
                    ) : (
                      <span className="product-no-image">
                        <ImageIcon size={20} />
                      </span>
                    )}
                  </td>
                  <td>
                    <strong>{drink.name_ar}</strong>
                    <small className="product-table-english">{drink.name}</small>
                  </td>
                  <td>{Number(drink.price).toFixed(2)}</td>
                  <td>{drink.sort_order}</td>
                  <td>
                    <span className={drink.is_available ? "product-status active" : "product-status inactive"}>
                      {drink.is_available ? "متاح" : "مخفي"}
                    </span>
                  </td>
                  <td>
                    <div className="product-row-actions">
                      <button
                        type="button"
                        onClick={() => openEditForm(drink)}
                        title="تعديل"
                        aria-label="تعديل المشروب"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleAvailability(drink)}
                        title={drink.is_available ? "إخفاء" : "إظهار"}
                        aria-label={drink.is_available ? "إخفاء المشروب" : "إظهار المشروب"}
                      >
                        {drink.is_available ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                      <button
                        type="button"
                        className="product-delete"
                        onClick={() => handleDelete(drink)}
                        title="حذف"
                        aria-label="حذف المشروب"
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