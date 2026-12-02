import React, { useState, useEffect, useCallback } from 'react';
import API from './api';

const getTodayKey = () => {
    const now = new Date();
    return `palan_notified_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const getCurrentHHMM = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

export const sendBrowserNotification = async (title, body) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
        if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.ready;
            if (reg && reg.showNotification) {
                await reg.showNotification(title, {
                    body,
                    icon: '/logo.png',
                    badge: '/logo.png',
                    tag: `palan-${Date.now()}`
                });
                return;
            }
        }
        new Notification(title, { body, icon: '/logo.png' });
    } catch {
        // Ignore browser notification errors in restricted contexts
    }
};

const NotificationCenter = () => {
    const [open, setOpen] = useState(false);
    const [permission, setPermission] = useState(
        typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
    );
    const [notifications, setNotifications] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('palan_notifications') || '[]');
        } catch {
            return [];
        }
    });
    const [toast, setToast] = useState(null);

    const pushNotification = useCallback((item) => {
        setNotifications((prev) => {
            const updated = [{ ...item, read: false, createdAt: new Date().toISOString() }, ...prev].slice(0, 30);
            localStorage.setItem('palan_notifications', JSON.stringify(updated));
            return updated;
        });
        setToast(item);
        sendBrowserNotification(item.title, item.body);
        setTimeout(() => {
            setToast((curr) => (curr?.id === item.id ? null : curr));
        }, 6000);
    }, []);

    const checkReminders = useCallback(async () => {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        const currentHHMM = getCurrentHHMM();
        const todayKey = getTodayKey();
        let fired = {};
        try {
            fired = JSON.parse(localStorage.getItem(todayKey) || '{}');
        } catch {
            fired = {};
        }

        try {
            const [feedingRes, taskRes] = await Promise.all([
                API.get('/api/feedings'),
                API.get('/api/tasks')
            ]);

            let changed = false;
            (feedingRes.data || []).forEach((meal) => {
                const key = `feeding_${meal._id}`;
                if (meal.time === currentHHMM && !fired[key]) {
                    fired[key] = true;
                    changed = true;
                    pushNotification({
                        id: `${key}_${Date.now()}`,
                        type: 'feeding',
                        title: `🍖 Feeding Time: ${meal.petName}`,
                        body: `${meal.food} (scheduled for ${meal.time})`
                    });
                }
            });

            (taskRes.data || []).forEach((task) => {
                const key = `task_${task._id}`;
                if (!task.completed && task.time === currentHHMM && !fired[key]) {
                    fired[key] = true;
                    changed = true;
                    pushNotification({
                        id: `${key}_${Date.now()}`,
                        type: 'task',
                        title: `🛁 Care Reminder: ${task.petId || 'General Care'}`,
                        body: `${task.title} (scheduled for ${task.time})`
                    });
                }
            });

            if (changed) {
                localStorage.setItem(todayKey, JSON.stringify(fired));
            }
        } catch {
            // Silent background poll failure
        }
    }, [pushNotification]);

    useEffect(() => {
        checkReminders();
        const interval = setInterval(checkReminders, 20000);
        return () => clearInterval(interval);
    }, [checkReminders]);

    const handleRequestPermission = async () => {
        if (!('Notification' in window)) return;
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result === 'granted') {
            pushNotification({
                id: `perm_${Date.now()}`,
                type: 'system',
                title: '🔔 Notifications Enabled',
                body: 'You will now receive feeding and care reminders.'
            });
        }
    };

    const handleTestNotification = () => {
        pushNotification({
            id: `test_${Date.now()}`,
            type: 'system',
            title: '🐾 Palan Reminder Test',
            body: 'Your pet care notifications are working properly!'
        });
    };

    const markAllRead = () => {
        const updated = notifications.map((n) => ({ ...n, read: true }));
        setNotifications(updated);
        localStorage.setItem('palan_notifications', JSON.stringify(updated));
    };

    const clearAll = () => {
        setNotifications([]);
        localStorage.setItem('palan_notifications', '[]');
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
        <>
            <div style={{ position: 'relative' }}>
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-label="Notifications"
                    style={{
                        position: 'relative',
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '50%',
                        width: '44px',
                        height: '44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: '#fff',
                        fontSize: '18px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                    }}
                >
                    🔔
                    {unreadCount > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: '-4px',
                            right: '-4px',
                            background: '#ef4444',
                            color: '#fff',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: '700',
                            minWidth: '18px',
                            height: '18px',
                            padding: '0 5px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>

                {open && (
                    <div style={{
                        position: 'absolute',
                        top: '54px',
                        right: 0,
                        width: 'min(340px, 88vw)',
                        maxHeight: '440px',
                        overflowY: 'auto',
                        background: '#1e1b4b',
                        border: '1px solid rgba(255,255,255,0.18)',
                        borderRadius: '16px',
                        padding: '16px',
                        boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
                        zIndex: 1200,
                        color: '#fff'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <strong style={{ fontSize: '15px' }}>Notifications</strong>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {notifications.length > 0 && (
                                    <>
                                        <button type="button" onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#a5b4fc', fontSize: '12px', cursor: 'pointer' }}>
                                            Mark read
                                        </button>
                                        <button type="button" onClick={clearAll} style={{ background: 'none', border: 'none', color: '#fca5a5', fontSize: '12px', cursor: 'pointer' }}>
                                            Clear
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div style={{
                            background: 'rgba(255,255,255,0.06)',
                            borderRadius: '10px',
                            padding: '10px 12px',
                            marginBottom: '12px',
                            fontSize: '12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Browser Alerts: <strong>{permission}</strong></span>
                                <button
                                    type="button"
                                    onClick={handleTestNotification}
                                    style={{
                                        background: 'rgba(99, 102, 241, 0.3)',
                                        border: '1px solid rgba(129, 140, 248, 0.5)',
                                        color: '#e0e7ff',
                                        borderRadius: '6px',
                                        padding: '4px 8px',
                                        fontSize: '11px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Test Alert
                                </button>
                            </div>
                            {permission !== 'granted' && permission !== 'unsupported' && (
                                <button
                                    type="button"
                                    onClick={handleRequestPermission}
                                    style={{
                                        background: '#6366f1',
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '7px 10px',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Enable Notifications
                                </button>
                            )}
                        </div>

                        {notifications.length === 0 ? (
                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', textAlign: 'center', margin: '18px 0' }}>
                                No reminders triggered yet. Set a Feeding or Husbandry time to get notified!
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {notifications.map((n) => (
                                    <div key={n.id} style={{
                                        background: n.read ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.18)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '10px',
                                        padding: '10px'
                                    }}>
                                        <div style={{ fontSize: '13px', fontWeight: '600' }}>{n.title}</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)', marginTop: '3px' }}>{n.body}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {toast && (
                <div className="dashboard-active-alert" style={{
                    background: 'linear-gradient(135deg, #312e81, #1e1b4b)',
                    border: '1px solid rgba(129, 140, 248, 0.6)',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    color: '#fff',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.45)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                        <strong style={{ fontSize: '14px' }}>{toast.title}</strong>
                        <button type="button" onClick={() => setToast(null)} style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: '14px' }}>✕</button>
                    </div>
                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', marginTop: '4px' }}>{toast.body}</div>
                </div>
            )}
        </>
    );
};

export default NotificationCenter;
