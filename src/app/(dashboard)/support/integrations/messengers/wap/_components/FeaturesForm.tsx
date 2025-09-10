import { useEffect, useState } from 'react';
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { FormSwitch } from '@/components/ui/form-switch';
import { Separator } from '@/components/ui/separator';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IMessenger, IMessengerFeature } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

type IProps = {
  messenger: IMessenger;
};

export function WapFeaturesForm({ messenger }: IProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [features, setFeatures] = useState<IMessengerFeature[]>();
  const [error, setError] = useState<string | null>(null);
  const [traceId, setTraceId] = useState<string | null>(null);

  const form = useForm();

  const handleSaveFeatures: SubmitHandler<FieldValues> = async values => {
    try {
      setIsLoading(true);

      const formattedValues = Object.entries(values).map(([key, value]) => {
        return { name: key, enabled: !!value };
      });

      await messengersApi.patch(`/integrations/${messenger.id}/features`, {
        features: formattedValues,
      });

      form.reset(values);

      toast.success('Funcionalidades atualizadas com sucesso');
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: 'Erro ao atualizar funcionalidades',
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  async function fetchFeatures() {
    try {
      setIsLoading(true);

      const response = await messengersApi.get<IMessengerFeature[]>(
        '/features',
        { params: { messenger: 'wap' } },
      );

      setError(null);
      setTraceId(null);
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
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data?.code,
        defaultErrorMessage: 'Erro ao buscar funcionalidades disponíveis',
      });

      setError(err.response?.data?.code ?? 'INTERNAL_SERVER_ERROR');
      setTraceId(err.response?.data?.traceId);

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void fetchFeatures();
  }, []);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h1 className="text-secondary-foreground text-2xl font-medium">
          Funcionalidades
        </h1>

        <Button
          type="button"
          className="max-w-fit"
          onClick={fetchFeatures}
          isLoading={isLoading}
        >
          Atualizar
        </Button>
      </div>

      <Separator />

      {error && (
        <AlertDestructive title="Erro ao buscar funcionalidades">
          <br />
          {traceId && <p>Trace ID: {traceId}</p>}
          {error && <p>Error code: {error}</p>}
        </AlertDestructive>
      )}

      {!error && features?.length === 0 && (
        <AlertInfo title="Nenhuma funcionalidade disponível">
          Nenhuma funcionalidade disponível para este canal de integração
        </AlertInfo>
      )}

      {!error && features && features.length > 0 && (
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
      )}
    </Card>
  );
}
