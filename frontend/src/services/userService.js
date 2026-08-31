import api from '../api/axiosConfig';

export const userService = {
    getAllUsers: async () => {
        try {
            const response = await api.get('/admin/users/allusers');
            if (response.data && response.data.res) {
                const backendUsers = response.data.data || [];
                return backendUsers.map(u => ({
                    id: u.id,
                    name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'No Name',
                    email: u.email,
                    role: u.roles,
                    status: u.active ? 'ACTIVE' : 'DISABLED',
                    joinedDate: u.createdAt ? u.createdAt.split('T')[0] : 'N/A'
                }));
            }
            return [];
        } catch (error) {
            console.error("Failed to get all users:", error);
            return [];
        }
    },

    getUserById: async (id) => {
        try {
            const response = await api.get(`/admin/users/user=${id}`);
            if (response.data && response.data.res) {
                const u = response.data.data;
                return {
                    id: u.id,
                    name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'No Name',
                    email: u.email,
                    role: u.roles,
                    status: u.active ? 'ACTIVE' : 'DISABLED',
                    joinedDate: u.createdAt ? u.createdAt.split('T')[0] : 'N/A'
                };
            }
            return null;
        } catch (error) {
            console.error(`Failed to get user by id ${id}:`, error);
            return null;
        }
    },

    updateUserStatus: async (id, status) => {
        try {
            const endpoint = status === 'ACTIVE' 
                ? `/admin/users/enable/user=${id}` 
                : `/admin/users/disable/user=${id}`;
            const response = await api.put(endpoint);
            return response.data && response.data.res;
        } catch (error) {
            console.error(`Failed to update user ${id} status to ${status}:`, error);
            return false;
        }
    }
};
