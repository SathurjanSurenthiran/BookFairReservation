import api from '../api/axiosConfig';

export const paymentService = {
    getAllPayments: async () => {
        try {
            const response = await api.get('/admin/payments/allpayments');
            if (response.data && response.data.res) {
                const data = response.data.data || [];
                return data.map(p => ({
                    id: p.paymentId,
                    user: p.user || 'Unknown User',
                    amount: p.amount,
                    date: p.date ? p.date.split('T')[0] : 'N/A',
                    transactionId: p.transactionId,
                    status: p.status,
                    reservationId: p.reservationId
                }));
            }
            return [];
        } catch (error) {
            console.error("Failed to fetch all payments:", error);
            return [];
        }
    },

    getPaymentById: async (id) => {
        try {
            const response = await api.get(`/admin/payments/payemntid=${id}`);
            if (response.data && response.data.res) {
                const p = response.data.data;
                return {
                    id: p.paymentId,
                    user: p.user || 'Unknown User',
                    amount: p.amount,
                    date: p.date ? p.date.split('T')[0] : 'N/A',
                    transactionId: p.transactionId,
                    status: p.status,
                    reservationId: p.reservationId
                };
            }
            return null;
        } catch (error) {
            console.error(`Failed to get payment by id ${id}:`, error);
            return null;
        }
    },

    updatePaymentStatus: async (paymentId, status) => {
        try {
            const payment = await paymentService.getPaymentById(paymentId);
            if (payment && payment.transactionId) {
                const endpoint = status === 'SUCCESS'
                    ? `/payments/success/paymentid=${payment.transactionId}`
                    : `/payments/fail/paymentid=${payment.transactionId}`;
                const response = await api.post(endpoint);
                return response.data && response.data.res;
            }
            return false;
        } catch (error) {
            console.error(`Failed to update payment status for ${paymentId}:`, error);
            return false;
        }
    },

    refundPayment: async (paymentId) => {
        try {
            const payment = await paymentService.getPaymentById(paymentId);
            if (payment && payment.reservationId) {
                const response = await api.post(`/payments/refund/reservationid=${payment.reservationId}`);
                return response.data && response.data.res;
            }
            return false;
        } catch (error) {
            console.error(`Failed to refund payment ${paymentId}:`, error);
            return false;
        }
    }
};
