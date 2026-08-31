import api from '../api/axiosConfig';

export const stallService = {
    getAllStalls: async () => {
        try {
            const response = await api.get('/stalls/allstalls');
            if (response.data && response.data.res) {
                const data = response.data.data || [];
                return data.map(s => ({
                    id: s.id,
                    name: s.stallName,
                    hallId: s.hall ? s.hall.id : null,
                    hallName: s.hall ? s.hall.hallName : 'N/A',
                    size: s.size,
                    price: s.price,
                    status: s.status,
                    description: s.description || ''
                }));
            }
            return [];
        } catch (error) {
            console.error("Failed to get all stalls:", error);
            return [];
        }
    },

    getStallsByHall: async (hallId) => {
        try {
            const stalls = await stallService.getAllStalls();
            return stalls.filter(s => s.hallId === parseInt(hallId));
        } catch (error) {
            console.error(`Failed to get stalls by hall ${hallId}:`, error);
            return [];
        }
    },

    createStall: async (stallData) => {
        try {
            const payload = {
                stallName: stallData.name,
                size: stallData.size,
                price: parseFloat(stallData.price),
                status: stallData.status || 'AVAILABLE',
                description: stallData.description || '',
                hall: {
                    id: parseInt(stallData.hallId)
                }
            };
            const response = await api.post('/stalls/create', payload);
            return response.data && response.data.res ? response.data.data : null;
        } catch (error) {
            console.error("Failed to create stall:", error);
            throw error;
        }
    },

    updateStall: async (id, stallData) => {
        try {
            const payload = {
                stallName: stallData.name,
                size: stallData.size,
                price: parseFloat(stallData.price),
                status: stallData.status,
                description: stallData.description || '',
                hall: {
                    id: parseInt(stallData.hallId)
                }
            };
            const response = await api.put(`/stalls/update/stallid=${id}`, payload);
            return response.data && response.data.res ? response.data.data : null;
        } catch (error) {
            console.error(`Failed to update stall ${id}:`, error);
            throw error;
        }
    },

    deleteStall: async (id) => {
        try {
            const response = await api.delete(`/stalls/delete/stallid=${id}`);
            return response.data && response.data.res;
        } catch (error) {
            console.error(`Failed to delete stall ${id}:`, error);
            return false;
        }
    },

    getAvailableStalls: async () => {
        try {
            const stalls = await stallService.getAllStalls();
            return stalls.filter(s => s.status === 'AVAILABLE');
        } catch (error) {
            console.error("Failed to get available stalls:", error);
            return [];
        }
    }
};
