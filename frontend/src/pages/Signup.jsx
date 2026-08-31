import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../api/auth';

const Signup = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        mobileNumber: '',
        password: '',
        roles: 'PUBLISHER'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const result = await signup(formData);
            if (result.statusCode === 200 || result.res) {
                alert('Account created successfully! Please log in.');
                navigate('/login');
            } else {
                setError(result.msg || 'Signup failed. Please try again.');
            }
        } catch (err) {
            setError('An error occurred during sign up.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-900 via-rose-950 to-black p-4 pt-24">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-rose-600/20 blur-[100px] animate-pulse"></div>
                <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-pink-600/10 blur-[100px] animate-pulse delay-700"></div>
                <div className="absolute -bottom-[20%] left-[20%] w-[30%] h-[30%] rounded-full bg-rose-400/10 blur-[100px] animate-pulse delay-1000"></div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-2xl w-full max-w-lg border border-white/20 relative z-10 transition-all duration-300 hover:shadow-rose-900/30">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
                    <p className="text-rose-200">Sign up to start reserving bookfair stalls</p>
                </div>

                {error && <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg relative mb-6 text-sm flex items-center gap-2" role="alert">
                    <span className="block sm:inline">{error}</span>
                </div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-rose-100 mb-1 font-medium text-xs uppercase tracking-wider">First Name</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2.5 bg-white/5 border border-rose-800/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder-rose-300/30 text-sm"
                                placeholder="John"
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-rose-100 mb-1 font-medium text-xs uppercase tracking-wider">Last Name</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2.5 bg-white/5 border border-rose-800/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder-rose-300/30 text-sm"
                                placeholder="Doe"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-rose-100 mb-1 font-medium text-xs uppercase tracking-wider">Email Address</label>
                        <input
                            type="email"
                            className="w-full px-4 py-2.5 bg-white/5 border border-rose-800/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder-rose-300/30 text-sm"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-rose-100 mb-1 font-medium text-xs uppercase tracking-wider">Mobile Number</label>
                        <input
                            type="text"
                            className="w-full px-4 py-2.5 bg-white/5 border border-rose-800/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder-rose-300/30 text-sm"
                            placeholder="94770000001"
                            value={formData.mobileNumber}
                            onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-rose-100 mb-1 font-medium text-xs uppercase tracking-wider">Password</label>
                            <input
                                type="password"
                                className="w-full px-4 py-2.5 bg-white/5 border border-rose-800/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder-rose-300/30 text-sm"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-rose-100 mb-1 font-medium text-xs uppercase tracking-wider">Account Role</label>
                            <select
                                className="w-full px-4 py-2.5 bg-zinc-900/90 border border-rose-800/50 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all text-sm appearance-none cursor-pointer"
                                value={formData.roles}
                                onChange={(e) => setFormData({ ...formData, roles: e.target.value })}
                            >
                                <option value="PUBLISHER">Publisher</option>
                                <option value="VENDOR">Vendor</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-500 transition-all shadow-lg shadow-rose-600/30 hover:shadow-rose-500/50 transform hover:-translate-y-0.5 mt-4 disabled:opacity-75"
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <div className="mt-6 text-center pt-4 border-t border-white/10">
                    <p className="text-rose-200 text-sm">
                        Already have an account? <Link to="/login" className="text-white hover:text-rose-300 font-bold transition-colors ml-1 underline decoration-rose-500/50 hover:decoration-white">Sign In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
