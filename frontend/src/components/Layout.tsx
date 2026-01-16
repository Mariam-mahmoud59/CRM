import React, { useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Trophy, CheckSquare, LogOut, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import styles from './Layout.module.css';

const Layout = () => {
    const { t, i18n } = useTranslation();
    const { user, logout } = useAuth();
    const location = useLocation();

    useEffect(() => {
        // Set document direction based on language
        document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = i18n.language;
    }, [i18n.language]);

    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'ar' : 'en';
        i18n.changeLanguage(newLang);
    };

    const handleLogout = () => {
        if (confirm(t('auth.logout') + '?')) {
            logout();
        }
    };

    return (
        <div className={styles.container}>
            <aside className={styles.sidebar}>
                <div className={styles.logo}>Enterprise CRM</div>
                <nav className={styles.nav}>
                    <Link to="/" className={styles.navItem}>
                        <LayoutDashboard size={20} /> {t('nav.dashboard')}
                    </Link>
                    <Link to="/customers" className={styles.navItem}>
                        <Users size={20} /> {t('nav.customers')}
                    </Link>
                    <Link to="/deals" className={styles.navItem}>
                        <Trophy size={20} /> {t('nav.deals')}
                    </Link>
                    <Link to="/tasks" className={styles.navItem}>
                        <CheckSquare size={20} /> {t('nav.tasks')}
                    </Link>
                    {user?.role === 'ADMIN' && (
                        <Link to="/users" className={styles.navItem}>
                            <Users size={20} /> Users
                        </Link>
                    )}
                </nav>
            </aside>
            <main className={styles.main}>
                <header className={styles.header}>
                    <div className={styles.headerLeft}>
                        <h1 className={styles.pageTitle}>
                            {location.pathname === '/' ? t('nav.dashboard') :
                                location.pathname.includes('customers') ? t('nav.customers') :
                                    location.pathname.includes('deals') ? t('nav.deals') :
                                        location.pathname.includes('tasks') ? t('nav.tasks') :
                                            location.pathname.includes('users') ? 'Users' : ''}
                        </h1>
                    </div>
                    <div className={styles.headerRight}>
                        <button
                            onClick={toggleLanguage}
                            className={styles.langButton}
                            title={i18n.language === 'en' ? 'العربية' : 'English'}
                        >
                            <Globe size={18} />
                            <span>{i18n.language === 'en' ? 'ع' : 'EN'}</span>
                        </button>
                        <div className={styles.userMenu}>
                            {user?.username || 'User'}
                        </div>
                        <button
                            onClick={handleLogout}
                            className={styles.logoutButton}
                            title={t('auth.logout')}
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>
                <div className={styles.content}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
