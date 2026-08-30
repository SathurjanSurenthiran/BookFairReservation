import { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Briefcase, Phone } from 'lucide-react';
import { useAuthModal } from '../context/AuthModalContext';
import { login, signup } from '../api/auth';
import { useNavigate } from 'react-router-dom';

const AuthModal = () => {
    const { isOpen, mode, setMode, closeAuthModal } = useAuthModal();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Google Sign-In Simulation States
    const [isGoogleSelectorOpen, setIsGoogleSelectorOpen] = useState(false);
    const [googleEmail, setGoogleEmail] = useState('');
    const [googleName, setGoogleName] = useState('');

    // Form States
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [signupData, setSignupData] = useState({
        fullName: '', mobileNumber: '', email: '', password: '', role: 'PUBLISHER' // Default role
    });

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const result = await login(loginData);
            if (result.statusCode === 200) {
                const user = result.data || { role: 'USER' };
                localStorage.setItem('userRole', user.role || 'USER');
                localStorage.setItem('userEmail', user.email || '');
                localStorage.setItem('userFirstName', user.firstName || '');
                localStorage.setItem('userLastName', user.lastName || '');
                localStorage.setItem('userPhone', user.mobileNumber || '');
                window.dispatchEvent(new Event('storage'));
                closeAuthModal();
            } else {
                setError(result.msg || 'Login failed');
            }
        } catch (err) {
            setError('An error occurred during login.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignupSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const nameParts = signupData.fullName.trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || 'User';

        try {
            const payload = {
                firstName,
                lastName,
                email: signupData.email,
                mobileNumber: signupData.mobileNumber,
                password: signupData.password,
                roles: signupData.role
            };
            const result = await signup(payload);
            if (result.statusCode === 200) {
                setMode('login');
                setError('');
                alert('Account created! Please log in.');
            } else {
                setError(result.msg || 'Signup failed');
            }
        } catch (err) {
            setError('An error occurred during signup.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = () => {
        setIsGoogleSelectorOpen(true);
    };

    const handleGoogleSubmit = async (e) => {
        e.preventDefault();
        if (!googleEmail) return;

        setIsLoading(true);
        setError('');

        const firstName = googleName.split(' ')[0] || 'Google';
        const lastName = googleName.split(' ').slice(1).join(' ') || 'User';

        try {
            // 1. Try to register Google user
            const signupPayload = {
                email: googleEmail,
                firstName: firstName,
                lastName: lastName,
                mobileNumber: '94770000000',
                password: 'GoogleAuthPass123!',
                roles: 'PUBLISHER'
            };

            try {
                await signup(signupPayload);
            } catch (signupErr) {
                // If user already exists, ignore and continue to login
            }

            // 2. Perform Login
            const loginResult = await login({ email: googleEmail, password: 'GoogleAuthPass123!' });
            if (loginResult.statusCode === 200) {
                const user = loginResult.data || { role: 'PUBLISHER' };
                localStorage.setItem('userRole', user.role || 'PUBLISHER');
                localStorage.setItem('userEmail', user.email || '');
                localStorage.setItem('userFirstName', user.firstName || '');
                localStorage.setItem('userLastName', user.lastName || '');
                localStorage.setItem('userPhone', user.mobileNumber || '');
                window.dispatchEvent(new Event('storage'));
                setIsGoogleSelectorOpen(false);
                closeAuthModal();
            } else {
                setError(loginResult.msg || 'Google Sign-In failed');
            }
        } catch (err) {
            setError('An error occurred during Google Sign-In.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
                onClick={closeAuthModal}
            ></div>

            {/* Modal Card */}
            <div className="relative w-full max-w-md max-h-[90vh] flex flex-col bg-white dark:bg-zinc-900 border-2 border-rose-200 dark:border-rose-500 rounded-2xl shadow-2xl dark:shadow-[0_0_50px_-12px_rgba(168,95,113,0.6)] overflow-hidden animate-slide-up">

                {/* Header / Tabs */}
                <div className="flex border-b border-white/10 shrink-0">
                    <button
                        onClick={() => setMode('login')}
                        className={`flex-1 py-4 text-center font-extrabold text-sm tracking-wide transition-colors ${mode === 'login' ? 'bg-rose-50 text-rose-900 dark:bg-white/10 dark:text-white' : 'text-gray-500 hover:bg-gray-50 dark:text-rose-200 dark:hover:bg-white/5'}`}
                    >
                        SIGN IN
                    </button>
                    <button
                        onClick={() => setMode('signup')}
                        className={`flex-1 py-4 text-center font-extrabold text-sm tracking-wide transition-colors ${mode === 'signup' ? 'bg-rose-50 text-rose-900 dark:bg-white/10 dark:text-white' : 'text-gray-500 hover:bg-gray-50 dark:text-rose-200 dark:hover:bg-white/5'}`}
                    >
                        CREATE ACCOUNT
                    </button>
                </div>

                {/* Close Button */}
                <button
                    onClick={closeAuthModal}
                    className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:text-rose-300 dark:hover:text-white dark:hover:bg-white/10 transition-colors z-10"
                >
                    <X size={20} />
                </button>

                {/* Content */}
                <div className="overflow-y-auto p-6 md:p-8 flex-grow">
                    {error && (
                        <div className="mb-6 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-100 text-sm text-center">
                            {error}
                        </div>
                    )}

                    {mode === 'login' ? (
                        <form onSubmit={handleLoginSubmit} className="space-y-5">
                            <div className="space-y-1">
                                <label className="text-xs font-extrabold text-gray-700 dark:text-rose-200 uppercase tracking-wider ml-1">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-rose-400/50 font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all"
                                        placeholder="you@example.com"
                                        value={loginData.email}
                                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-extrabold text-gray-700 dark:text-rose-200 uppercase tracking-wider ml-1">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <input
                                        type="password"
                                        required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-rose-400/50 font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all"
                                        placeholder="••••••••"
                                        value={loginData.password}
                                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl shadow-lg shadow-rose-600/20 transition-all transform active:scale-95 disabled:opacity-70"
                            >
                                {isLoading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleSignupSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-extrabold text-gray-700 dark:text-rose-200 uppercase tracking-wider ml-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <input
                                        type="text"
                                        required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-rose-400/50 font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all"
                                        placeholder="John Doe"
                                        value={signupData.fullName}
                                        onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-rose-200 uppercase tracking-wider ml-1">Mobile</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <input
                                        type="tel"
                                        required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-rose-400/50 font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all"
                                        placeholder="+1 234 567 890"
                                        value={signupData.mobileNumber}
                                        onChange={(e) => setSignupData({ ...signupData, mobileNumber: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-rose-200 uppercase tracking-wider ml-1">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-rose-400/50 font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all"
                                        placeholder="you@example.com"
                                        value={signupData.email}
                                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-rose-200 uppercase tracking-wider ml-1">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <input
                                        type="password"
                                        required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-rose-400/50 font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all"
                                        placeholder="••••••••"
                                        value={signupData.password}
                                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-rose-200 uppercase tracking-wider ml-1">Role</label>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                    <select
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-rose-500/30 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-white/10 transition-all appearance-none cursor-pointer"
                                        value={signupData.role}
                                        onChange={(e) => setSignupData({ ...signupData, role: e.target.value })}
                                    >
                                        <option value="PUBLISHER" className="bg-white text-gray-900 dark:bg-rose-900 dark:text-white">Publisher</option>
                                        <option value="VENDOR" className="bg-white text-gray-900 dark:bg-rose-900 dark:text-white">Vendor</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl shadow-lg shadow-rose-600/20 transition-all transform active:scale-95 disabled:opacity-70 mt-2"
                            >
                                {isLoading ? 'Creating Account...' : 'Create Account'}
                            </button>
                        </form>
                    )}

                    {/* Google Sign In Options */}
                    <div className="relative my-6 text-center">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200 dark:border-white/10"></div>
                        </div>
                        <span className="relative px-3 text-xs text-gray-400 dark:text-gray-500 bg-white dark:bg-zinc-900 uppercase font-medium">Or continue with</span>
                    </div>

                    <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="w-full py-3 bg-white hover:bg-gray-50 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 text-gray-700 dark:text-zinc-200 border border-gray-300 dark:border-zinc-700 rounded-xl font-bold flex items-center justify-center gap-3 transition-colors shadow-sm hover:shadow"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                fill="#EA4335"
                                d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.68 1.39 7.56l3.89 3.02C6.24 7.6 8.88 5.04 12 5.04z"
                            />
                            <path
                                fill="#4285F4"
                                d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.99 3.7-8.62z"
                            />
                            <path
                                fill="#FBBC05"
                                d="M5.28 10.58a7.06 7.06 0 0 1 0-3.16L1.39 4.4a11.96 11.96 0 0 0 0 9.2l3.89-3.02z"
                            />
                            <path
                                fill="#34A853"
                                d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.03.69-2.35 1.1-4.23 1.1-3.12 0-5.76-2.56-6.72-5.54l-3.89 3.02C3.37 20.32 7.35 23 12 23z"
                            />
                        </svg>
                        Sign in with Google
                    </button>
                </div>
            </div>

            {/* Google Selector Modal */}
            {isGoogleSelectorOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden animate-slide-up p-6">
                        <button
                            type="button"
                            onClick={() => setIsGoogleSelectorOpen(false)}
                            className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-gray-600 dark:text-zinc-400 dark:hover:text-white"
                        >
                            <X size={18} />
                        </button>

                        <div className="text-center mb-6">
                            <div className="flex justify-center mb-2">
                                <svg className="w-8 h-8" viewBox="0 0 24 24">
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.68 1.39 7.56l3.89 3.02C6.24 7.6 8.88 5.04 12 5.04z"
                                    />
                                    <path
                                        fill="#4285F4"
                                        d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.99 3.7-8.62z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.28 10.58a7.06 7.06 0 0 1 0-3.16L1.39 4.4a11.96 11.96 0 0 0 0 9.2l3.89-3.02z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.03.69-2.35 1.1-4.23 1.1-3.12 0-5.76-2.56-6.72-5.54l-3.89 3.02C3.37 20.32 7.35 23 12 23z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Choose a Google Account</h3>
                            <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">to continue to Bookfair Reserve</p>
                        </div>

                        {/* List preselected options */}
                        <div className="space-y-2 mb-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setGoogleEmail('john.doe@gmail.com');
                                    setGoogleName('John Doe');
                                }}
                                className={`w-full p-3 flex items-center gap-3 rounded-xl border transition-all text-left ${googleEmail === 'john.doe@gmail.com' ? 'border-rose-500 bg-rose-500/10' : 'border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                            >
                                <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold text-sm uppercase">J</div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">John Doe</p>
                                    <p className="text-xs text-gray-500 dark:text-zinc-400">john.doe@gmail.com</p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setGoogleEmail('mary.smith@gmail.com');
                                    setGoogleName('Mary Smith');
                                }}
                                className={`w-full p-3 flex items-center gap-3 rounded-xl border transition-all text-left ${googleEmail === 'mary.smith@gmail.com' ? 'border-rose-500 bg-rose-500/10' : 'border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                            >
                                <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold text-sm uppercase">M</div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Mary Smith</p>
                                    <p className="text-xs text-gray-500 dark:text-zinc-400">mary.smith@gmail.com</p>
                                </div>
                            </button>
                        </div>

                        <form onSubmit={handleGoogleSubmit} className="space-y-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-extrabold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">Use custom Google Account</label>
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    required
                                    className="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-zinc-800 rounded-lg text-sm text-gray-900 dark:text-white mb-2"
                                    value={googleName}
                                    onChange={(e) => setGoogleName(e.target.value)}
                                />
                                <input
                                    type="email"
                                    placeholder="name@gmail.com"
                                    required
                                    className="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-zinc-800 rounded-lg text-sm text-gray-900 dark:text-white"
                                    value={googleEmail}
                                    onChange={(e) => setGoogleEmail(e.target.value)}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold rounded-lg transition-colors mt-2"
                            >
                                {isLoading ? 'Authenticating...' : 'Sign In'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuthModal;
