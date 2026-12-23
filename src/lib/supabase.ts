import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);

console.log("Supabase URL:", supabaseUrl);

supabase
  .from("categories")
  .select("*")
  .then(({ data, error }) => {
    if (error) {
      console.error("Supabase connection error:", error.message);
    } else {
      console.log("Supabase database connected!", data);
    }
  });