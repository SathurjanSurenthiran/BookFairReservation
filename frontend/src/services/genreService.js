import api from '../api/axiosConfig';

export const genreService = {
    getAllGenres: async () => {
        try {
            const response = await api.get('/genres/allgenres');
            if (response.data && response.data.res) {
                const data = response.data.data || [];
                return data.map(g => ({
                    id: g.id,
                    name: g.name,
                    description: 'N/A'
                }));
            }
            return [];
        } catch (error) {
            console.error("Failed to get all genres:", error);
            return [];
        }
    },

    getGenreById: async (id) => {
        try {
            const response = await api.get(`/genres/get/genre=${id}`);
            if (response.data && response.data.res) {
                const g = response.data.data;
                return {
                    id: g.id,
                    name: g.name,
                    description: 'N/A'
                };
            }
            return null;
        } catch (error) {
            console.error(`Failed to get genre by id ${id}:`, error);
            return null;
        }
    },

    createGenre: async (genreData) => {
        try {
            const payload = {
                name: genreData.name
            };
            const response = await api.post('/genres/add/genre', payload);
            return response.data && response.data.res ? response.data.data : null;
        } catch (error) {
            console.error("Failed to create genre:", error);
            throw error;
        }
    },

    updateGenre: async (id, genreData) => {
        try {
            const payload = {
                name: genreData.name
            };
            const response = await api.put(`/genres/update=${id}`, payload);
            return response.data && response.data.res ? response.data.data : null;
        } catch (error) {
            console.error(`Failed to update genre ${id}:`, error);
            throw error;
        }
    },

    deleteGenre: async (id) => {
        try {
            const response = await api.delete(`/genres/delete/genre=${id}`);
            return response.data && response.data.res;
        } catch (error) {
            console.error(`Failed to delete genre ${id}:`, error);
            return false;
        }
    }
};
