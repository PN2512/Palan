import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from './api';
import Sidebar from './Sidebar';
import './Dashboard.css';
import './AddPet.css';
import './MyPets.css';

const compressImageFile = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                const maxDim = 400;
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.onerror = reject;
            img.src = ev.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

const AddPet = () => {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');
    const [age, setAge] = useState('');
    const [photo, setPhoto] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);

    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const galleryInputRef = useRef(null);
    const cameraFallbackRef = useRef(null);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    useEffect(() => {
        return () => stopCamera();
    }, []);

    const handleOpenCamera = async () => {
        setError('');
        if (!navigator.mediaDevices?.getUserMedia) {
            cameraFallbackRef.current?.click();
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            streamRef.current = stream;
            setCameraActive(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            }, 50);
        } catch {
            // Fallback to native camera file picker on mobile or if permission denied
            cameraFallbackRef.current?.click();
        }
    };

    const handleCaptureSnapshot = () => {
        if (!videoRef.current) return;
        const video = videoRef.current;
        const maxDim = 400;
        const scale = Math.min(1, maxDim / Math.max(video.videoWidth || 400, video.videoHeight || 400));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round((video.videoWidth || 400) * scale);
        canvas.height = Math.round((video.videoHeight || 400) * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setPhoto(canvas.toDataURL('image/jpeg', 0.8));
        stopCamera();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const dataUrl = await compressImageFile(file);
            setPhoto(dataUrl);
        } catch {
            setError('Could not load selected image.');
        }
    };

    const handleAddPet = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await API.post('/api/pets', { name, species, age, photo });
            navigate('/my-pets');
        } catch (err) {
            setError('Failed to add pet. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="dashboard-container">
            <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
            <main className="main-content" style={{ padding: '40px' }}>
                <header style={{ marginBottom: '30px' }}>
                    <h1>Add a New Pet 🐾</h1>
                    <p>Register a new companion to your dashboard.</p>
                </header>
                <div className="dash-card" style={{ maxWidth: '600px', width: '100%' }}>
                    {error && <div style={{ color: '#f87171', marginBottom: '15px' }}>{error}</div>}
                    <form onSubmit={handleAddPet}>
                        <div style={{ marginBottom: '18px' }}>
                            <label style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', display: 'block', marginBottom: '8px' }}>Pet Photo (Camera or Gallery)</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                                <button type="button" onClick={handleOpenCamera} className="btn-secondary">
                                    📷 Use Camera
                                </button>
                                <button type="button" onClick={() => galleryInputRef.current?.click()} className="btn-secondary">
                                    🖼️ Choose from Gallery
                                </button>
                                {photo && (
                                    <button type="button" onClick={() => setPhoto('')} style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: '13px' }}>
                                        Remove
                                    </button>
                                )}
                            </div>
                            <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                            <input ref={cameraFallbackRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} style={{ display: 'none' }} />

                            {cameraActive && (
                                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <video ref={videoRef} autoPlay playsInline style={{ width: '100%', maxWidth: '320px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)' }} />
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button type="button" onClick={handleCaptureSnapshot} className="btn-primary">Capture Photo</button>
                                        <button type="button" onClick={stopCamera} className="btn-secondary">Cancel</button>
                                    </div>
                                </div>
                            )}

                            {photo && !cameraActive && (
                                <img src={photo} alt="Pet preview" style={{ marginTop: '12px', width: '90px', height: '90px', borderRadius: '14px', objectFit: 'cover', border: '2px solid rgba(129, 140, 248, 0.6)' }} />
                            )}
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>Pet Name</label>
                            <input type="text" className="add-pet-input" style={{ width: '100%', marginTop: '5px' }} value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>Species / Type</label>
                            <input type="text" className="add-pet-input" style={{ width: '100%', marginTop: '5px' }} placeholder="e.g., Cat, Dog, Bird" value={species} onChange={(e) => setSpecies(e.target.value)} required />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>Age (Optional)</label>
                            <input type="number" className="add-pet-input" style={{ width: '100%', marginTop: '5px' }} value={age} onChange={(e) => setAge(e.target.value)} />
                        </div>
                        <button type="submit" className="btn-primary" disabled={saving} style={{ width: '100%', marginTop: '10px', cursor: 'pointer' }}>
                            {saving ? 'Saving...' : 'Save Pet'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default AddPet;
