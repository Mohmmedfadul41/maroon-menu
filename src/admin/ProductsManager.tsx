import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Plus, Pencil, Trash2, X, Save, Eye, EyeOff,
  Image as ImageIcon,
} from "lucide-react";

type Category = {
  id: number;
  name: string;
  name_ar: string;
};

type Product = {
  id: number;
  category_id: number | null;
  name: string;
  name_ar: string;
  description: string | null;
  description_ar: string | null;
  price: number;
  calories: number | null;
  image_url: string | null;
  tag: string | null;
  is_available: boolean;
  sort_order: number;
  ingredients: string | null;
  ingredients_ar: string | null;
  allergens: string | null;
  allergens_ar: string | null;
};

const emptyForm = {
  category_id: "",
  name: "",
  name_ar: "",
  description: "",
  description_ar: "",
  price: "",
  calories: "",
  image_url: "",
  tag: "",
  is_available: true,
  sort_order: "0",
  ingredients: "",
  ingredients_ar: "",
  allergens: "",
  allergens_ar: "",
};

export default function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    const [productsResult, categoriesResult] = await Promise.all([
      supabase.from("products").select("*").order("sort_order"),
      supabase.from("categories").select("id, name, name_ar").order("sort_order"),
    ]);

    if (productsResult.error) {
      setError(productsResult.error.message);
    } else {
      setProducts((productsResult.data ?? []) as Product[]);
    }

    if (categoriesResult.error) {
      setError(categoriesResult.error.message);
    } else {
      setCategories((categoriesResult.data ?? []) as Category[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setPreview("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);
    setForm({
      category_id: product.category_id?.toString() ?? "",
      name: product.name,
      name_ar: product.name_ar,
      description: product.description ?? "",
      description_ar: product.description_ar ?? "",
      price: product.price.toString(),
      calories: product.calories?.toString() ?? "",
      image_url: product.image_url ?? "",
      tag: product.tag ?? "",
      is_available: product.is_available,
      sort_order: product.sort_order.toString(),
      ingredients: product.ingredients ?? "",
      ingredients_ar: product.ingredients_ar ?? "",
      allergens: product.allergens ?? "",
      allergens_ar: product.allergens_ar ?? "",
    });
    setSelectedImage(null);
    setPreview(product.image_url ?? "");
    setError("");
    setShowForm(true);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("اختر صورة بصيغة JPG أو PNG أو WebP فقط.");
      e.target.value = "";
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      setError("حجم الصورة يجب ألا يتجاوز 500 ميجابايت.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  }
  async function uploadImage() {
    if (!selectedImage) return form.image_url || null;

    const extension = selectedImage.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `products/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("menu-images")
      .upload(filePath, selectedImage, {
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
    setSaving(true);
    setError("");

    try {
      const imageUrl = await uploadImage();

      const payload = {
        category_id: form.category_id ? Number(form.category_id) : null,
        name: form.name.trim(),
        name_ar: form.name_ar.trim(),
        description: form.description.trim() || null,
        description_ar: form.description_ar.trim() || null,
        price: Number(form.price),
        calories: form.calories.trim() ? Number(form.calories) : null,
        image_url: imageUrl,
        tag: form.tag.trim() || null,
        is_available: form.is_available,
        sort_order: Number(form.sort_order),
        ingredients: form.ingredients.trim() || null,
        ingredients_ar: form.ingredients_ar.trim() || null,
        allergens: form.allergens.trim() || null,
        allergens_ar: form.allergens_ar.trim() || null,
      };

      const result = editingId === null
        ? await supabase.from("products").insert(payload).select("id").single()
        : await supabase.from("products").update(payload).eq("id", editingId).select("id").maybeSingle();

      if (result.error) throw result.error;
      if (!result.data) {
        throw new Error("لم يتم حفظ التغيير. تحقق من صلاحيات المدير في قاعدة البيانات (RLS).");
      }

      setShowForm(false);
      setEditingId(null);
      setSelectedImage(null);
      setPreview("");
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء حفظ المنتج.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(product: Product) {
    setError("");

    const { error } = await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", product.id);

    if (error) {
      setError(error.message);
      return;
    }

    await loadData();
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف "${product.name_ar || product.name}"؟`
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setError(error.message);
      return;
    }

    await loadData();
  }

  return (
    <section className="products-manager" dir="rtl">
      <div className="products-manager-header">
        <div>
          <span>MAROON / PRODUCTS</span>
          <h2>إدارة الأطعمة والمنتجات</h2>
          <p>أضف المنتجات وعدّل تفاصيلها وصورها وأسعارها.</p>
        </div>

        <button type="button" onClick={openAddForm}>
          <Plus size={18} />
          إضافة منتج
        </button>
      </div>

      {error && <p className="products-manager-error" role="alert">{error}</p>}

      {showForm && (
        <form className="product-form" onSubmit={handleSave}>
          <div className="product-form-heading">
            <h3>{editingId === null ? "إضافة منتج جديد" : "تعديل المنتج"}</h3>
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
            <label>الاسم بالإنجليزية
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>

            <label>
              الاسم بالعربية
              <input
                value={form.name_ar}
                onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                required
              />
            </label>

            <label>
              القسم
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              >
                <option value="">بدون قسم</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_ar} — {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              السعر
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </label>

            <label>
              السعرات الحرارية
              <input
                type="number"
                min="0"
                value={form.calories}
                onChange={(e) => setForm({ ...form, calories: e.target.value })}
              />
            </label>

            <label>
              الترتيب
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              />
            </label>

            <label className="product-form-wide">
              الوصف بالإنجليزية
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <label className="product-form-wide">
              الوصف بالعربية
              <textarea
                rows={3}
                value={form.description_ar}
                onChange={(e) => setForm({ ...form, description_ar: e.target.value })}
              />
            </label>

            <label>
              المكونات بالإنجليزية
              <textarea
                rows={3}
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
              />
            </label>

            <label>
              المكونات بالعربية
              <textarea
                rows={3}
                value={form.ingredients_ar}
                onChange={(e) => setForm({ ...form, ingredients_ar: e.target.value })}
              />
            </label>

            <label>
              مسببات الحساسية بالإنجليزية
              <textarea
                rows={3}
                value={form.allergens}
                onChange={(e) => setForm({ ...form, allergens: e.target.value })}
              />
            </label>

            <label>
              مسببات الحساسية بالعربية
              <textarea
                rows={3}
                value={form.allergens_ar}
                onChange={(e) => setForm({ ...form, allergens_ar: e.target.value })}
              />
            </label>

            <label>
              الوسم (اختياري)
              <input
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
                placeholder="Bestseller"
              />
            </label>

            <label className="product-image-upload">
              صورة المنتج
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
              <small>JPG أو PNG أو WEBP — الحد الأقصى 500MB</small>
            </label>

            {preview && (
              <div className="product-image-preview">
                <img src={preview} alt="معاينة صورة المنتج" />
                <button
                  type="button"
                  className="remove-image-button"
                  onClick={() => {
                    setSelectedImage(null);
                    setPreview("");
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
                onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
              />
              المنتج متاح للعملاء
            </label>
          </div>

          <div className="product-form-actions">
            <button type="submit" disabled={saving}>
              <Save size={17} />
              {saving ? "جارٍ الحفظ..." : "حفظ المنتج"}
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
        <p className="products-manager-empty">جارٍ تحميل المنتجات...</p>
      ) : products.length === 0 ? (
        <p className="products-manager-empty">لا توجد منتجات حتى الآن.</p>
      ) : (
        <div className="products-table-wrap">
          <table className="products-table">
            <thead>
              <tr>
                <th>الصورة</th>
                <th>المنتج</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.image_url ? (
                      <img className="product-table-image" src={product.image_url} alt="" />
                    ) : (
                      <span className="product-no-image"><ImageIcon size={20} /></span>
                    )}
                  </td>
                  <td>
                    <strong>{product.name_ar}</strong>
                    <small className="product-table-english">{product.name}</small>
                  </td>
                  <td>
                    {categories.find((category) => category.id === product.category_id)?.name_ar ?? "—"}
                  </td>
                  <td>{Number(product.price).toFixed(2)}</td>
                  <td>
                    <span className={product.is_available ? "product-status active" : "product-status inactive"}>
                      {product.is_available ? "متاح" : "مخفي"}
                    </span>
                  </td>
                  <td>
                    <div className="product-row-actions">
                      <button type="button" onClick={() => openEditForm(product)} title="تعديل">
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleAvailability(product)}
                        title={product.is_available ? "إخفاء" : "إظهار"}
                      >
                        {product.is_available ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                      <button
                        type="button"
                        className="product-delete"
                        onClick={() => handleDelete(product)}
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
