import { useEffect, useState } from 'react';
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormSwitch } from '@/components/ui/form-switch';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IMessenger, IMessengerFeature } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

type IProps = {
  messenger: IMessenger;
};

export function WapFeaturesForm({ messenger }: IProps) {
  const [features, setFeatures] = useState<IMessengerFeature[]>();

  const form = useForm();

  useEffect(() => {
    void messengersApi
      .get<IMessengerFeature[]>('/features', {
        params: {
          messenger: 'wap',
        },
      })
      .then(response => {
        setFeatures(response.data);

        const defaultValues = response.data.reduce(
          (acc, feature) => {
            acc[feature.name] = !!messenger.features.find(
              value => value.name === feature.name,
            );

            return acc;
          },
          {} as Record<string, boolean>,
        );

        form.reset(defaultValues);
      })
      .catch(() => {
        toast.error('Erro ao buscar funcionalidades disponíveis');
      });
  }, []);

  const handleSaveFeatures: SubmitHandler<FieldValues> = async values => {
    try {
      const formattedValues = Object.entries(values).map(([key, value]) => {
        return { name: key, enabled: !!value };
      });

      await messengersApi.patch(`/integrations/${messenger.id}/features`, {
        features: formattedValues,
      });

      form.reset(values);

      toast.success('Funcionalidades atualizadas com sucesso');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao atualizar funcionalidades',
      });

      toast.error(message);
    }
  };

  if (!features) {
    return <Loading heightFull />;
  }

  return (
    <Form {...form}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(handleSaveFeatures)}
      >
        <div className="flex flex-wrap gap-4">
          {features.map(feature => (
            <FormSwitch
              key={feature.id}
              form={form}
              label={feature.description ?? feature.name}
              name={feature.name}
            />
          ))}
        </div>

        <Button
          disabled={!form.formState.isDirty}
          isLoading={form.formState.isSubmitting}
          type="submit"
          className="ml-auto block"
        >
          Salvar
        </Button>
      </form>
    </Form>
  );
}
