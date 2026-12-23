import { supabase } from "./supabase";

const categories = [
  {
    name: "TO START",
    name_ar: "المقبلات",
    subtitle: "A beautiful beginning",
    sort_order: 1,
  },
  {
    name: "BURGERS",
    name_ar: "البرجر",
    subtitle: "Crafted to be remembered",
    sort_order: 2,
  },
  {
    name: "SIDES & SAUCES",
    name_ar: "الأطباق الجانبية",
    subtitle: "The perfect companions",
    sort_order: 3,
  },
  {
    name: "SWEETS",
    name_ar: "الحلويات",
    subtitle: "A sweet ending",
    sort_order: 4,
  },
];

const products = [
  {
    category: "المقبلات",
    name: "Maroon Salad",
    name_ar: "سلطة مارون",
    description: "Fresh greens, seasonal ingredients and signature dressing.",
    description_ar: "خضروات طازجة مع صلصة مارون الخاصة.",
    price: 32,
    calories: 280,
    image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",
    tag: "FRESH",
  },
  {
    category: "المقبلات",
    name: "Korean Wings",
    name_ar: "أجنحة كورية",
    description: "Crispy wings coated in our special Korean glaze.",
    description_ar: "أجنحة مقرمشة بصوص كوري مميز.",
    price: 38,
    calories: 420,
    image_url: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=900",
    tag: "SIGNATURE",
  },
  {
    category: "المقبلات",
    name: "Shrimp Tempura",
    name_ar: "روبيان تمبورا",
    description: "Golden crispy shrimp served with a special dip.",
    description_ar: "روبيان مقرمش يقدم مع صلصة خاصة.",
    price: 42,
    calories: 360,
    image_url: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=900",
  },
  {
    category: "البرجر",
    name: "Mustard Smash",
    name_ar: "مسترد سماش",
    description: "Smash beef, melted cheese and signature mustard sauce.",
    description_ar: "لحم سماش مع الجبن وصوص المستردة الخاص.",
    price: 42,
    calories: 650,
    image_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900",
    tag: "BEST SELLER",
  },
  {
    category: "البرجر",
    name: "Smokey Burger",
    name_ar: "سموكي برجر",
    description: "Juicy beef patty with smoky sauce and melted cheese.",
    description_ar: "لحم طري مع صوص مدخن وجبن ذائب.",
    price: 45,
    calories: 720,
    image_url: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=900",
  },
  {
    category: "البرجر",
    name: "Truffle Mushroom",
    name_ar: "ترافل مشروم",
    description: "Beef, sautéed mushrooms and creamy truffle sauce.",
    description_ar: "لحم مع المشروم وصوص الترافل الكريمي.",
    price: 49,
    calories: 690,
    image_url: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=900",
    tag: "CHEF'S PICK",
  },
  {
    category: "الأطباق الجانبية",
    name: "Cajun Fries",
    name_ar: "بطاطس كاجون",
    description: "Golden fries seasoned with our Cajun spice mix.",
    description_ar: "بطاطس ذهبية بتتبيلة الكاجون.",
    price: 18,
    calories: 320,
    image_url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900",
  },
  {
    category: "الأطباق الجانبية",
    name: "Maroon Sauce",
    name_ar: "صوص مارون",
    description: "Our house-made signature sauce.",
    description_ar: "صوص مارون الخاص بتحضيرنا.",
    price: 5,
    calories: 90,
    image_url: "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=900",
  },
  {
    category: "الحلويات",
    name: "Maroon Sweet",
    name_ar: "حلى مارون",
    description: "A beautiful dessert for a perfect finish.",
    description_ar: "حلى مميز لتحلية ختام وجبتك.",
    price: 28,
    calories: 390,
    image_url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=900",
    tag: "DESSERT",
  },
];

const drinks = [
  { name: "Sparkling Water", name_ar: "مياه غازية", price: 12 },
  { name: "Soft Drink", name_ar: "مشروب غازي", price: 8 },
  { name: "Still Water", name_ar: "مياه عادية", price: 5 },
];

export async function seedMenu() {
  const categoryIds: Record<string, string> = {};

  for (const category of categories) {
    const { data: existing, error: searchError } = await supabase
      .from("categories")
      .select("id")
      .eq("name_ar", category.name_ar)
      .limit(1);

    if (searchError) throw searchError;

    let categoryId = existing?.[0]?.id;

    if (categoryId) {
      const { error } = await supabase
        .from("categories")
        .update(category)
        .eq("id", categoryId);

      if (error) throw error;
    } else {
      const { data, error } = await supabase
        .from("categories")
        .insert(category)
        .select("id")
        .single();

      if (error) throw error;
      categoryId = data.id;
    }

    categoryIds[category.name_ar] = categoryId;
  }

  for (const product of products) {
    const categoryId = categoryIds[product.category];

    const productData = {
      category_id: categoryId,
      name: product.name,
      name_ar: product.name_ar,
      description: product.description,
      description_ar: product.description_ar,
      price: product.price,
      calories: product.calories,
      image_url: product.image_url,
      tag: product.tag ?? null,
      is_available: true,
    };

    const { data: existing, error: searchError } = await supabase
      .from("products")
      .select("id")
      .eq("name", product.name)
      .limit(1);

    if (searchError) throw searchError;

    if (existing?.length) {
      const { error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", existing[0].id);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("products")
        .insert(productData);

      if (error) throw error;
    }
  }

  for (const drink of drinks) {
    const { data: existing, error: searchError } = await supabase
      .from("drinks")
      .select("id")
      .eq("name", drink.name)
      .limit(1);

    if (searchError) throw searchError;

    if (existing?.length) {
      const { error } = await supabase
        .from("drinks")
        .update({ ...drink, is_available: true })
        .eq("id", existing[0].id);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("drinks")
        .insert({ ...drink, is_available: true });

      if (error) throw error;
    }
  }

  return {
    categories: categories.length,
    products: products.length,
    drinks: drinks.length,
  };
}