import api from '../api/axiosConfig';

export const reservationService = {
    getAllReservations: async () => {
        try {
            const response = await api.get('/reservations/allreservation');
            if (response.data && response.data.res) {
                const data = response.data.data || [];
                return data.map(r => ({
                    id: r.reservationId,
                    userName: r.userName || 'Unknown User',
                    stallName: r.stallName || 'N/A',
                    date: r.date ? r.date.split('T')[0] : 'N/A',
                    type: r.type || 'N/A',
                    status: r.status || 'PENDING'
                  }));
            }
            return [];
        } catch (error) {
            console.error("Failed to fetch all reservations:", error);
            return [];
        }
    },

    getReservationById: async (id) => {
        try {
            const reservations = await reservationService.getAllReservations();
            return reservations.find(r => r.id === parseInt(id)) || null;
        } catch (error) {
            console.error(`Failed to get reservation by id ${id}:`, error);
            return null;
        }
    },

    createReservation: async (data) => {
        try {
            const response = await api.post('/reservations/create', data);
            return response.data && response.data.res ? response.data.data : null;
        } catch (error) {
            console.error("Failed to create reservation:", error);
            throw error;
        }
    },

    cancelReservation: async (id) => {
        try {
            const userEmail = localStorage.getItem('userEmail') || '';
            const userRole = localStorage.getItem('userRole') || 'USER';
            
            const payload = {
                reservationId: parseInt(id),
                userEmail: userEmail,
                roles: userRole
            };

            const response = await api.post(`/reservations/delete/reservationid=${id}`, payload);
            return response.data && response.data.res;
        } catch (error) {
            console.error(`Failed to cancel reservation ${id}:`, error);
            return false;
        }
    },

    deleteReservation: async (id) => {
        return await reservationService.cancelReservation(id);
    }
};
