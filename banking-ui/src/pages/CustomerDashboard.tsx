import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import { api } from '../services/api';
import type { Transaction, TransactionRequest } from '../services/api';

const CARD_NUMBER = '4123456789012345';

const CustomerDashboard: React.FC = () => {
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [topupAmount, setTopupAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const cardDetails = await api.getCardDetails(CARD_NUMBER);
      setBalance(cardDetails.balance);
      const history = await api.getTransactionHistory(CARD_NUMBER);
      setTransactions(history);
    } catch (error) {
      console.error('Error loading data:', error);
      setMessage({ type: 'error', text: 'Failed to load data' });
    } finally {
      setLoading(false);
    }
  };

  const handleTransaction = async (type: 'topup' | 'withdraw') => {
    const amount = parseFloat(type === 'topup' ? topupAmount : withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      setMessage({ type: 'error', text: 'Please enter a valid amount' });
      return;
    }

    if (!pin || pin.length < 4) {
      setMessage({ type: 'error', text: 'Please enter your 4-digit PIN' });
      return;
    }

    try {
      setLoading(true);
      setMessage(null);
      const request: TransactionRequest = {
        cardNumber: CARD_NUMBER,
        pin: pin,
        amount: amount,
        type: type,
      };
      const response = await api.processTransaction(request);
      if (response.success) {
        setMessage({ 
          type: 'success', 
          text: `${type === 'topup' ? 'Top-up' : 'Withdrawal'} successful! New balance: $${response.balance?.toFixed(2)}` 
        });
        setTopupAmount('');
        setWithdrawAmount('');
        setPin('');
        await loadData();
      } else {
        setMessage({ type: 'error', text: response.reason || `${type === 'topup' ? 'Top-up' : 'Withdrawal'} failed` });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.reason || `${type === 'topup' ? 'Top-up' : 'Withdrawal'} failed` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ marginTop: 4, marginBottom: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Customer Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Card: {CARD_NUMBER}
        </Typography>
      </Box>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Current Balance
            </Typography>
            <Typography variant="h4" component="div">
              {balance !== null ? `$${balance.toFixed(2)}` : <CircularProgress size={24} />}
            </Typography>
          </CardContent>
        </Card>

        <Paper sx={{ p: 3, flex: 1 }}>
          <Typography variant="h6" gutterBottom>
            Top-Up Account
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Amount"
              type="number"
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value)}
              disabled={loading}
              fullWidth
            />
            <TextField
              label="PIN"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={loading}
              inputProps={{ maxLength: 4 }}
              helperText="Enter your 4-digit PIN"
              fullWidth
            />
            <Button
              variant="contained"
              onClick={() => handleTransaction('topup')}
              disabled={loading}
              fullWidth
            >
              Top-Up
            </Button>
          </Box>
        </Paper>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
        <Paper sx={{ p: 3, flex: 1 }}>
          <Typography variant="h6" gutterBottom>
            Withdraw Money
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Amount"
              type="number"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              disabled={loading}
              fullWidth
            />
            <TextField
              label="PIN"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={loading}
              inputProps={{ maxLength: 4 }}
              helperText="Enter your 4-digit PIN"
              fullWidth
            />
            <Button
              variant="contained"
              color="secondary"
              onClick={() => handleTransaction('withdraw')}
              disabled={loading}
              fullWidth
            >
              Withdraw
            </Button>
          </Box>
        </Paper>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Transaction History
        </Typography>
        {loading && transactions.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date & Time</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Reason</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>
                        {new Date(tx.timestamp).toLocaleString()}
                      </TableCell>
                      <TableCell>{tx.type.toUpperCase()}</TableCell>
                      <TableCell align="right">${tx.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Typography
                          color={tx.status === 'SUCCESS' ? 'success.main' : 'error.main'}
                        >
                          {tx.status}
                        </Typography>
                      </TableCell>
                      <TableCell>{tx.reason}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Container>
  );
};

export default CustomerDashboard;

