import { useCallback, useEffect, useState } from "react";
import { useToast } from "../ui/toast-context";

/** Carrega dados assíncronos; `reload()` refaz o pedido mantendo os dados atuais na tela. */
export function useResource(fetcher, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true });
  const [version, setVersion] = useState(0);

  // `fetcher` costuma ser uma arrow inline nova a cada render; quem decide o refetch são as `deps` do chamador.
  /* oxlint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => active && setState({ data, error: null, loading: false }),
      (error) => active && setState((prev) => ({ data: prev.data, error, loading: false }))
    );
    return () => {
      active = false;
    };
  }, [...deps, version]);
  /* oxlint-enable react-hooks/exhaustive-deps */

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}

/** Executa uma ação com estado de "pendente", toast de sucesso e erro tratado. */
export function useMutation(action, { onSuccess, success } = {}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(
    async (...args) => {
      setPending(true);
      setError(null);
      try {
        const result = await action(...args);
        if (success) toast.show({ tone: "positive", message: typeof success === "function" ? success(result) : success });
        await onSuccess?.(result);
        return { ok: true, result };
      } catch (err) {
        setError(err);
        toast.show({ tone: "negative", message: err.message });
        return { ok: false, error: err };
      } finally {
        setPending(false);
      }
    },
    [action, onSuccess, success, toast]
  );

  return { run, pending, error };
}

/** "Agora" congelado na montagem: mantém o render puro e as contas de prazo consistentes. */
export function useNow() {
  const [now] = useState(() => new Date());
  return now;
}

export function useHotkey(matcher, handler) {
  useEffect(() => {
    function onKeyDown(event) {
      if (matcher(event)) {
        event.preventDefault();
        handler(event);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [matcher, handler]);
}
