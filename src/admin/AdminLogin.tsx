import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { LockKeyhole } from "lucide-react";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error) {
      const { data: adminResult, error: adminError } =
        await supabase.rpc("is_admin");

      console.log("Logged-in user ID:", data.user.id);
      console.log("Is admin:", adminResult);
      console.log("Admin check error:", adminError?.message ?? null);
    }

    setLoading(false);

    if (error) {
      setError("بيانات الدخول غير صحيحة أو تعذّر تسجيل الدخول.");
      return;
    }

    navigate("/admin");
  }

  return (
    <main className="admin-login-page" dir="rtl">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <LockKeyhole size={38} />
        <h1>MAROON</h1>
        <p>تسجيل دخول الإدارة</p>

        <label htmlFor="admin-email">البريد الإلكتروني</label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="admin-password">كلمة المرور</label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p role="alert" className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "جارٍ تسجيل الدخول..." : "دخول"}
        </button>
      </form>
    </main>
  );
}

import './Admin.css';
