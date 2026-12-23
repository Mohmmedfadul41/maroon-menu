import { supabase } from "./supabase";

export async function getMenuData() {
  const [categoriesResult, productsResult, drinksResult] =
    await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order"),

      supabase
        .from("products")
        .select("*")
        .eq("is_available", true)
        .order("sort_order"),

      supabase
        .from("drinks")
        .select("*")
        .eq("is_available", true)
        .order("sort_order"),
    ]);

  if (categoriesResult.error) {
    throw categoriesResult.error;
  }

  if (productsResult.error) {
    throw productsResult.error;
  }

  if (drinksResult.error) {
    throw drinksResult.error;
  }

  return {
    categories: categoriesResult.data ?? [],
    products: productsResult.data ?? [],
    drinks: drinksResult.data ?? [],
  };
}
