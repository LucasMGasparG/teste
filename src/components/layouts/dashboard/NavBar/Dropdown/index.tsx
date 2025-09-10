'use client';

import {
  LayoutDashboard,
  LayoutGrid,
  MessageCircle,
  MessageCircleMore,
  Star,
  Stars,
  User,
  UserCog,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

import { CanSee } from '@/components/CanSee';
import { CustomLink } from '@/components/CustomLink';
import { PaymentLinkModal } from '@/components/payments/PaymentLinkModal';
import { useAuth } from '@/hooks/useAuth';

import { DropdownAnimatedIndicator } from './AnimatedIndicator';
import { DropdownGroup } from './Group';
import { DropdownMenu } from './Menu';

export function Dropdown() {
  const { user } = useAuth();
  const t = useTranslations('DropdownComponent');
  const [openPaymentModal, setOpenPaymentModal] = useState(false);

  return (
    <div className="relative flex h-full">
      {/* Chat */}
      <Link
        href="/chat"
        className="peer/chat group/chat peer flex cursor-pointer items-center"
      >
        <DropdownMenu
          icon={MessageCircle}
          hoverIcon={MessageCircleMore}
          cssGroupKey="chat"
          title={t('chats-menu')}
        />
      </Link>

      {/* Integrações */}
      <DropdownMenu
        icon={LayoutDashboard}
        hoverIcon={LayoutGrid}
        cssGroupKey="integrations"
        title={t('integrations-menu')}
      >
        {/* Mensageria */}
        <DropdownGroup title={t('integrations-messengers-section')}>
          <CustomLink href="/integrations/messengers">
            {t('support-integrations-messengers-item')}
          </CustomLink>
        </DropdownGroup>

        {/* Finance (renomeado de Pagamentos) */}
        <DropdownGroup title={t('integrations-finance-section')}>
          {/* 1) Gerenciar integrations */}
          <CustomLink href="/integrations/finance">
            {t('integrations-finance-manage-item')}
          </CustomLink>

          {/* 2) Generate link (abre modal existente) */}
          <button
            type="button"
            onClick={() => setOpenPaymentModal(true)}
            className="w-full cursor-pointer px-2 py-1.5 text-left text-sm hover:underline"
          >
            {t('integrations-finance-generate-link-item')}
          </button>
        </DropdownGroup>

        {/* Outras integrações */}
        <DropdownGroup title={t('integrations-others-section')}>
          <CustomLink href="/integrations/dashboards">
            {t('integrations-dashboards-item')}
          </CustomLink>

          {!!user?.company.formulaCertaIntegration && (
            <CustomLink href="/integrations/formula-certa">
              {t('integrations-pharmapele-item')}
            </CustomLink>
          )}
        </DropdownGroup>
      </DropdownMenu>

      {/* Gerenciar */}
      <DropdownMenu
        icon={User}
        hoverIcon={UserCog}
        cssGroupKey="company"
        title={t('management-menu')}
      >
        <DropdownGroup title={t('management-clients-section')}>
          <CustomLink href="/manage/clients">
            {t('management-clients-item')}
          </CustomLink>
          <CustomLink href="/manage/clients/create">
            {t('management-create-clients-item')}
          </CustomLink>
          <CustomLink href="/manage/clients/create-multiples">
            {t('management-create-multiples-clients-item')}
          </CustomLink>
          <CustomLink href="/manage/clients/assign-tags">
            {t('management-assign-tags-clients-item')}
          </CustomLink>
          <CustomLink href="/manage/clients/process-history">
            {t('management-clients-process-history-item')}
          </CustomLink>
        </DropdownGroup>

        <DropdownGroup title={t('management-operators-section')}>
          <CustomLink href="/manage/operators">
            {t('management-operators-section')}
          </CustomLink>
          <CustomLink href="/manage/operators/create">
            {t('management-create-operators-item')}
          </CustomLink>
        </DropdownGroup>

        <DropdownGroup title={t('management-permissions-sections')}>
          <CustomLink href="/manage/permissions">
            {t('management-permissions-item')}
          </CustomLink>
        </DropdownGroup>
      </DropdownMenu>

      {/* Avaliar */}
      <Link
        href="/rating"
        className="peer/rating group/rating peer flex cursor-pointer items-center"
      >
        <DropdownMenu
          icon={Star}
          hoverIcon={Stars}
          cssGroupKey="rating"
          title={t('rating-menu')}
        />
      </Link>

      {/* Suporte */}
      <CanSee action={[]} onlyAdminCompany operator="some">
        <DropdownMenu
          icon={Shield}
          hoverIcon={ShieldCheck}
          cssGroupKey="support"
          title={t('support-menu')}
        >
          {/* ... */}
        </DropdownMenu>
      </CanSee>

      <DropdownAnimatedIndicator />

      <PaymentLinkModal
        open={openPaymentModal}
        onOpenChange={setOpenPaymentModal}
      />
    </div>
  );
}
