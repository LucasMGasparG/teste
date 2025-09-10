'use client';

import {
  ReactNode,
  createContext,
  useCallback,
  useMemo,
  useState,
} from 'react';

export type IFormulaCertaProduct = {
  id: string;
  description: string;
  quantity: number;
  discount?: number;
  total?: number;
  totalWithoutDiscount?: number;
  isEdited?: boolean;
  discountPrice?: number;
  price: number;
};

type IBudgetItem = {
  id: string;
  description: string;
  editedDescription?: string;
  quantity: string;
  unit: string;
};

type IBudgetMetadata = {
  id: string;
  clientName: string;
  date: string;
};

export type IFormulaCertaBudgetContent = {
  id: string;
  volume: string;
  value: number;
  date: string;
  discount: number;
  isEdited?: boolean;
  clientName: string;
  containInfo?: string;
  isPet: boolean;
  doseInfo?: string;
  employeeName: string;
  items: IBudgetItem[];
};

export type IFormulaCertaBudgetData = {
  budgets: IFormulaCertaBudgetContent[];
  metadata: IBudgetMetadata;
};

type IState = 'not-saved' | 'saved' | 'reseted';

type IFormulaCertaContextData = {
  savedProducts: IFormulaCertaProduct[];
  savedBudgets: IFormulaCertaBudgetContent[];
  searchedBudgetsData?: IFormulaCertaBudgetData;
  searchedProducts?: IFormulaCertaProduct[];
  budgetsState?: IState;
  productsState?: IState;
  saveProducts: (products: IFormulaCertaProduct[]) => void;
  saveBudgets: (budgets: IFormulaCertaBudgetContent[]) => void;
  removeBudget: (id: string) => void;
  removeProduct: (id: string) => void;
  onSearchProducts: (products?: IFormulaCertaProduct[]) => void;
  onSearchBudgets: (budgetsData?: IFormulaCertaBudgetData) => void;
  resetBudgets: () => void;
  resetProducts: () => void;
  resetSavedData: () => void;
};

type IFormulaCertaProviderProps = {
  children: ReactNode;
};

export const FormulaCertaContext = createContext(
  {} as IFormulaCertaContextData,
);

export function FormulaCertaProvider({ children }: IFormulaCertaProviderProps) {
  const [budgetsState, setBudgetsState] = useState<IState>();
  const [productsState, setProductsState] = useState<IState>();
  const [searchedBudgetsData, setSearchedBudgetsData] =
    useState<IFormulaCertaBudgetData>();
  const [searchedProducts, setSearchedProducts] =
    useState<IFormulaCertaProduct[]>();
  const [savedBudgets, setSavedBudgets] = useState<
    IFormulaCertaBudgetContent[]
  >([]);
  const [savedProducts, setSavedProducts] = useState<IFormulaCertaProduct[]>(
    [],
  );

  const saveBudgets = useCallback((budgets: IFormulaCertaBudgetContent[]) => {
    setBudgetsState('saved');
    setSearchedBudgetsData(undefined);
    setSavedBudgets(currentBudgets =>
      [...currentBudgets, ...budgets].reduce((acc, budget) => {
        const budgetAlreadyExists = acc.find(
          element => element.id === budget.id,
        );

        if (!budgetAlreadyExists) {
          acc.push(budget);
        }

        return acc;
      }, [] as IFormulaCertaBudgetContent[]),
    );
  }, []);

  const onSearchBudgets = useCallback(
    (budgetsData?: IFormulaCertaBudgetData) => {
      setSearchedBudgetsData(budgetsData);
      if (budgetsData !== undefined) {
        setBudgetsState('not-saved');
      }
    },
    [],
  );

  const resetSavedData = useCallback(() => {
    setBudgetsState(undefined);
    setSavedBudgets([]);
    setProductsState(undefined);
    setSavedProducts([]);
  }, []);

  const resetBudgets = useCallback(() => {
    setBudgetsState('reseted');
    setSearchedBudgetsData(undefined);
  }, []);

  const resetProducts = useCallback(() => {
    setProductsState('reseted');
    setSearchedProducts(undefined);
  }, []);

  const onSearchProducts = useCallback((products?: IFormulaCertaProduct[]) => {
    setSearchedProducts(products);
    if (products !== undefined) {
      setProductsState('not-saved');
    }
  }, []);

  const removeBudget = useCallback((id: string) => {
    setSavedBudgets(currentBudgets =>
      currentBudgets.filter(budget => budget.id !== id),
    );
  }, []);

  const saveProducts = useCallback((products: IFormulaCertaProduct[]) => {
    setProductsState('saved');
    setSearchedProducts(undefined);
    setSavedProducts(currentProducts =>
      [...currentProducts, ...products].reduce((acc, product) => {
        const productAlreadyExists = acc.find(
          element => element.id === product.id,
        );

        if (!productAlreadyExists) {
          acc.push(product);
        }

        return acc;
      }, [] as IFormulaCertaProduct[]),
    );
  }, []);

  const removeProduct = useCallback((id: string) => {
    setSavedProducts(currentProducts =>
      currentProducts.filter(product => product.id !== id),
    );
  }, []);

  const values = useMemo(
    () => ({
      saveBudgets,
      saveProducts,
      savedBudgets,
      savedProducts,
      removeBudget,
      removeProduct,
      budgetsState,
      productsState,
      searchedBudgetsData,
      searchedProducts,
      onSearchBudgets,
      onSearchProducts,
      resetBudgets,
      resetProducts,
      resetSavedData,
    }),
    [
      saveBudgets,
      savedBudgets,
      saveProducts,
      savedProducts,
      removeBudget,
      removeProduct,
      budgetsState,
      productsState,
      searchedBudgetsData,
      searchedProducts,
      onSearchBudgets,
      onSearchProducts,
      resetBudgets,
      resetProducts,
      resetSavedData,
    ],
  );

  return (
    <FormulaCertaContext.Provider value={values}>
      {children}
    </FormulaCertaContext.Provider>
  );
}
