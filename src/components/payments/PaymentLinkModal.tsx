'use client';

import { CreditCard, Link as LinkIcon, Copy, ExternalLink } from 'lucide-react';
import * as React from 'react';
import { useState, useEffect } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

interface IPaymentLinkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaymentLinkModal({
  open,
  onOpenChange,
}: IPaymentLinkModalProps) {
  const [integration, setIntegration] = useState<string>('pagseguro');
  const [account, setAccount] = useState<string>('conta1');
  const [amount, setAmount] = useState<string>('150.00');
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  // Reset suave quando fechar
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setIntegration('pagseguro');
        setAccount('conta1');
        setAmount('150.00');
        setLoading(false);
        setResultUrl(null);
      }, 150);
      return () => clearTimeout(t);
    }
  }, [open]);

  function parseAmount(raw: string) {
    // aceita vírgula ou ponto, remove espaços
    const v = raw.replace(/\s+/g, '').replace(',', '.');
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResultUrl(null);

    const value = parseAmount(amount);
    if (!integration || !account || value <= 0) {
      setLoading(false);
      return;
    }

    // simulação de geração (substitua pela sua API)
    await new Promise(r => setTimeout(r, 600));
    const fakeId = Math.random().toString(36).slice(2, 10).toUpperCase();
    const url = `https://pay.example/${integration}/${fakeId}?account=${account}&amount=${value.toFixed(
      2,
    )}`;

    setResultUrl(url);
    setLoading(false);
  }

  async function handleCopy() {
    if (!resultUrl) return;
    try {
      await navigator.clipboard.writeText(resultUrl);
      // opcional: use seu toast
      // toast.success('Link copiado!');
    } catch {
      // toast.error('Não foi possível copiar');
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Aumentei a largura para 2xl e dei mais "respiro" */}
      <DialogContent className="overflow-hidden p-0 sm:max-w-2xl">
        {/* Header custom com ícone, título e subtítulo */}
        <div className="px-6 pt-6 pb-2">
          <DialogHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="leading-none">
                  Gerar Link de Pagamento
                </DialogTitle>
                <DialogDescription className="mt-1">
                  Preencha os detalhes para criar um link de pagamento
                  personalizado e compartilhe com seu cliente.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <Separator />

        {/* Form em grade responsiva */}
        <form onSubmit={handleGenerate} className="px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <span>Tipo de Integração</span>
                <Badge variant="outline" className="uppercase">
                  {integration}
                </Badge>
              </Label>
              <Select value={integration} onValueChange={setIntegration}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a integração" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pagseguro">PagSeguro</SelectItem>
                  <SelectItem value="pagarme">Pagar.me</SelectItem>
                  <SelectItem value="mercadopago">Mercado Pago</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">
                Selecione o provedor de pagamento que será usado para o link.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Conta</Label>
              <Select value={account} onValueChange={setAccount}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a conta" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conta1">conta1 — Principal</SelectItem>
                  <SelectItem value="conta2">conta2 — Filial</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">
                Conta/empresa atrelada ao provedor selecionado.
              </p>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label>Valor (BRL)</Label>
              <div className="relative">
                <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                  R$
                </span>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="pl-10"
                  placeholder="0,00"
                  required
                />
              </div>
              <p className="text-muted-foreground text-xs">
                Use vírgula ou ponto para decimais (ex.: 150,00 ou 150.00).
              </p>
            </div>
          </div>

          {/* Resultado bonito quando existir link */}
          {resultUrl && (
            <div className="bg-muted/30 mt-5 rounded-lg border p-4">
              <div className="mb-2 flex items-center gap-2">
                <LinkIcon className="h-4 w-4" />
                <p className="text-sm font-medium">Link gerado</p>
              </div>
              <div className="bg-background rounded-md border p-2">
                <p className="truncate text-sm">{resultUrl}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={handleCopy}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copiar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.open(resultUrl, '_blank')}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Abrir
                </Button>
              </div>
            </div>
          )}

          <DialogFooter className="mt-6">
            <Button type="submit" disabled={loading}>
              {loading ? 'Gerando…' : 'Gerar Link'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
