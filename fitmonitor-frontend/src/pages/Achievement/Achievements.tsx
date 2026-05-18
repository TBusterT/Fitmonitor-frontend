import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../../styles/achievement/achievements.css';
import { apiData } from '../../api/client';
import { mapAchievement } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import AchievementCard from '../../components/cards/Achievement/AchievementCard.tsx';
import type { Achievement } from '../../types';

const Achievements: React.FC = () => {
    const { currentUser } = useAuth();
    const [searchParams] = useSearchParams();
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const filterStatus = searchParams.get('status') || 'all';

    useEffect(() => {
        const fetchAchievements = async () => {
            try {
                const data = await apiData<any[]>('/achievements');
                setAchievements(data.map(mapAchievement));
            } catch (error) {
                console.error('Помилка завантаження досягнень:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити досягнення');
            } finally {
                setLoading(false);
            }
        };

        fetchAchievements();
    }, []);

    const totalCount = achievements.length;
    const unlockedCount = achievements.filter(ach => ach.isUnlocked).length;
    const totalPoints = achievements.filter(ach => ach.isUnlocked).reduce((sum, ach) => sum + ach.points, 0);
    const currentLevel = Math.floor(totalPoints / 300) + 1;

    const filteredAchievements = achievements.filter(ach => {
        if (filterStatus === 'all') return true;
        if (filterStatus === 'unlocked') return ach.isUnlocked;
        if (filterStatus === 'locked') return !ach.isUnlocked;
        return true;
    });

    return (
        <div className="achievements-page">
            <header>
                <h1>Мої досягнення</h1>
                <div className="user-profile"><span>Привіт, {currentUser?.email || 'Чемпіон'}! 🏆</span><div className="avatar"></div></div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}><h2>Підраховуємо бали... ⏳</h2></div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : achievements.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px', marginBottom: '2rem' }}>
                    <h2>Досягнення не знайдені 🏅</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Запустіть seed бекенду.</p>
                </div>
            ) : (
                <>
                    <div className="achievements-stats">
                        <h2>Ваш профіль</h2>
                        <div className="stats-grid">
                            <div className="stat-card"><h3>Розблоковано</h3><div className="stat-value" id="stat-unlocked">{unlockedCount}</div><div className="stat-detail">З {totalCount} можливих</div></div>
                            <div className="stat-card"><h3>Бали</h3><div className="stat-value" id="stat-points">{totalPoints}</div><div className="stat-detail">Загальні бали</div></div>
                            <div className="stat-card"><h3>Рівень</h3><div className="stat-value" id="stat-level">{currentLevel}</div><div className="stat-detail">Поточний рівень</div></div>
                        </div>
                    </div>

                    <div className="achievements-overview">
                        <h2>Досягнення</h2>
                        <div className="achievements-grid">
                            {filteredAchievements.length === 0 ? (
                                <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>За вашим фільтром нічого не знайдено.</p>
                            ) : filteredAchievements.map(ach => <AchievementCard key={ach.id} achievement={ach} />)}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Achievements;
