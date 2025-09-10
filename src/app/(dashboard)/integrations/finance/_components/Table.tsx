'use client';

import { useEffect, useMemo, useState } from 'react';

// usa teu componente
import { SwitchRadio } from '@/components/SwitchRadio';
import type { PaymentAccount, PaymentProvider } from '@/constants/finance';

// naming rule
type IFormMode = 'create' | 'edit';

const PROVIDERS: PaymentProvider[] = ['PAGSEGURO'];
const STORAGE_KEY = 'finance.paymentAccounts';

function loadAccounts(): PaymentAccount[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as any[];
    return parsed.map(p => ({
      ...p,
      createdAt: new Date(p.createdAt),
      updatedAt: new Date(p.updatedAt),
    }));
  } catch {
    return [];
  }
}

function saveAccounts(list: PaymentAccount[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(
      list.map(a => ({
        ...a,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      })),
    ),
  );
}

function newId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'id-' + Math.random().toString(36).slice(2, 10);
}

/** Formata string para moeda BRL enquanto digita (sem "R$") */
function formatBRL(input: string) {
  const digits = input.replace(/\D/g, '');
  const int = digits ? parseInt(digits, 10) : 0;
  const reais = (int / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  });
  return reais.replace(/\s*R\$\s?/, '');
}

/** Converte "1.234,56" -> 123456 (centavos) */
function parseBRLToCents(input: string): number {
  const cleaned = input
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^\d.]/g, '');
  const val = Number(cleaned);
  if (!Number.isFinite(val)) return NaN;
  return Math.round(val * 100);
}

