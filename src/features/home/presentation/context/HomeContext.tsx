import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { HomeRepositoryImpl } from '../../data/repositories/HomeRepositoryImpl';
import { GetBalanceUseCase } from '../../domain/usecases/GetBalanceUseCase';
import { GetTransactionsUseCase } from '../../domain/usecases/GetTransactionsUseCase';
import type { Balance } from '../../domain/entities/Balance';
import type { Transaction } from '../../domain/entities/Transaction';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { ErrorInterceptor, AppError } from '@/core/errors';
import { Logger } from '@/core/logger';

interface HomeState {
  balance: Balance | null;
  transactions: Transaction[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: AppError | null;
  hasMore: boolean;
}

interface HomeActions {
  fetchBalance: () => Promise<void>;
  fetchTransactions: (reset?: boolean) => Promise<void>;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
}

type HomeContextValue = HomeState & HomeActions;

const HomeContext = createContext<HomeContextValue | null>(null);

// Initialize repository and use cases
const homeRepository = new HomeRepositoryImpl();
const getBalanceUseCase = new GetBalanceUseCase(homeRepository);
const getTransactionsUseCase = new GetTransactionsUseCase(homeRepository);

export const HomeProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const { user } = useAuth();
  const [state, setState] = useState<HomeState>({
    balance: null,
    transactions: [],
    isLoading: true,
    isRefreshing: false,
    error: null,
    hasMore: true,
  });
  const [page, setPage] = useState(0);

  const fetchBalance = useCallback(async () => {
    if (!user?.id) return;

    try {
      const balance = await getBalanceUseCase.execute(user.id);
      setState((prev) => ({ ...prev, balance, error: null }));
    } catch (error) {
      Logger.error('HOME', 'Failed to fetch balance', error);
      setState((prev) => ({
        ...prev,
        error: ErrorInterceptor.intercept(error),
      }));
    }
  }, [user?.id]);

  const fetchTransactions = useCallback(
    async (reset: boolean = false) => {
      if (!user?.id) return;

      const currentPage = reset ? 0 : page;

      try {
        setState((prev) => ({
          ...prev,
          isLoading: reset || prev.transactions.length === 0,
        }));

        const newTransactions = await getTransactionsUseCase.execute(
          user.id,
          currentPage
        );

        setState((prev) => ({
          ...prev,
          transactions: reset
            ? newTransactions
            : [...prev.transactions, ...newTransactions],
          hasMore: newTransactions.length === 20,
          isLoading: false,
          error: null,
        }));

        if (reset) {
          setPage(0);
        }
      } catch (error) {
        Logger.error('HOME', 'Failed to fetch transactions', error);
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: ErrorInterceptor.intercept(error),
        }));
      }
    },
    [user?.id, page]
  );

  const refresh = useCallback(async () => {
    if (!user?.id) return;

    setState((prev) => ({ ...prev, isRefreshing: true }));

    try {
      const [balance, transactions] = await Promise.all([
        getBalanceUseCase.execute(user.id),
        getTransactionsUseCase.execute(user.id, 0),
      ]);

      setState((prev) => ({
        ...prev,
        balance,
        transactions,
        hasMore: transactions.length === 20,
        isRefreshing: false,
        error: null,
      }));
      setPage(0);

      Logger.info('HOME', 'Refreshed home data');
    } catch (error) {
      Logger.error('HOME', 'Failed to refresh', error);
      setState((prev) => ({
        ...prev,
        isRefreshing: false,
        error: ErrorInterceptor.intercept(error),
      }));
    }
  }, [user?.id]);

  const loadMore = useCallback(async () => {
    if (!state.hasMore || state.isLoading) return;

    const nextPage = page + 1;
    setPage(nextPage);

    if (!user?.id) return;

    try {
      const newTransactions = await getTransactionsUseCase.execute(
        user.id,
        nextPage
      );

      setState((prev) => ({
        ...prev,
        transactions: [...prev.transactions, ...newTransactions],
        hasMore: newTransactions.length === 20,
      }));
    } catch (error) {
      Logger.error('HOME', 'Failed to load more transactions', error);
      setPage(page); // Revert page on error
    }
  }, [user?.id, page, state.hasMore, state.isLoading]);

  // Initial data fetch
  useEffect(() => {
    if (user?.id) {
      fetchBalance();
      fetchTransactions(true);
    }
  }, [user?.id]);

  const value = useMemo<HomeContextValue>(
    () => ({
      ...state,
      fetchBalance,
      fetchTransactions,
      refresh,
      loadMore,
    }),
    [state, fetchBalance, fetchTransactions, refresh, loadMore]
  );

  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
};

export const useHomeContext = (): HomeContextValue => {
  const context = useContext(HomeContext);
  if (!context) {
    throw new Error('useHomeContext must be used within a HomeProvider');
  }
  return context;
};

