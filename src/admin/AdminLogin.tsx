import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { LockKeyhole } from "lucide-react";
import "./Admin.css";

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

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        setError("بيانات الدخول غير صحيحة أو تعذّر تسجيل الدخول.");
        return;
      }

      const { data: adminResult, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError || adminResult !== true) {
        await supabase.auth.signOut();
        setError("هذا الحساب لا يملك صلاحية دخول لوحة الإدارة.");
        return;
      }

      navigate("/admin", { replace: true });
    } catch {
      await supabase.auth.signOut();
      setError("حدث خطأ أثناء التحقق من صلاحيات الحساب. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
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
          autoComplete="username"
        />

        <label htmlFor="admin-password">كلمة المرور</label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        {error && <p role="alert" className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "جارٍ التحقق..." : "دخول"}
        </button>
      </form>
    </main>
  );
}
