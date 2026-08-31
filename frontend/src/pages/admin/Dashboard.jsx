import { useState, useEffect } from 'react';
import { Users, CreditCard, CalendarCheck, Store, ChevronRight } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { userService } from '../../services/userService';
import { paymentService } from '../../services/paymentService';
import { reservationService } from '../../services/reservationService';
import { stallService } from '../../services/stallService';
import StatusBadge from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, loading }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
        <div className={`p-3 rounded-xl ${color}`}>
            <Icon size={24} className="text-white" />
        </div>
        <div className="flex-1">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{title}</p>
            {loading ? (
                <div className="h-7 w-20 bg-gray-200 dark:bg-gray-700 animate-pulse rounded mt-1"></div>
            ) : (
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
            )}
        </div>
    </div>
);

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalRevenue: 0,
        activeReservations: 0,
        availableStalls: 0
    });
    const [recentReservations, setRecentReservations] = useState([]);
    const [stallStatusCount, setStallStatusCount] = useState({ available: 0, booked: 0, reserved: 0, maintenance: 0 });

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [users, payments, reservations, stalls] = await Promise.all([
                userService.getAllUsers(),
                paymentService.getAllPayments(),
                reservationService.getAllReservations(),
                stallService.getAllStalls()
            ]);

            // Calculate stats
            const totalUsers = users.length;
            const totalRevenue = payments
                .filter(p => p.status === 'COMPLETED')
                .reduce((sum, p) => sum + (p.amount || 0), 0);
            const activeReservations = reservations.filter(r => r.status === 'CONFIRMED' || r.status === 'PENDING_PAYMENT').length;
            const availableStalls = stalls.filter(s => s.status === 'AVAILABLE').length;

            setStats({
                totalUsers,
                totalRevenue,
                activeReservations,
                availableStalls
            });

            // Get 5 most recent reservations
            const sortedReservations = [...reservations]
                .sort((a, b) => (b.id || 0) - (a.id || 0))
                .slice(0, 5);
            setRecentReservations(sortedReservations);

            // Count stall status
            const statusCount = stalls.reduce((acc, s) => {
                const status = s.status?.toLowerCase();
                if (status in acc) {
                    acc[status]++;
                }
                return acc;
            }, { available: 0, booked: 0, reserved: 0, maintenance: 0 });

            setStallStatusCount(statusCount);
        } catch (err) {
            console.error("Failed to load dashboard statistics", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const cards = [
        { title: 'Total Users', value: stats.totalUsers.toLocaleString(), icon: Users, color: 'bg-blue-500' },
        { title: 'Total Revenue', value: `$${stats.totalRevenue.toLocaleString()}`, icon: CreditCard, color: 'bg-emerald-500' },
        { title: 'Active Bookings', value: stats.activeReservations.toLocaleString(), icon: CalendarCheck, color: 'bg-violet-500' },
        { title: 'Available Stalls', value: stats.availableStalls.toLocaleString(), icon: Store, color: 'bg-amber-500' },
    ];

    const totalStalls = stallStatusCount.available + stallStatusCount.booked + stallStatusCount.reserved + stallStatusCount.maintenance;

    return (
        <div className="space-y-8">
            <PageHeader
                title="Dashboard"
                description="Overview of your bookfair exhibition reservation system"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card, index) => (
                    <StatCard key={index} {...card} loading={loading} />
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stalls Allocation Summary */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Stall Allocation Summary</h3>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-6">Real-time status breakdown of all exhibition stalls</p>
                        
                        {loading ? (
                            <div className="space-y-4 animate-pulse">
                                {[1, 2, 3, 4].map(n => (
                                    <div key={n} className="h-10 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
                                ))}
                            </div>
                        ) : totalStalls === 0 ? (
                            <div className="text-center py-8 text-gray-500">No stalls found.</div>
                        ) : (
                            <div className="space-y-5">
                                {[
                                    { label: 'Available', count: stallStatusCount.available, color: 'bg-amber-500', text: 'text-amber-500' },
                                    { label: 'Booked', count: stallStatusCount.booked, color: 'bg-green-500', text: 'text-green-500' },
                                    { label: 'Reserved', count: stallStatusCount.reserved, color: 'bg-blue-500', text: 'text-blue-500' },
                                    { label: 'Maintenance', count: stallStatusCount.maintenance, color: 'bg-red-500', text: 'text-red-500' },
                                ].map((item) => {
                                    const percent = totalStalls > 0 ? Math.round((item.count / totalStalls) * 100) : 0;
                                    return (
                                        <div key={item.label} className="space-y-1.5">
                                            <div className="flex justify-between text-sm font-semibold">
                                                <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                                                <span className={item.text}>{item.count} ({percent}%)</span>
                                            </div>
                                            <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                <div className={`h-full ${item.color}`} style={{ width: `${percent}%` }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                    <div className="border-t border-gray-100 dark:border-gray-700 pt-4 mt-6">
                        <Link to="/admin/stalls" className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 flex items-center justify-center gap-1">
                            Manage All Stalls <ChevronRight size={14} />
                        </Link>
                    </div>
                </div>

                {/* Recent Bookings List */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Recent Stall Bookings</h3>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-6">Latest reservations requested by vendors and publishers</p>

                        {loading ? (
                            <div className="space-y-4 animate-pulse">
                                {[1, 2, 3].map(n => (
                                    <div key={n} className="h-12 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
                                ))}
                            </div>
                        ) : recentReservations.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                                No recent bookings available.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-700">
                                    <thead>
                                        <tr className="text-left text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                                            <th className="pb-3">User</th>
                                            <th className="pb-3">Stalls</th>
                                            <th className="pb-3">Date</th>
                                            <th className="pb-3 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                                        {recentReservations.map((reservation) => (
                                            <tr key={reservation.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/20 transition-colors">
                                                <td className="py-3.5 font-medium text-gray-900 dark:text-white">
                                                    {reservation.userName}
                                                </td>
                                                <td className="py-3.5 text-gray-500 dark:text-gray-400">
                                                    {reservation.stallName}
                                                </td>
                                                <td className="py-3.5 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                    {reservation.date}
                                                </td>
                                                <td className="py-3.5 text-right">
                                                    <StatusBadge status={reservation.status} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                    <div className="border-t border-gray-100 dark:border-gray-700 pt-4 mt-6">
                        <Link to="/admin/reservations" className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 flex items-center justify-center gap-1">
                            View All Bookings <ChevronRight size={14} />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
