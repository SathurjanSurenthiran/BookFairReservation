import api from '../api/axiosConfig';

export const hallService = {
    getAllHalls: async () => {
        try {
            const response = await api.get('/halls/get/allhall');
            // The backend returns isRes() / getRes() -> true or false
            // But in backend Controller: generalResponseDto.setRes(true) is missing in some methods, but it's set in update/delete.
            // Let's verify by checking response.data.statusCode === 200 or 201 or if response.data exists.
            if (response.data && (response.data.res || response.data.statusCode === 201 || response.data.statusCode === 200)) {
                const data = response.data.data || [];
                return data.map(h => ({
                    id: h.id,
                    name: h.hallName,
                    capacity: 500,
                    location: h.description || 'N/A',
                    status: 'ACTIVE'
                }));
            }
            return [];
        } catch (error) {
            console.error("Failed to get all halls:", error);
            return [];
        }
    },

    getHallById: async (id) => {
        try {
            const response = await api.get(`/halls/get/hall=${id}`);
            if (response.data && (response.data.res || response.data.statusCode === 201 || response.data.statusCode === 200)) {
                const h = response.data.data;
                return {
                    id: h.id,
                    name: h.hallName,
                    capacity: 500,
                    location: h.description || 'N/A',
                    status: 'ACTIVE'
                };
            }
            return null;
        } catch (error) {
            console.error(`Failed to get hall by id ${id}:`, error);
            return null;
        }
    },

    createHall: async (hallData) => {
        try {
            const payload = {
                hallName: hallData.name,
                description: hallData.location || ''
            };
            const response = await api.post('/halls/create', payload);
            return response.data && response.data.data ? response.data.data : null;
        } catch (error) {
            console.error("Failed to create hall:", error);
            throw error;
        }
    },

    updateHall: async (id, hallData) => {
        try {
            const payload = {
                hallName: hallData.name,
                description: hallData.location || ''
            };
            const response = await api.put(`/halls/update/hall=${id}`, payload);
            return response.data && response.data.data ? response.data.data : null;
        } catch (error) {
            console.error(`Failed to update hall ${id}:`, error);
            throw error;
        }
    },

    deleteHall: async (id) => {
        try {
            const response = await api.delete(`/halls/delete/hall=${id}`);
            return response.data && (response.data.res || response.data.statusCode === 200 || response.data.statusCode === 201);
        } catch (error) {
            console.error(`Failed to delete hall ${id}:`, error);
            return false;
        }
    }
};
