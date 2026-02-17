import { PaymentMethod, EupagoDetails } from '../types';

export const eupagoService = {
  /**
   * Simulates calling Eupago API to initiate a payment
   */
  initiatePayment: async (method: PaymentMethod, amount: number, phoneNumber?: string): Promise<EupagoDetails> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const requestId = `EUP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    let details: EupagoDetails = {
      method,
      amount,
      requestId,
      status: 'pending',
    };

    if (method === 'multibanco') {
      details.entity = '12345';
      details.reference = Array.from({length: 3}, () => Math.floor(100 + Math.random() * 899)).join(' ');
    } else if (method === 'mbway') {
      details.phoneNumber = phoneNumber;
    }

    return details;
  },

  /**
   * Simulates the MB Way push notification flow
   */
  simulateMBWayConfirmation: async (requestId: string): Promise<boolean> => {
    // Simulate user confirming on their phone
    await new Promise(resolve => setTimeout(resolve, 3000));
    return true; // Payment confirmed
  }
};