import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ApiError } from '../../api/client';

const Auth: React.FC = () => {
    const navigate = useNavigate();
    const { currentUser, login, register, logout } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('taras@example.com');
    const [password, setPassword] = useState('password123');
    const [isLogin, setIsLogin] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setIsSubmitting(true);

        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await register(email, password, name);
            }
            navigate('/');
        } catch (error: unknown) {
            if (error instanceof ApiError) {
                setErrorMsg(error.message);
            } else if (error instanceof Error) {
                setErrorMsg(error.message);
            } else {
                setErrorMsg('Сталася помилка під час авторизації.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/auth');
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '24px',
                boxSizing: 'border-box',
                flex: '1 1 100%',
            }}
        >
            <div
                style={{
                    backgroundColor: 'var(--bg-panel)',
                    padding: '2.5rem',
                    borderRadius: '20px',
                    border: '1px solid var(--border-color)',
                    width: '100%',
                    maxWidth: '400px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                    boxSizing: 'border-box',
                }}
            >
                <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.8rem' }}>
                    {currentUser ? 'Мій Профіль' : isLogin ? 'Вхід у FitMonitor' : 'Реєстрація'}
                </h2>

                {currentUser ? (
                    <div style={{ textAlign: 'center' }}>
                        <div
                            style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--accent-blue)',
                                margin: '0 auto 1rem',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: '2rem',
                            }}
                        >
                            👤
                        </div>

                        <p style={{ color: 'var(--text-muted)', marginBottom: '5px' }}>Ви увійшли як:</p>
                        <p style={{ fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '0.4rem' }}>
                            {currentUser.name}
                        </p>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            {currentUser.email}
                        </p>

                        <button
                            onClick={() => navigate('/')}
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '10px',
                                backgroundColor: 'var(--accent-green)',
                                color: 'var(--bg-dark)',
                                border: 'none',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                marginBottom: '12px',
                            }}
                        >
                            Перейти в кабінет
                        </button>

                        <button
                            onClick={handleLogout}
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '10px',
                                backgroundColor: 'transparent',
                                color: '#ff4757',
                                border: '1px solid #ff4757',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                            }}
                        >
                            Вийти з акаунту
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {!isLogin && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Імʼя</label>
                                <input
                                    type="text"
                                    placeholder="Тарас Цюпак"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    style={{ padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-main)', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                                />
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email</label>
                            <input
                                type="email"
                                placeholder="ваша@пошта.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={{ padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-main)', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Пароль</label>
                            <input
                                type="password"
                                placeholder="Мінімум 6 символів"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                                style={{ padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-main)', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                            />
                        </div>

                        {errorMsg && (
                            <div style={{ color: '#ff4757', fontSize: '0.9rem', textAlign: 'center', backgroundColor: 'rgba(255, 71, 87, 0.1)', padding: '10px', borderRadius: '8px' }}>
                                {errorMsg}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{ marginTop: '10px', padding: '14px', borderRadius: '10px', backgroundColor: 'var(--accent-green)', color: 'var(--bg-dark)', border: 'none', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', opacity: isSubmitting ? 0.7 : 1 }}
                        >
                            {isSubmitting ? 'Зачекайте...' : isLogin ? 'Увійти' : 'Створити акаунт'}
                        </button>

                        <p
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setErrorMsg(null);
                            }}
                            style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.95rem', color: 'var(--text-muted)', cursor: 'pointer' }}
                        >
                            {isLogin ? 'Немає акаунту? ' : 'Вже є акаунт? '}
                            <span style={{ color: 'var(--accent-blue)', fontWeight: 'bold' }}>
                                {isLogin ? 'Зареєструйтесь' : 'Увійдіть'}
                            </span>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Auth;
