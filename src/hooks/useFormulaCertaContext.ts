import { useContext } from 'react';

import { FormulaCertaContext } from '@/contexts/formulaCerta';

export function useFormulaCertaContext() {
  const context = useContext(FormulaCertaContext);

  return context;
}
