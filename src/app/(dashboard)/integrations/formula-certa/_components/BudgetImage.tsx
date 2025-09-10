import { toBlob, toPng } from 'html-to-image';
import { Check, CircleSlash2, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { SwitchRadio } from '@/components/SwitchRadio';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supportedCurrencies } from '@/constants/supportedCurrencies';
import { useAuth } from '@/hooks/useAuth';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';

// peer/elo.svg peer-checked/elo.svg:border-destructive
// peer/hipercard.svg peer-checked/hipercard.svg:border-destructive
// peer/mastercard.svg peer-checked/mastercard.svg:border-destructive
// peer/pix.svg peer-checked/pix.svg:border-destructive
// peer/visa.svg peer-checked/visa.svg:border-destructive
// peer/pharmapet-stamp.png peer-checked/pharmapet-stamp.png:border-destructive
// peer/pharma-alagoas-stamp.png peer-checked/pharma-alagoas-stamp.png:border-destructive

type IHandleToggleSelectPaymentsParams = {
  checked: boolean;
  payment: string;
};

type IFooterTypes = 'payments' | 'shipping';

type IHeaderImage = 'default' | 'pharmapet';

type IFormulaCertaBudgetImageProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function FormulaCertaBudgetImage({
  isOpen,
  onClose,
}: IFormulaCertaBudgetImageProps) {
  const locale = useLocale();
  const currency =
    supportedCurrencies[locale as keyof typeof supportedCurrencies];
  const t = useTranslations('FormulaCertaPage');

  const paymentImages = {
    elo: {
      src: '/assets/elo.svg',
      alt: t('elo-alt'),
    },
    hipercard: {
      src: '/assets/hipercard.svg',
      alt: t('hipercard-alt'),
    },
    mastercard: {
      src: '/assets/mastercard.svg',
      alt: t('mastercard-alt'),
    },
    pix: {
      src: '/assets/pix.svg',
      alt: t('pix-alt'),
    },
    visa: {
      src: '/assets/visa.svg',
      alt: t('visa-alt'),
    },
  };

  const stampImages = {
    pharmapet: {
      src: '/assets/pharmapet-stamp.png',
      alt: t('pharmapet-stamp-alt'),
    },
    'pharma-alagoas': {
      src: '/assets/pharma-alagoas-stamp.png',
      alt: t('pharma-alagoas-stamp-alt'),
    },
  };

  const { savedBudgets, savedProducts } = useFormulaCertaContext();
  const employeeInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const [employee, setEmployee] = useState<string>();

  const budgetsValues = savedBudgets.reduce(
    (acc, budget) => {
      acc.value += budget.value + budget.discount;
      acc.discount += budget.discount;

      return acc;
    },
    { value: 0, discount: 0 } as { value: number; discount: number },
  );
  const productsValue = savedProducts.reduce(
    (acc, product) => {
      const discountPercentage = (product.discount ?? 0) / 100;

      const discount = product.price * product.quantity * discountPercentage;

      acc.value += product.price * product.quantity;
      acc.discount += discount;

      return acc;
    },
    { value: 0, discount: 0 } as { value: number; discount: number },
  );
  const total = budgetsValues.value + productsValue.value;
  const totalDiscount = budgetsValues.discount + productsValue.discount;
  const totalWithDiscount = total - totalDiscount;

  const [priceType, setPriceType] = useState('unique');
  const [choosingCardPrice, setChoosingCardPrice] = useState(true);
  const [cardPrice, setCardPrice] = useState(0);
  const [choosingPixPrice, setChoosingPixPrice] = useState(false);
  const [pixPrice, setPixPrice] = useState(totalWithDiscount);
  const [headerImage, setHeaderImage] = useState<IHeaderImage>('default');
  const [selectedStamp, setSelectedStamp] = useState<string>();
  const [footerType, setFooterType] = useState<IFooterTypes>('payments');
  const [selectedPayments, setSelectedPayments] = useState<string[]>([
    '/assets/elo.svg',
    '/assets/hipercard.svg',
    '/assets/mastercard.svg',
    '/assets/pix.svg',
    '/assets/visa.svg',
  ]);

  function handleChangeHeaderImage(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.checked) {
      setHeaderImage('pharmapet');
    } else {
      setHeaderImage('default');
    }
  }

  function handleChangeFooterImage(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.checked) {
      setFooterType('shipping');
    } else {
      setFooterType('payments');
    }
  }

  async function handleCopyImage() {
    if (savedBudgets.length === 0 && !employee) {
      toast.error(t('operator-name-required'));
      employeeInputRef.current?.focus();
      return;
    }

    const image = document.getElementById('budget-image');

    if (!image) {
      toast.error(t('error-when-copy-image-try-again'));

      return;
    }

    try {
      image.style.height = '100%';

      const blob = await toBlob(image);

      if (!blob) {
        toast.error(t('error-when-copy-image'));

        return;
      }

      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);

      toast.success(t('copy-image-success-message'));
    } catch {
      toast.error(t('error-when-copy-image'));
    } finally {
      image.style.height = '750px';
    }
  }

  async function handleDownloadImage() {
    if (savedBudgets.length === 0 && !employee) {
      toast.error(t('operator-name-required'));
      employeeInputRef.current?.focus();
      return;
    }

    const image = document.getElementById('budget-image');

    if (!image) {
      toast.error(t('error-when-download-image-try-again'));

      return;
    }

    try {
      image.style.height = '100%';

      const src = await toPng(image);

      const a = document.createElement('a');

      a.href = src;
      a.download = `${'budget-image'}.png`;

      a.click();
    } catch {
      toast.error(t('error-when-download-image'));
    } finally {
      image.style.height = '750px';
    }
  }

  function handleToggleSelectPayment({
    checked,
    payment,
  }: IHandleToggleSelectPaymentsParams) {
    if (checked) {
      setSelectedPayments(currentPayments => [...currentPayments, payment]);
    } else {
      setSelectedPayments(currentPayments =>
        currentPayments.filter(element => element !== payment),
      );
    }
  }

  function handleSaveEmployeeName() {
    if (!employeeInputRef.current) {
      toast.error(t('save-operator-name-error'));

      return;
    }

    if (employeeInputRef.current.value.trim() === '') {
      toast.error(t('please-type-operator-name'));
      employeeInputRef.current?.focus();
      return;
    }

    setEmployee(employeeInputRef.current.value);
  }

  function handleEditEmployeeName() {
    setEmployee(undefined);
  }

  function handleToggleSelectStamp(stamp?: string) {
    setSelectedStamp(stamp);
  }

  useEffect(() => {
    if (user && isOpen) {
      setEmployee(`${user.firstName} ${user.lastName}`);
    }
  }, [user, isOpen]);

  useEffect(() => {
    if (savedBudgets[0]?.isPet) {
      setHeaderImage('pharmapet');
      setSelectedStamp(stampImages.pharmapet.src);
    } else {
      setHeaderImage('default');
      setSelectedStamp(undefined);
    }
  }, [savedBudgets]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-7xl">
        <DialogHeader>
          <DialogTitle>{t('budget-image-modal-title')}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 lg:grid-cols-[350px_auto]">
          <div>
            <p className="text-secondary-foreground max-w-[280px] text-base font-bold">
              {t('modify-budget-info')}
            </p>

            <p className="text-secondary-foreground mt-4 text-xs">
              {t('click-to-change-header-image')}
            </p>

            <input
              type="checkbox"
              className="peer hidden"
              id="headerImage"
              onChange={handleChangeHeaderImage}
            />

            <label
              htmlFor="headerImage"
              className="peer peer-checked:border-destructive block cursor-pointer border-2"
            >
              <Image
                src="/assets/pharmapet-logo.jpg"
                alt={t('logo-pharmapet-alt')}
                className="w-full"
                width={800}
                height={100}
                unoptimized
              />
            </label>

            <p className="text-secondary-foreground mt-8 text-xs">
              {t('select-stamp-to-apply')}
            </p>

            <div className="flex w-full gap-2">
              <input
                type="radio"
                id="defaultStamp"
                name="defaultStamp"
                checked={selectedStamp === undefined}
                onChange={() => handleToggleSelectStamp()}
                className="peer/defaultStamp hidden"
              />

              <label
                htmlFor="defaultStamp"
                className="peer-checked/defaultStamp:border-destructive flex h-16 w-16 cursor-pointer items-center justify-center border-2 p-1"
              >
                <CircleSlash2 className="text-destructive text-5xl" />
              </label>

              {Object.values(stampImages).map(image => (
                <>
                  <input
                    type="radio"
                    id={image.src}
                    name="stamp"
                    checked={selectedStamp === image.src}
                    onChange={() => handleToggleSelectStamp(image.src)}
                    className={`peer/${image.src.split('/')[2]} hidden`}
                  />

                  <label
                    htmlFor={image.src}
                    className={`flex cursor-pointer items-center justify-center border-2 bg-white p-1 peer-checked/${
                      image.src.split('/')[2]
                    }:border-destructive`}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={80}
                      height={80}
                      className="h-12 w-12 object-contain"
                      unoptimized
                    />
                  </label>
                </>
              ))}
            </div>

            <p className="text-secondary-foreground mt-8 text-xs">
              {t('click-to-change-footer-image')}
            </p>

            <input
              type="checkbox"
              className="peer/footer hidden"
              id="footerImage"
              onChange={handleChangeFooterImage}
            />

            <label
              htmlFor="footerImage"
              className="peer-checked/footer:border-destructive block cursor-pointer border-2"
            >
              <Image
                src="/assets/pharma-footer.png"
                alt={t('logo-pharmapet-alt')}
                className="w-full"
                width={800}
                height={100}
                unoptimized
              />
            </label>

            <p className="text-secondary-foreground mt-8 text-xs">
              {t('choose-unique-price')}
            </p>

            <div className="flex gap-4">
              <SwitchRadio
                id="uniquePrice"
                name="priceType"
                onChange={() => setPriceType('unique')}
                checked={priceType === 'unique'}
              >
                {t('unique-price')}
              </SwitchRadio>

              <SwitchRadio
                id="multiplesPrice"
                name="priceType"
                onChange={() => setPriceType('multiple')}
                checked={priceType === 'multiple'}
              >
                {t('cash-card-price')}
              </SwitchRadio>
            </div>

            {footerType === 'payments' && (
              <>
                <p className="text-secondary-foreground mt-8 text-xs">
                  {t('select-payment-methods')}
                </p>

                <div className="flex w-full gap-2">
                  {Object.values(paymentImages).map(image => (
                    <>
                      <input
                        type="checkbox"
                        id={image.src}
                        name={image.src}
                        checked={selectedPayments.includes(image.src)}
                        onChange={event =>
                          handleToggleSelectPayment({
                            checked: event.target.checked,
                            payment: image.src,
                          })
                        }
                        className={`peer/${image.src.split('/')[2]} hidden`}
                      />

                      <label
                        htmlFor={image.src}
                        className={`flex cursor-pointer items-center justify-center border-2 bg-white p-2 peer-checked/${
                          image.src.split('/')[2]
                        }:border-destructive`}
                      >
                        <Image
                          src={image.src}
                          alt={image.alt}
                          width={80}
                          height={30}
                          unoptimized
                        />
                      </label>
                    </>
                  ))}
                </div>
              </>
            )}

            <div className="mt-8 flex flex-col gap-4">
              <Button
                type="button"
                onClick={handleDownloadImage}
                disabled={
                  priceType === 'multiple' &&
                  (choosingCardPrice || choosingPixPrice)
                }
              >
                {t('download-image')}
              </Button>
              <Button
                type="button"
                onClick={handleCopyImage}
                disabled={
                  priceType === 'multiple' &&
                  (choosingCardPrice || choosingPixPrice)
                }
              >
                {t('copy-image')}
              </Button>
            </div>
          </div>

          <div
            id="budget-image"
            className="border-border w-[850px] overflow-y-auto border bg-white p-4 text-black lg:h-[750px]"
          >
            <div className="flex w-full">
              {headerImage === 'default' ? (
                <>
                  <div className="flex h-44 w-2/3 items-center justify-center bg-[#0177bf]">
                    <h1 className="w-fit max-w-sm text-3xl font-semibold text-white">
                      {t('budget-header-description')}
                    </h1>
                  </div>

                  <div className="flex w-1/3 flex-col items-center justify-center bg-[#004185]">
                    <h1 className="text-4xl font-semibold text-white">
                      {t('pharmapele')}
                    </h1>
                    <p className="text-sm text-white">
                      {t('compounding-pharmacy')}
                    </p>
                  </div>
                </>
              ) : (
                <Image
                  src="/assets/pharmapet-logo.jpg"
                  alt={t('logo-pharmapet-alt')}
                  className="h-44 w-full"
                  width={800}
                  height={100}
                  unoptimized
                />
              )}
            </div>

            <main className="p-4">
              <div className="flex justify-between">
                <h2 className="text-xl font-bold text-[#767676]">
                  {t('requested-budget')}
                </h2>

                <span className="text-sm">
                  {new Date().toLocaleString(locale)}
                </span>
              </div>

              <table className="mt-4 w-full border border-[#767676]">
                <thead className="bg-[#767676] text-white">
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('code').toUpperCase()}
                  </th>
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('product').toUpperCase()}
                  </th>
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('items').toUpperCase()}
                  </th>
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('qtde').toUpperCase()}
                  </th>
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('unit-price').toUpperCase()}
                  </th>
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('discount').toUpperCase()}
                  </th>
                  <th className="p-2 text-start whitespace-nowrap">
                    {t('total').toUpperCase()}
                  </th>
                </thead>

                <tbody className="text-xs">
                  {savedBudgets.map(budget => (
                    <tr
                      className="divide-x divide-[#767676] odd:bg-[#e3e3e3] [&>td]:p-2"
                      key={budget.id}
                    >
                      <td>{budget.id}</td>
                      <td className="text-start whitespace-break-spaces">
                        <p className="mb-2 font-bold">
                          {t('manipulated-formula').toUpperCase()}:
                        </p>
                        {budget.items.map(item => (
                          <p key={item.id}>
                            {item.editedDescription ??
                              `${item.description} ${item.quantity} ${item.unit}`}
                          </p>
                        ))}
                        <p>
                          {budget.containInfo &&
                            `${t('contain').toUpperCase()}: ${
                              budget.containInfo
                            }`}
                        </p>
                        <p>{budget.doseInfo}</p>
                      </td>
                      <td>{budget.items.length}</td>
                      <td>1</td>
                      <td>
                        {(budget.value + budget.discount).toLocaleString(
                          locale,
                          {
                            style: 'currency',
                            currency,
                          },
                        )}
                      </td>
                      <td>
                        {budget.discount.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </td>
                      <td>
                        {budget.value.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </td>
                    </tr>
                  ))}
                  {savedProducts.map(product => (
                    <tr
                      className="divide-x divide-[#767676] odd:bg-[#e3e3e3] [&>td]:p-2"
                      key={product.id}
                    >
                      <td className="[&:not(:nth-child(2))]:whitespace-nowrap [&:nth-child(2)]:break-words">
                        {product.id}
                      </td>
                      <td className="[&:not(:nth-child(2))]:whitespace-nowrap [&:nth-child(2)]:break-words">
                        <p className="mb-2 font-bold">
                          {t('retail').toUpperCase()}:
                        </p>
                        {product.description}
                      </td>
                      <td className="font-bold">
                        {t('dont-apply').toUpperCase()}
                      </td>
                      <td>{product.quantity}</td>
                      <td>
                        {product.price.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </td>
                      <td>
                        {(
                          ((product.discount ?? 0) / 100) *
                          (product.price * product.quantity)
                        ).toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </td>
                      <td>
                        {(product.total ?? product.price).toLocaleString(
                          locale,
                          {
                            style: 'currency',
                            currency,
                          },
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-4 grid grid-cols-[1fr_1fr] gap-4">
                <div className="text-sm text-[#767676]">
                  <h2 className="text-lg font-bold text-[#767676]">
                    {t('resume')}
                  </h2>

                  <div className="flex flex-col gap-2 rounded-lg border border-[#767676] p-2">
                    <div className="flex justify-between">
                      <p>{t('manipulated-formula-subtotal')}</p>
                      <p>
                        {budgetsValues.value.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </p>
                    </div>

                    <div className="flex justify-between">
                      <p>{t('retail-subtotal')}</p>
                      <p>
                        {productsValue.value.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col gap-2 rounded-lg border border-[#767676] p-2">
                    <p>{t('collect-stores')}</p>
                    <p>{t('shipping-tax')}</p>
                  </div>

                  <div className="mt-2 flex flex-col gap-2 rounded-lg border border-[#767676] p-2">
                    <div className="flex justify-between">
                      <p>{t('total').toUpperCase()}:</p>
                      <p>
                        {total.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <p>{t('discount').toUpperCase()}:</p>
                      <p>
                        {totalDiscount.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </p>
                    </div>
                  </div>

                  {priceType === 'unique' ? (
                    <div className="mt-2 flex justify-between rounded-lg bg-[#0066cc] p-4 text-white">
                      <p>{t('upper-total-with-discount').toUpperCase()}</p>
                      <p>
                        {totalWithDiscount.toLocaleString(locale, {
                          style: 'currency',
                          currency,
                        })}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mt-2 flex items-center justify-between rounded-lg bg-[#0066cc] p-4 text-white">
                        <p>{t('cash-total').toUpperCase()}</p>
                        {choosingPixPrice ? (
                          <div className="flex gap-1">
                            <input
                              type="number"
                              className="border-blue-main outline-blue-main max-w-[100px] rounded-lg border p-1 text-zinc-800"
                              onChange={event =>
                                setPixPrice(Number(event.target.value))
                              }
                              value={pixPrice}
                            />

                            <button
                              type="button"
                              onClick={() => setChoosingPixPrice(false)}
                              className="flex w-8 items-center justify-center rounded-lg border border-green-500 bg-green-100 p-1 text-green-500 transition-all hover:bg-green-500 hover:text-green-100"
                            >
                              <Check />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setChoosingPixPrice(true)}
                          >
                            {(pixPrice > 0
                              ? pixPrice
                              : totalWithDiscount
                            ).toLocaleString(locale, {
                              style: 'currency',
                              currency,
                            })}
                          </button>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between rounded-lg bg-[#0066cc] p-4 text-white">
                        <p>{t('card-total').toUpperCase()}</p>
                        {choosingCardPrice ? (
                          <div className="flex gap-1">
                            <input
                              type="number"
                              className="border-blue-main outline-blue-main max-w-[100px] rounded-lg border p-1 text-zinc-800"
                              onChange={event =>
                                setCardPrice(Number(event.target.value))
                              }
                              value={cardPrice}
                            />

                            <button
                              type="button"
                              onClick={() => setChoosingCardPrice(false)}
                              className="flex w-8 items-center justify-center rounded-lg border border-green-500 bg-green-100 p-1 text-green-500 transition-all hover:bg-green-500 hover:text-green-100"
                            >
                              <Check />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setChoosingCardPrice(true)}
                          >
                            {cardPrice.toLocaleString(locale, {
                              style: 'currency',
                              currency,
                            })}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="flex h-full w-full items-center justify-center">
                  {selectedStamp ? (
                    <Image
                      src={selectedStamp}
                      alt="Selo"
                      width={192}
                      height={192}
                      className="h-48 w-48 -rotate-12 object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="relative flex h-48 w-48 -rotate-12 items-center justify-center rounded-full border-[6px] border-[#014084] text-[#014084]">
                      <div>
                        <Star className="absolute top-[20%] left-[23%] scale-75 text-xl" />
                        <Star className="absolute top-[19%] left-[32%] scale-90 text-xl" />
                        <Star className="absolute top-[18%] left-1/2 -translate-x-1/2 text-xl" />
                        <Star className="absolute top-[19%] left-[54.5%] scale-90 text-xl" />
                        <Star className="absolute top-[20%] left-[64%] scale-75 text-xl" />
                      </div>

                      <div className="absolute top-[29%] flex flex-col items-center font-bold">
                        <p className="text-lg">{t('biggest').toUpperCase()}</p>

                        <p className="w-[70%] border-y-2 border-[#014084] text-center text-xs font-semibold">
                          {t('compounding-pharmacy').toUpperCase()}
                        </p>

                        <p className="text-lg">
                          {t('of-country').toUpperCase()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 text-xs text-[#767676]">
                <div className="flex items-center gap-1">
                  <p>{t('served-by')} </p>
                  {savedBudgets.length > 0 ? (
                    <b>{savedBudgets[0].employeeName}</b>
                  ) : (
                    <div className="flex gap-1">
                      {employee ? (
                        <button
                          type="button"
                          onClick={handleEditEmployeeName}
                          className="font-bold"
                        >
                          {employee}
                        </button>
                      ) : (
                        <>
                          <input
                            ref={employeeInputRef}
                            className="border-blue-main outline-blue-main rounded-lg border p-1"
                          />

                          <button
                            type="button"
                            onClick={handleSaveEmployeeName}
                            className="flex w-8 items-center justify-center rounded-lg border border-green-500 bg-green-100 p-1 text-green-500 transition-all hover:bg-green-500 hover:text-green-100"
                          >
                            <Check />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <p>{t('budget-valid')}</p>
              </div>
            </main>

            {footerType === 'payments' ? (
              <footer>
                <p className="bg-[#0177bf] p-4 text-center text-xl font-bold text-white">
                  {t('what-payment-method')}
                </p>

                <div className="flex items-center justify-around bg-[#f3f3f3] p-10 text-4xl">
                  {selectedPayments.map(payment => (
                    <Image
                      key={payment}
                      src={payment}
                      alt={t('payment-methods-image-alt')}
                      width={100}
                      height={56}
                      className="h-14 w-24 object-contain"
                      unoptimized
                    />
                  ))}
                </div>
              </footer>
            ) : (
              <Image
                src="/assets/pharma-footer.png"
                alt={t('logo-pharmapet-alt')}
                className="w-full"
                width={800}
                height={100}
                unoptimized
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
