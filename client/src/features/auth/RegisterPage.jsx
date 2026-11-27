import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Field, Input, Notice, Select } from "../../ui";
import { usePlatform } from "../platform/platform-context";
import { useAuth } from "./auth-context";
import { AuthLayout } from "./AuthLayout";

const EMPTY_FORM = {
  companyName: "",
  cnpj: "",
  taxRegime: "SIMPLES_NACIONAL",
  sector: "",
  name: "",
  email: "",
  password: "",
};

export default function RegisterPage() {
  const { register } = useAuth();
  const { regimes } = usePlatform();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const errorFor = (field) => (error?.field === field ? error.message : undefined);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err);
      setPending(false);
    }
  }

  return (
    <AuthLayout
      title="Crie a conta da sua empresa"
      subtitle="14 dias grátis no plano Starter. Sem cartão de crédito."
      footer={
        <>
          Já tem uma conta? <Link to="/login" className="link">Entrar</Link>
        </>
      }
    >
      <form className="stack" onSubmit={handleSubmit}>
        {error && !error.field && <Notice tone="negative">{error.message}</Notice>}
        <div className="field-row">
          <Field label="Razão social" htmlFor="companyName" error={errorFor("companyName")}>
            <Input id="companyName" required value={form.companyName} onChange={update("companyName")} placeholder="Sua Empresa Ltda" />
          </Field>
          <Field label="CNPJ" htmlFor="cnpj" error={errorFor("cnpj")} hint="Validado pelos dígitos verificadores">
            <Input id="cnpj" required value={form.cnpj} onChange={update("cnpj")} placeholder="00.000.000/0001-00" />
          </Field>
        </div>
        <div className="field-row">
          <Field label="Regime tributário" htmlFor="taxRegime" error={errorFor("taxRegime")}>
            <Select
              id="taxRegime"
              value={form.taxRegime}
              onChange={update("taxRegime")}
              options={regimes.map((r) => ({ value: r.id, label: r.label }))}
            />
          </Field>
          <Field label="Setor" htmlFor="sector" error={errorFor("sector")}>
            <Input id="sector" value={form.sector} onChange={update("sector")} placeholder="Varejo, Alimentação…" />
          </Field>
        </div>
        <div className="field-row">
          <Field label="Seu nome" htmlFor="name" error={errorFor("name")}>
            <Input id="name" required autoComplete="name" value={form.name} onChange={update("name")} />
          </Field>
          <Field label="E-mail corporativo" htmlFor="reg-email" error={errorFor("email")}>
            <Input id="reg-email" required type="email" autoComplete="email" value={form.email} onChange={update("email")} />
          </Field>
        </div>
        <Field label="Senha" htmlFor="reg-password" error={errorFor("password")} hint="Entre 8 e 72 caracteres">
          <Input
            id="reg-password"
            required
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={form.password}
            onChange={update("password")}
          />
        </Field>
        <Button type="submit" size="lg" block iconRight="arrowRight" disabled={pending}>
          {pending ? "A criar conta..." : "Criar conta grátis"}
        </Button>
      </form>
    </AuthLayout>
  );
}
