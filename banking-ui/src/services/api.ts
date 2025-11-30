import axios from 'axios';

// Use environment variables for production, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';
const SYSTEM2_BASE_URL = import.meta.env.VITE_SYSTEM2_BASE_URL || 'http://localhost:8082/api';

export interface TransactionRequest {
  cardNumber: string;
  pin: string;
  amount: number;
  type: 'withdraw' | 'topup';
}

export interface TransactionResponse {
  success: boolean;
  message: string;
  status: string;
  reason?: string;
  balance?: number;
  transactionId?: number;
}

export interface Transaction {
  id: number;
  cardNumber: string;
  type: string;
  amount: number;
  timestamp: string;
  status: string;
  reason: string;
}

export interface Card {
  cardNumber: string;
  balance: number;
  customerName: string;
}

export const api = {
  // Process transaction through System 1 (Gateway)
  processTransaction: async (request: TransactionRequest): Promise<TransactionResponse> => {
    const response = await axios.post<TransactionResponse>(
      `${API_BASE_URL}/transaction`,
      request
    );
    return response.data;
  },

  // Get transaction history for a specific card (System 2)
  getTransactionHistory: async (cardNumber: string): Promise<Transaction[]> => {
    const response = await axios.get<Transaction[]>(
      `${SYSTEM2_BASE_URL}/transactions/${cardNumber}`
    );
    return response.data;
  },

  // Get all transactions (Admin only - System 2)
  getAllTransactions: async (): Promise<Transaction[]> => {
    const response = await axios.get<Transaction[]>(
      `${SYSTEM2_BASE_URL}/transactions`
    );
    return response.data;
  },

  // Get card details (System 2)
  getCardDetails: async (cardNumber: string): Promise<Card> => {
    const response = await axios.get<Card>(
      `${SYSTEM2_BASE_URL}/card/${cardNumber}`
    );
    return response.data;
  },
};

