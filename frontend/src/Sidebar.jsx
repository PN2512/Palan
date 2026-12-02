import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import myLogo from './assets/logo.png';
import NotificationCenter from './NotificationCenter';
import './Dashboard.css';

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const currentPath = location.pathname;
    const [installPrompt, setInstallPrompt] = useState(null);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setInstallPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstallApp = async () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
    };

    const goTo = (path) => {
        setIsSidebarOpen(false);
        navigate(path);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userName');
        localStorage.removeItem('palan_pets');
        localStorage.removeItem('palan_schedules');
        localStorage.removeItem('palan_husbandry');
        navigate('/login');
    };

    return (
        <>
            {isSidebarOpen && (
                <div className='sidebar-overlay' onClick={() => setIsSidebarOpen(false)}></div>
            )}

            <button className='mobile-toggle-btn' onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                {isSidebarOpen ? '✕' : '☰'}
            </button>

            <div style={{ position: 'fixed', top: '18px', right: '20px', zIndex: 1150 }}>
                <NotificationCenter />
            </div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className='sidebar-logo' style={{ display: 'flex', alignItems: 'center', paddingLeft: '10px', marginTop: '60px' }}>
                    <img
                        src={myLogo}
                        alt="Palan Logo"
                        style={{
                            width: '36px', height: '36px', objectFit: 'cover',
                            borderRadius: '50%', filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.3))'
                        }}
                    />
                    <span style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '0.5px', color: '#ffffff', marginLeft: '13px', transform: 'translateY(-2px)' }}>
                        Palan
                    </span>
                </div>
                <nav className='nav-links'>
                    <div className={`nav-item ${currentPath === '/dashboard' ? 'active' : ''}`} onClick={() => goTo('/dashboard')} style={{ cursor: 'pointer' }}>
                        🐾 Overview
                    </div>
                    <div className={`nav-item ${currentPath === '/my-pets' ? 'active' : ''}`} onClick={() => goTo('/my-pets')} style={{ cursor: 'pointer' }}>
                        📝 My Pets
                    </div>
                    <div className={`nav-item ${currentPath === '/feeding-schedule' ? 'active' : ''}`} onClick={() => goTo('/feeding-schedule')} style={{ cursor: 'pointer' }}>
                        🍖 Feeding Schedule
                    </div>
                    <div className={`nav-item ${currentPath === '/husbandry-tasks' ? 'active' : ''}`} onClick={() => goTo('/husbandry-tasks')} style={{ cursor: 'pointer' }}>
                        🛁 Husbandry Tasks
                    </div>
                    <div className={`nav-item ${currentPath === '/profile' ? 'active' : ''}`} onClick={() => goTo('/profile')} style={{ cursor: 'pointer' }}>
                        👤 Profile
                    </div>
                    {installPrompt && (
                        <div className='nav-item' onClick={handleInstallApp} style={{ cursor: 'pointer', background: 'rgba(99, 102, 241, 0.25)', color: '#e0e7ff' }}>
                            📲 Install App
                        </div>
                    )}
                </nav>
                <div className='nav-item logout-btn' onClick={handleLogout}>
                    <span>🚪</span><span style={{ marginLeft: '10px' }}>Log Out</span>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