export function ClientIntegrationsTable() {
  const [data, setData] = useState<PaymentAccount[]>([]);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<IFormMode>('create');
  const [openForm, setOpenForm] = useState(false);
  const [openDeleteId, setOpenDeleteId] = useState<string | null>(null);

  // modal link gerado
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  // modal “gerar link”
  const [openGenerateForId, setOpenGenerateForId] = useState<string | null>(
    null,
  );
  const [genDesc, setGenDesc] = useState('Pagamento de teste');
  const [genValor, setGenValor] = useState('50,00'); // string BRL
  const [genError, setGenError] = useState<string | null>(null);
  const [genSubmitting, setGenSubmitting] = useState(false);

  // form state
  const [formId, setFormId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formProvider, setFormProvider] =
    useState<PaymentProvider>('PAGSEGURO');
  const [formActive, setFormActive] = useState(true);
  const [formToken, setFormToken] = useState('');
  const [formAppId, setFormAppId] = useState('');
  const [formAppKey, setFormAppKey] = useState('');

  useEffect(() => {
    const loaded = loadAccounts();
    setData(loaded.length ? loaded : seed());
  }, []);

  useEffect(() => {
    saveAccounts(data);
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      a =>
        a.name.toLowerCase().includes(q) ||
        a.provider.toLowerCase().includes(q),
    );
  }, [data, query]);

  function seed(): PaymentAccount[] {
    const now = new Date();
    const demo: PaymentAccount = {
      id: newId(),
      name: 'Conta PagSeguro (demo)',
      provider: 'PAGSEGURO',
      active: true,
      credentials: { token: 'seu-token-aqui' },
      createdAt: now,
      updatedAt: now,
    };
    return [demo];
  }

  function resetForm() {
    setFormId(null);
    setFormName('');
    setFormProvider('PAGSEGURO');
    setFormActive(true);
    setFormToken('');
    setFormAppId('');
    setFormAppKey('');
  }

  function openCreate() {
    setMode('create');
    resetForm();
    setOpenForm(true);
  }

  function openEdit(item: PaymentAccount) {
    setMode('edit');
    setFormId(item.id);
    setFormName(item.name);
    setFormProvider(item.provider);
    setFormActive(item.active);
    setFormToken((item.credentials?.token as string) || '');
    setFormAppId((item.credentials?.applicationId as string) || '');
    setFormAppKey((item.credentials?.applicationKey as string) || '');
    setOpenForm(true);
  }

  function validate(): string | null {
    if (!formName.trim()) return 'O nome é obrigatório';
    if (!formProvider) return 'O provedor é obrigatório';
    if (formProvider === 'PAGSEGURO') {
      if (!formToken && !(formAppId && formAppKey)) {
        return 'Informe o token OU (applicationId + applicationKey) para PagSeguro';
      }
    }
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      alert(err);
      return;
    }
    const now = new Date();
    const credentials: Record<string, unknown> = {};
    if (formToken) credentials.token = formToken;
    if (formAppId) credentials.applicationId = formAppId;
    if (formAppKey) credentials.applicationKey = formAppKey;

    if (mode === 'create') {
      const item: PaymentAccount = {
        id: newId(),
        name: formName.trim(),
        provider: formProvider,
        active: formActive,
        credentials,
        createdAt: now,
        updatedAt: now,
      };
      setData(prev => [item, ...prev]);
    } else if (mode === 'edit' && formId) {
      setData(prev =>
        prev.map(p =>
          p.id === formId
            ? {
                ...p,
                name: formName.trim(),
                provider: formProvider,
                active: formActive,
                credentials,
                updatedAt: now,
              }
            : p,
        ),
      );
    }
    setOpenForm(false);
    resetForm();
  }

  function askDelete(id: string) {
    setOpenDeleteId(id);
  }

  function confirmDelete() {
    if (!openDeleteId) return;
    setData(prev => prev.filter(p => p.id !== openDeleteId));
    setOpenDeleteId(null);
  }

  // --------- chamada de API para gerar link (sem prompts) ----------
  async function gerarLinkTesteViaToken(
    token: string,
    name: string,
    centavos: number,
  ) {
    // Pula redirectUrl se não for HTTPS (localhost costuma gerar 400)
    const origin = window.location.origin;
    const isHttps = origin.startsWith('https://');
    const maybeRedirectUrl = isHttps
      ? `${origin}/pagseguro/retorno`
      : undefined;

    const res = await fetch('/api/finance/pagseguro/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Em produção, não envie token do cliente; isso é só para teste local.
      body: JSON.stringify({
        token,
        referenceId: `TEST-${Date.now()}`,
        items: [{ name, quantity: 1, unit_amount: centavos }],
        ...(maybeRedirectUrl ? { redirectUrl: maybeRedirectUrl } : {}),
      }),
    });

    let responseData: any = null;
    let asText = '';
    try {
      responseData = await res.json();
    } catch {
      try {
        asText = await res.text();
      } catch {
        /* ignore */
      }
    }

    if (!res.ok) {
      const serverMessage =
        responseData?.data?.message ||
        responseData?.message ||
        (asText && asText.slice(0, 500)) ||
        `Falha ao gerar link (HTTP ${res.status})`;
      throw new Error(serverMessage);
    }

    const link = responseData?.payLink as string | null;
    if (!link) throw new Error('API não retornou o link de pagamento.');

    setGeneratedLink(link);

    // opcional: abrir em nova aba
    try {
      window.open(link, '_blank', 'noopener,noreferrer');
    } catch {
      /* ignore */
    }
  }
  // ---------------------------------------------------------

  // Abre modal “Pagamento de teste”
  function openGenerateFor(item: PaymentAccount) {
    setGenDesc('Pagamento de teste');
    setGenValor('50,00');
    setGenError(null);
    setOpenGenerateForId(item.id);
  }

  // Confirma geração dentro do modal
  async function confirmGenerate() {
    if (!openGenerateForId) return;

    const account = data.find(d => d.id === openGenerateForId);
    if (!account) {
      setGenError('Conta não encontrada.');
      return;
    }
    const token = (account.credentials?.token as string) || '';
    if (!token) {
      setGenError('Cadastre o Token desta conta para gerar o link.');
      return;
    }

    const name = genDesc.trim();
    if (!name) {
      setGenError('Informe a descrição do item.');
      return;
    }

    const cents = parseBRLToCents(genValor);
    if (!Number.isFinite(cents) || cents <= 0) {
      setGenError('Informe um valor válido maior que zero.');
      return;
    }

    try {
      setGenSubmitting(true);
      await gerarLinkTesteViaToken(token, name, cents);
      setOpenGenerateForId(null); // fecha modal de inputs ao sucesso
    } catch (e: any) {
      setGenError(e?.message || 'Falha ao gerar link');
    } finally {
      setGenSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar por nome ou provedor..."
          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 ring-0 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 sm:max-w-md dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-500"
        />
        <div className="flex items-center gap-3">
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {filtered.length} registro(s)
          </div>
          <button
            onClick={openCreate}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Nova conta
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
        <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800">
          <thead className="bg-neutral-50 dark:bg-neutral-800/60">
            <tr className="text-left text-sm font-semibold text-neutral-600 dark:text-neutral-300">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Provedor</th>
              <th className="px-4 py-3">Ativa</th>
              <th className="px-4 py-3">Atualizado em</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {filtered.map(item => (
              <tr key={item.id} className="text-sm">
                <td className="px-4 py-3">{item.name}</td>
                <td className="px-4 py-3">{item.provider}</td>
                <td className="px-4 py-3">
                  {item.active ? (
                    <span className="rounded bg-green-100 px-2 py-0.5 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                      SIM
                    </span>
                  ) : (
                    <span className="rounded bg-neutral-100 px-2 py-0.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                      NÃO
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {new Date(item.updatedAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      className="rounded-md border border-neutral-300 px-3 py-1 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800"
                      onClick={() => openEdit(item)}
                    >
                      Editar
                    </button>
                    <button
                      className="rounded-md border border-neutral-300 px-3 py-1 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800"
                      onClick={() => {
                        // abre modal bonitão para digitar descrição e valor
                        openGenerateFor(item);
                      }}
                    >
                      Gerar link
                    </button>
                    <button
                      className="rounded-md border border-red-300 px-3 py-1 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/20"
                      onClick={() => askDelete(item.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400"
                  colSpan={5}
                >
                  Nenhum resultado encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {openForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-2xl rounded-md border border-neutral-200 bg-white p-6 shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {mode === 'create' ? 'Nova conta' : 'Editar conta'}
              </h2>
              <button
                onClick={() => {
                  setOpenForm(false);
                  resetForm();
                }}
                className="rounded px-2 py-1 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Nome
                  </label>
                  <input
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Ex.: Loja Matriz PagSeguro"
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder-neutral-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Provedor
                  </label>
                  <select
                    value={formProvider}
                    onChange={e =>
                      setFormProvider(e.target.value as PaymentProvider)
                    }
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                  >
                    {PROVIDERS.map(p => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <SwitchRadio
                    id="active"
                    name="active"
                    checked={formActive}
                    onChange={e => setFormActive(e.currentTarget.checked)}
                  />
                  <span className="text-sm text-neutral-600 dark:text-neutral-300">
                    Status:
                  </span>
                  <span
                    className={`text-sm ${formActive ? 'text-green-700 dark:text-green-300' : 'text-neutral-600 dark:text-neutral-300'}`}
                  >
                    {formActive ? 'Ativa' : 'Inativa'}
                  </span>
                </div>
              </div>

              {/* Credenciais */}
              <div className="rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
                <div className="mb-3 font-semibold text-neutral-800 dark:text-neutral-200">
                  Credenciais
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-sm text-neutral-700 dark:text-neutral-300">
                      Token
                    </label>
                    <input
                      value={formToken}
                      onChange={e => setFormToken(e.target.value)}
                      placeholder="Token (opcional se usar Application ID/Key)"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder-neutral-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm text-neutral-700 dark:text-neutral-300">
                      Application ID
                    </label>
                    <input
                      value={formAppId}
                      onChange={e => setFormAppId(e.target.value)}
                      placeholder="Application ID"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm text-neutral-700 dark:text-neutral-300">
                      Application Key
                    </label>
                    <input
                      value={formAppKey}
                      onChange={e => setFormAppKey(e.target.value)}
                      placeholder="Application Key"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
                  Para PagSeguro: preencha <b>Token</b> ou{' '}
                  <b>Application ID + Application Key</b>.
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpenForm(false);
                    resetForm();
                  }}
                  className="rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  {mode === 'create' ? 'Criar' : 'Salvar alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Delete */}
      {openDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-md border border-neutral-200 bg-white p-6 shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
            <h3 className="mb-2 text-lg font-semibold">Excluir conta</h3>
            <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-300">
              Tem certeza que deseja excluir esta conta? Esta ação não poderá
              ser desfeita.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setOpenDeleteId(null)}
                className="rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Gerar Link (inputs bonitos) */}
      {openGenerateForId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-md border border-neutral-200 bg-white p-6 shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Pagamento de teste</h3>
              <button
                onClick={() => setOpenGenerateForId(null)}
                className="rounded px-2 py-1 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Fechar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Descrição
                </label>
                <input
                  value={genDesc}
                  onChange={e => setGenDesc(e.target.value)}
                  placeholder="Ex.: Mensalidade plano Ouro"
                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder-neutral-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Valor (R$)
                </label>
                <input
                  value={genValor}
                  onChange={e => {
                    const v = e.target.value;
                    const onlyDigits = v.replace(/\D/g, '');
                    const masked = formatBRL(onlyDigits);
                    setGenValor(masked);
                  }}
                  inputMode="numeric"
                  placeholder="0,00"
                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-right tracking-wide outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                />
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Use vírgula para centavos. Ex.: 1.234,56
                </p>
              </div>

              {genError && (
                <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/20 dark:text-red-300">
                  {genError}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setOpenGenerateForId(null)}
                  className="rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
                  disabled={genSubmitting}
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmGenerate}
                  disabled={genSubmitting}
                  className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {genSubmitting ? 'Gerando...' : 'Gerar link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Link Gerado (copiar) */}
      {generatedLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-md border border-neutral-200 bg-white p-6 shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
            <h3 className="mb-2 text-lg font-semibold">
              Link de pagamento gerado
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={generatedLink}
                readOnly
                className="w-full rounded-md border border-neutral-300 bg-neutral-100 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                onClick={e => (e.target as HTMLInputElement).select()}
              />
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(generatedLink);
                    alert('Link copiado!');
                  } catch {
                    alert(
                      'Não foi possível copiar automaticamente. Selecione e copie manualmente.',
                    );
                  }
                }}
                className="rounded-md bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
              >
                Copiar
              </button>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setGeneratedLink(null)}
                className="rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
