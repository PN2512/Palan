import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import API from './api';
import './Dashboard.css';
import './AddPet.css';
import './MyPets.css';

const UserProfile = () => {
    const [user, setUser] = useState({ name: '', email: '' });
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [notifStatus, setNotifStatus] = useState(
        typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
    );
    const [cameraStatus, setCameraStatus] = useState('prompt');

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const response = await API.get('/api/users/profile');
                setUser(response.data);
            } catch (error) {
                console.error('Error fetching profile:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserProfile();

        if (navigator.permissions?.query) {
            navigator.permissions.query({ name: 'camera' }).then((res) => {
                setCameraStatus(res.state);
            }).catch(() => {});
        }
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const response = await API.put('/api/users/profile', { name: user.name });
            if (response.data?.name) {
                localStorage.setItem('userName', response.data.name);
            }
            setMessage('Profile updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Failed to update profile.');
        }
    };

    const requestNotificationAccess = async () => {
        if (!('Notification' in window)) return;
        const result = await Notification.requestPermission();
        setNotifStatus(result);
    };

    const requestCameraAccess = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraStatus('unsupported');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach((t) => t.stop());
            setCameraStatus('granted');
        } catch {
            setCameraStatus('denied');
        }
    };

    return (
        <div className='dashboard-container'>
            <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
            <main className='main-content' style={{ padding: '40px' }}>
                <header style={{ marginBottom: '30px' }}>
                    <h1>User Profile 👤</h1>
                    <p>Manage your account settings and device permissions.</p>
                </header>
                <div className='dashboard-grid'>
                    <div className='dash-card' style={{ width: '100%' }}>
                        <h3>Account Information</h3>
                        {loading ? <p style={{ marginTop: '20px' }}>Loading profile...</p> : (
                            <form onSubmit={handleUpdateProfile} style={{ marginTop: '20px' }}>
                                {message && <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '6px', background: message.includes('success') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)', color: message.includes('success') ? '#4ade80' : '#f87171' }}>{message}</div>}
                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>Full Name</label>
                                    <input type="text" className="add-pet-input" style={{ marginTop: '5px', width: '100%' }} value={user.name || ''} onChange={(e) => setUser({ ...user, name: e.target.value })} required />
                                </div>
                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>Email Address (Read-only)</label>
                                    <input type="email" className="add-pet-input" style={{ marginTop: '5px', width: '100%', opacity: 0.7, cursor: 'not-allowed' }} value={user.email || ''} disabled />
                                </div>
                                <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px', cursor: 'pointer' }}>Save Changes</button>
                            </form>
                        )}
                    </div>

                    <div className='dash-card' style={{ width: '100%' }}>
                        <h3>Device & App Permissions</h3>
                        <div className='card-content' style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '14px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                <div>
                                    <strong>🔔 Notifications</strong>
                                    <span style={{ display: 'block', fontSize: '12px', color: '#cbd5e1' }}>Status: {notifStatus}</span>
                                </div>
                                <button type="button" onClick={requestNotificationAccess} className="btn-secondary">
                                    {notifStatus === 'granted' ? 'Enabled ✓' : 'Allow Notifications'}
                                </button>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '14px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                <div>
                                    <strong>📷 Camera Access</strong>
                                    <span style={{ display: 'block', fontSize: '12px', color: '#cbd5e1' }}>Status: {cameraStatus}</span>
                                </div>
                                <button type="button" onClick={requestCameraAccess} className="btn-secondary">
                                    {cameraStatus === 'granted' ? 'Enabled ✓' : 'Allow Camera'}
                                </button>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '14px', borderRadius: '12px' }}>
                                <strong>🖼️ Gallery / Photos</strong>
                                <span style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginTop: '4px' }}>
                                    Your browser lets you pick pet photos directly from your gallery in <em>Add a New Pet</em> without extra permanent storage permissions.
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default UserProfile;
