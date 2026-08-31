
const StatusBadge = ({ status, type = 'default' }) => {
    const getStatusStyles = (status) => {
        const normalizedStatus = status?.toUpperCase() || '';

        // StallStatus
        if (normalizedStatus === 'AVAILABLE') {
            return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800';
        }
        if (normalizedStatus === 'RESERVED') {
            return 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-800';
        }
        if (normalizedStatus === 'BOOKED') {
            return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-800';
        }
        if (normalizedStatus === 'MAINTENANCE') {
            return 'bg-gray-200 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600';
        }

        // ReservationStatus
        if (normalizedStatus === 'PENDING_PAYMENT') {
            return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800';
        }
        if (normalizedStatus === 'CONFIRMED') {
            return 'bg-green-100 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-800';
        }
        if (normalizedStatus === 'CANCELLED') {
            return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-800';
        }
        if (normalizedStatus === 'EXPIRED') {
            return 'bg-gray-150 text-gray-600 border-gray-300 dark:bg-gray-800/40 dark:text-gray-400 dark:border-gray-700';
        }

        // General fallback check
        const lower = normalizedStatus.toLowerCase();
        if (['success', 'paid', 'completed', 'active', 'enabled'].includes(lower)) {
            return 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800';
        }
        if (['pending', 'processing', 'waiting'].includes(lower)) {
            return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
        }
        if (['failed', 'rejected', 'inactive', 'disabled'].includes(lower)) {
            return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
        }

        return 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-650';
    };

    const formatStatusText = (status) => {
        if (!status) return '';
        return status.replace(/_/g, ' ');
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusStyles(status)} capitalize`}>
            {formatStatusText(status)}
        </span>
    );
};

export default StatusBadge;
