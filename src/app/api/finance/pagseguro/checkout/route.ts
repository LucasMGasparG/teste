import { NextResponse } from 'next/server';

type IFrontItem = { name: string; quantity: number; unit_amount: number };

// Apenas para TESTES: aceita token vindo do cliente e NÃO usa process.env.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { token, referenceId, items, redirectUrl } = body as {
      token?: string;
      referenceId?: string;
      items?: IFrontItem[];
      redirectUrl?: string;
    };

    // validações do payload do front
    if (!referenceId) {
      return NextResponse.json(
        { message: 'referenceId é obrigatório.' },
        { status: 400 },
      );
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: 'items é obrigatório.' },
        { status: 400 },
      );
    }
    for (const it of items) {
      if (
        !it?.name ||
        !Number.isFinite(it?.quantity) ||
        !Number.isFinite(it?.unit_amount)
      ) {
        return NextResponse.json(
          {
            message:
              'item inválido: name, quantity e unit_amount (centavos) são obrigatórios.',
          },
          { status: 400 },
        );
      }
    }

    // Apenas token do body (sem process.env)
    const bearer = token;
    if (!bearer) {
      return NextResponse.json(
        {
          message:
            'Token PagBank ausente. Envie no body como { token: "SEU_TOKEN" } (apenas para testes).',
        },
        { status: 400 },
      );
    }

    // Monta payload no formato do PagBank (snake_case)
    const checkoutPayload = {
      reference_id: referenceId,
      redirect_url: redirectUrl, // recomendado
      items: items.map(i => ({
        name: i.name,
        quantity: i.quantity,
        unit_amount: Math.round(Number(i.unit_amount)), // centavos
      })),
      // Campos opcionais:
      // payment_methods: [{ type: 'CREDIT_CARD' }, { type: 'PIX' }, { type: 'BOLETO' }],
      // customer_modifiable: true,
      // address_modifiable: true,
      // expiration_date: '2025-12-31T23:59:59-03:00',
    };

    const psRes = await fetch('https://sandbox.api.pagseguro.com/checkouts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearer}`,
      },
      body: JSON.stringify(checkoutPayload),
    });

    // tenta json; fallback para texto
    let psBody: any = null;
    let psText = '';
    try {
      psBody = await psRes.json();
    } catch {
      try {
        psText = await psRes.text();
      } catch {
        /* ignore */
      }
    }

    if (!psRes.ok) {
      const msg =
        psBody?.message ||
        psBody?.error_messages?.[0]?.description ||
        (psText && psText.slice(0, 500)) ||
        `Falha ao criar checkout (HTTP ${psRes.status}).`;
      // sem console.* — devolvemos info de debug na resposta
      return NextResponse.json(
        { message: msg, debug: psBody ?? psText },
        { status: 400 },
      );
    }

    // extrai link de pagamento (rel: "PAY")
    const links: { rel?: string; href?: string }[] = psBody?.links ?? [];
    const payLink =
      links.find(l => (l.rel || '').toUpperCase() === 'PAY')?.href ||
      links.find(l => (l.rel || '').toUpperCase().includes('PAY'))?.href ||
      null;

    if (!payLink) {
      return NextResponse.json(
        {
          message: 'Checkout criado, mas não encontrei o link de pagamento.',
          debug: psBody,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({ payLink, data: psBody });
  } catch (e: any) {
    return NextResponse.json(
      {
        message: 'Erro inesperado no servidor.',
        debug: { error: String(e?.message || e) },
      },
      { status: 500 },
    );
  }
}
