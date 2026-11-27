import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Field, Input, Notice } from "../../ui";
import { useAuth } from "./auth-context";
import { AuthLayout } from "./AuthLayout";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "demo@lumina.com.br", password: "lumina123" });
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login(form);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  return (
    <AuthLayout
      title="Entrar na plataforma"
      subtitle="Acesse a tesouraria inteligente da sua empresa."
      footer={
        <>
          Ainda não tem conta? <Link to="/registro" className="link">Comece grátis</Link>
        </>
      }
    >
      <form className="stack" onSubmit={handleSubmit}>
        {error && <Notice tone="negative">{error}</Notice>}
        <Field label="E-mail corporativo" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={update("email")} />
        </Field>
        <Field label="Senha" htmlFor="password">
          <Input id="password" type="password" autoComplete="current-password" required value={form.password} onChange={update("password")} />
        </Field>
        <Button type="submit" size="lg" block iconRight="arrowRight" disabled={pending}>
          {pending ? "A entrar..." : "Entrar"}
        </Button>
        <p className="field-hint" style={{ textAlign: "center" }}>
          Conta de demonstração pré-preenchida — é só clicar em Entrar.
        </p>
      </form>
    </AuthLayout>
  );
}
