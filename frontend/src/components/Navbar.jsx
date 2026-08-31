import { Link, useNavigate } from 'react-router-dom';
import { LogOut, BookOpen, ChevronDown, Menu, X, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuthModal } from '../context/AuthModalContext';

const Navbar = () => {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const { openAuthModal } = useAuthModal();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        // Simple check for login status (replace with real auth context later)
        const checkLogin = () => {
            const role = localStorage.getItem('userRole');
            setIsLoggedIn(!!role);
            setUserRole(role);
        };

        checkLogin();
        window.addEventListener('scroll', handleScroll);
        window.addEventListener('storage', checkLogin); // Listen for storage changes

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('storage', checkLogin);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('userRole');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userFirstName');
        localStorage.removeItem('userLastName');
        localStorage.removeItem('userPhone');
        window.dispatchEvent(new Event('storage'));
        setIsLoggedIn(false);
        navigate('/');
    };

    const firstName = localStorage.getItem('userFirstName') || '';
    const lastName = localStorage.getItem('userLastName') || '';
    const email = localStorage.getItem('userEmail') || '';
    const initial = firstName ? firstName.charAt(0).toUpperCase() : (email || 'U').charAt(0).toUpperCase();
    const fullName = firstName || lastName ? `${firstName} ${lastName}`.trim() : email || 'User';

    const displayName = userRole === 'EMPLOYEE' ? 'Admin' : (firstName || 'User');
    const displayInitial = userRole === 'EMPLOYEE' ? 'A' : initial;

    // Theme dynamic style mapping
    const navBgClass = isScrolled 
        ? 'bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-gray-200/45 dark:border-zinc-850/50 shadow-sm py-3' 
        : 'bg-transparent py-4';
    const navTextClass = isScrolled 
        ? 'text-gray-900 dark:text-zinc-100' 
        : 'text-white';
    const navLinkClass = isScrolled 
        ? 'text-gray-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 font-medium text-sm uppercase tracking-wide transition-colors' 
        : 'text-rose-100/90 hover:text-white font-medium text-sm uppercase tracking-wide transition-colors';
    const logoTextClass = isScrolled 
        ? 'text-gray-900 dark:text-white' 
        : 'text-white';
    const logoSubTextClass = isScrolled 
        ? 'text-rose-600 dark:text-rose-400' 
        : 'text-rose-300';
    const toggleBtnClass = isScrolled 
        ? 'p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-gray-700 dark:text-zinc-300' 
        : 'p-2 rounded-full hover:bg-white/10 transition-colors text-white';

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 ${navBgClass}`}>
            <div className={`container mx-auto px-6 flex justify-between items-center ${navTextClass}`}>
                <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight transition-colors">
                    <div className="bg-rose-600 text-white p-1.5 rounded-lg shadow-sm">
                        <BookOpen size={24} />
                    </div>
                    <span className={logoTextClass}>Bookfair<span className={logoSubTextClass}>Reserve</span></span>
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex gap-8 items-center">
                    <Link to="/" className={navLinkClass}>Home</Link>
                    <Link to="/contact" className={navLinkClass}>Contact</Link>

                    <Link to="/book-stalls" className="bg-gradient-to-r from-rose-600 to-rose-800 hover:from-rose-500 hover:to-rose-700 text-white px-5 py-2.5 rounded-full shadow-lg transition-all transform hover:scale-105 font-bold text-sm">
                        Book a Stall
                    </Link>

                    <div className={`w-px h-6 ${isScrolled ? 'bg-gray-200 dark:bg-zinc-800' : 'bg-rose-400/30'}`}></div>

                    <button
                        onClick={toggleTheme}
                        className={toggleBtnClass}
                        title="Toggle Theme"
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    {isLoggedIn ? (
                        <div className="flex items-center gap-4">
                            {/* Profile Dropdown Container */}
                            <div className="relative">
                                <button
                                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                                        isScrolled
                                            ? 'bg-gray-50 dark:bg-zinc-900/50 hover:bg-gray-100 dark:hover:bg-zinc-800/80 border-gray-200 dark:border-zinc-800 text-gray-800 dark:text-white'
                                            : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                                    }`}
                                >
                                    <div className="w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-sm shadow-inner uppercase">
                                        {displayInitial}
                                    </div>
                                    <span className="text-xs font-semibold max-w-[100px] truncate">
                                        {displayName}
                                    </span>
                                    <ChevronDown size={14} className={`opacity-80 transition-transform duration-200 ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {isProfileDropdownOpen && (
                                    <>
                                        {/* Click outside backdrop */}
                                        <div 
                                            className="fixed inset-0 z-40" 
                                            onClick={() => setIsProfileDropdownOpen(false)}
                                        />
                                        
                                        {/* Dropdown Menu Card */}
                                        <div className="absolute right-0 mt-2.5 w-60 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-xl shadow-xl z-50 py-2 animate-slide-up text-gray-800 dark:text-zinc-100">
                                            {/* User Header */}
                                            <div className="px-4 py-2.5 border-b border-gray-100 dark:border-zinc-850">
                                                <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Signed in as</p>
                                                <p className="text-sm font-semibold truncate text-gray-900 dark:text-white mt-0.5" title={fullName}>
                                                    {userRole === 'EMPLOYEE' ? 'Admin User' : fullName}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-zinc-400 truncate mt-0.5">
                                                    {email || (userRole === 'EMPLOYEE' ? 'admin@bookfair.com' : '')}
                                                </p>
                                            </div>
                                            
                                            {/* Menu Actions */}
                                            <div className="p-1">
                                                {userRole === 'EMPLOYEE' ? (
                                                    <Link
                                                        to="/admin/dashboard"
                                                        onClick={() => setIsProfileDropdownOpen(false)}
                                                        className="flex w-full items-center px-3 py-2 text-sm font-semibold rounded-lg text-gray-700 dark:text-zinc-200 hover:bg-rose-50 dark:hover:bg-zinc-800 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                                                    >
                                                        Admin Panel
                                                    </Link>
                                                ) : (
                                                    <Link
                                                        to="/dashboard"
                                                        onClick={() => setIsProfileDropdownOpen(false)}
                                                        className="flex w-full items-center px-3 py-2 text-sm font-semibold rounded-lg text-gray-700 dark:text-zinc-200 hover:bg-rose-50 dark:hover:bg-zinc-800 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                                                    >
                                                        User Dashboard
                                                    </Link>
                                                )}
                                                
                                                <button
                                                    onClick={() => {
                                                        setIsProfileDropdownOpen(false);
                                                        handleLogout();
                                                    }}
                                                    className="flex w-full items-center px-3 py-2 text-sm font-semibold rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-zinc-800 transition-colors mt-1 border-t border-gray-100 dark:border-zinc-850/50 pt-2"
                                                >
                                                    <LogOut size={15} className="mr-2" />
                                                    Logout
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => openAuthModal('login')}
                                className="font-semibold bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                            >
                                Login
                            </button>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <button className={`md:hidden ${isScrolled ? 'text-gray-800 dark:text-white' : 'text-white'}`} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                    {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Menu Drawer */}
            <div className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} `}>
                {/* Backdrop */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>

                {/* Drawer */}
                <div className={`absolute right-0 top-0 h-full w-[280px] bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl shadow-2xl border-l border-gray-200/50 dark:border-zinc-800/50 transform transition-transform duration-300 ease-out ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} `}>
                    <div className="p-6 flex flex-col h-full">
                        <div className="flex justify-between items-center mb-8">
                            <span className="text-xl font-bold text-gray-900 dark:text-white">Menu</span>
                            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-850 text-gray-700 dark:text-zinc-300 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-6 flex-grow overflow-y-auto">
                            <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-semibold text-gray-800 dark:text-zinc-200 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-3">
                                Home
                            </Link>

                            <div className="border-t border-gray-100 dark:border-zinc-800 my-2"></div>

                            <Link to="/book-stalls" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-semibold text-gray-800 dark:text-zinc-200 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-3">
                                Book a Stall
                            </Link>

                            <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-semibold text-gray-800 dark:text-zinc-200 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-3">
                                Contact
                            </Link>

                            <div className="border-t border-gray-100 dark:border-zinc-800 my-2"></div>

                            {isLoggedIn ? (
                                <>
                                    {/* User Profile Card */}
                                    <div className="flex flex-col gap-3 bg-gray-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-gray-150 dark:border-zinc-800 mt-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-base shadow-inner uppercase">
                                                {displayInitial}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-gray-900 dark:text-white text-sm font-semibold truncate">
                                                    {userRole === 'EMPLOYEE' ? 'Admin' : fullName}
                                                </span>
                                                <span className="text-gray-500 dark:text-zinc-400 text-xs truncate">
                                                    {email}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <div className="border-t border-gray-100 dark:border-zinc-800/80 pt-3 flex flex-col gap-2">
                                            {userRole === 'EMPLOYEE' ? (
                                                <Link 
                                                    to="/admin/dashboard" 
                                                    onClick={() => setIsMobileMenuOpen(false)} 
                                                    className="text-sm font-medium text-gray-700 dark:text-zinc-200 hover:text-rose-600 dark:hover:text-rose-400 py-1.5 px-2 rounded hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                                                >
                                                    Admin Panel
                                                </Link>
                                            ) : (
                                                <Link 
                                                    to="/dashboard" 
                                                    onClick={() => setIsMobileMenuOpen(false)} 
                                                    className="text-sm font-medium text-gray-700 dark:text-zinc-200 hover:text-rose-600 dark:hover:text-rose-400 py-1.5 px-2 rounded hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                                                >
                                                    User Dashboard
                                                </Link>
                                            )}
                                        </div>
                                    </div>

                                    <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="text-lg font-semibold text-rose-600 hover:text-rose-500 flex items-center gap-3 mt-auto pt-6">
                                        <LogOut size={20} /> Logout
                                    </button>
                                </>
                            ) : (
                                <div className="flex flex-col gap-4 mt-4">
                                    <button onClick={() => { setIsMobileMenuOpen(false); openAuthModal('login'); }} className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-center transition-colors">
                                        Login
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-150 dark:border-zinc-800 flex justify-between items-center">
                            <span className="text-sm text-gray-500 dark:text-zinc-400 font-medium">Theme</span>
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-full bg-gray-100 dark:bg-zinc-800 hover:bg-gray-250 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 transition-colors"
                            >
                                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
