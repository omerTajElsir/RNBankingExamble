import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { PaymentRepositoryImpl } from '../../data/repositories/PaymentRepositoryImpl';
import { CreatePaymentUseCase } from '../../domain/usecases/CreatePaymentUseCase';
import { UploadAttachmentUseCase } from '../../domain/usecases/UploadAttachmentUseCase';
import type { PaymentState, PaymentStep, PaymentResult } from '../../domain/entities/PaymentRequest';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';

interface PaymentActions {
  setAmount: (amount: number) => void;
  setRecipient: (recipientId: string, recipientName: string) => void;
  setDescription: (description: string) => void;
  addAttachment: (uri: string, name: string) => void;
  removeAttachment: () => void;
  goToStep: (step: PaymentStep) => void;
  confirm: (senderId: string) => Promise<PaymentResult>;
  reset: () => void;
}

type PaymentContextValue = PaymentState & PaymentActions;

const PaymentContext = createContext<PaymentContextValue | null>(null);

const paymentRepository = new PaymentRepositoryImpl();
const createPaymentUseCase = new CreatePaymentUseCase(paymentRepository);
const uploadAttachmentUseCase = new UploadAttachmentUseCase(paymentRepository);

const initialState: PaymentState = {
  step: 'amount',
  amount: null,
  recipientId: null,
  recipientName: null,
  description: '',
  attachmentUri: null,
  attachmentName: null,
  isProcessing: false,
  error: null,
  result: null,
};

interface PaymentProviderProps extends PropsWithChildren {
  initialRecipientId?: string;
  initialRecipientName?: string;
}

export const PaymentProvider: React.FC<PaymentProviderProps> = ({
  initialRecipientId,
  initialRecipientName,
  children,
}) => {
  const [state, setState] = useState<PaymentState>(() => ({
    ...initialState,
    recipientId: initialRecipientId ?? null,
    recipientName: initialRecipientName ?? null,
    step: initialRecipientId ? 'amount' : 'amount',
  }));

  const setAmount = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, amount, error: null }));
  }, []);

  const setRecipient = useCallback((recipientId: string, recipientName: string) => {
    setState((prev) => ({ ...prev, recipientId, recipientName, error: null }));
  }, []);

  const setDescription = useCallback((description: string) => {
    setState((prev) => ({ ...prev, description }));
  }, []);

  const addAttachment = useCallback((uri: string, name: string) => {
    setState((prev) => ({ ...prev, attachmentUri: uri, attachmentName: name }));
  }, []);

  const removeAttachment = useCallback(() => {
    setState((prev) => ({ ...prev, attachmentUri: null, attachmentName: null }));
  }, []);

  const goToStep = useCallback((step: PaymentStep) => {
    setState((prev) => ({ ...prev, step, error: null }));
  }, []);

  const confirm = useCallback(
    async (senderId: string): Promise<PaymentResult> => {
      if (!state.amount || !state.recipientId) {
        throw new Error('Missing payment details');
      }

      setState((prev) => ({ ...prev, isProcessing: true, step: 'processing', error: null }));

      try {
        // Upload attachment if present
        let attachmentPath: string | undefined;
        if (state.attachmentUri && state.attachmentName) {
          Logger.info('PAYMENT', 'Uploading attachment');
          attachmentPath = await uploadAttachmentUseCase.execute(
            senderId,
            state.attachmentUri,
            state.attachmentName
          );
        }

        // Create payment
        const result = await createPaymentUseCase.execute(senderId, {
          recipientId: state.recipientId,
          amount: state.amount,
          description: state.description || undefined,
          attachmentUri: attachmentPath,
        });

        setState((prev) => ({
          ...prev,
          isProcessing: false,
          step: 'success',
          result,
        }));

        return result;
      } catch (error) {
        const appError = ErrorInterceptor.intercept(error);
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          step: 'error',
          error: appError.userMessage,
        }));
        throw appError;
      }
    },
    [state.amount, state.recipientId, state.description, state.attachmentUri, state.attachmentName]
  );

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const value = useMemo<PaymentContextValue>(
    () => ({
      ...state,
      setAmount,
      setRecipient,
      setDescription,
      addAttachment,
      removeAttachment,
      goToStep,
      confirm,
      reset,
    }),
    [
      state,
      setAmount,
      setRecipient,
      setDescription,
      addAttachment,
      removeAttachment,
      goToStep,
      confirm,
      reset,
    ]
  );

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>;
};

export const usePaymentContext = (): PaymentContextValue => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePaymentContext must be used within a PaymentProvider');
  }
  return context;
};

