import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/dashboard/dashboard.css';
import DashboardWidget from '../../components/cards/Dashboard/DashboardWidget.tsx';
import TrainingCard from '../../components/cards/Training/TrainingCard.tsx';
import { apiData } from '../../api/client';
import { mapTraining } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import type { DashboardData, TrainingPlan } from '../../types';

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [dashData, setDashData] = useState<DashboardData | null>(null);
    const [recommended, setRecommended] = useState<TrainingPlan[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [progress, trainings] = await Promise.all([
                    apiData<any>('/progress'),
                    apiData<any[]>('/trainings'),
                ]);

                const stats = progress.overall || {};
                setDashData({
                    streak: Number(stats.streak || 0),
                    user: { name: currentUser?.name || 'Спортсмен', streak: Number(stats.streak || 0) },
                    widgets: {
                        steps: { current: Number(stats.steps || 0), target: 10000 },
                        calories: { current: Number(stats.calories || 0), target: 2500 },
                        activeTime: { current: Number(stats.activeMinutes || 0), target: 150 },
                        water: { current: 1.5, target: 2.5 },
                    },
                });
                setRecommended(trainings.slice(0, 3).map(mapTraining));
            } catch (error) {
                console.error('Помилка завантаження дашборду:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити дашборд');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [currentUser]);

    const calcProgress = (current: number, target: number): number => Math.min((current / target) * 100, 100);

    return (
        <div className="dashboard-page">
            <header>
                <h1>Огляд активності</h1>
                <div className="user-profile">
                    <span>Привіт, {currentUser?.email || 'Спортсмен'}! 🔥 {dashData?.streak || 0} днів серії</span>
                    <div className="avatar"></div>
                </div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}>
                    <h2>Завантажуємо вашу панель з API... ⏳</h2>
                </div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : (
                <>
                    {dashData && dashData.widgets && (
                        <div className="dashboard-widgets">
                            <DashboardWidget title="Кроки" current={dashData.widgets.steps.current.toLocaleString()} total={`/ ${dashData.widgets.steps.target.toLocaleString()}`} progress={calcProgress(dashData.widgets.steps.current, dashData.widgets.steps.target)} color="var(--accent-green)" />
                            <DashboardWidget title="Калорії (Спалено)" current={dashData.widgets.calories.current} total={`/ ${dashData.widgets.calories.target} ккал`} progress={calcProgress(dashData.widgets.calories.current, dashData.widgets.calories.target)} color="#ff4757" />
                            <DashboardWidget title="Активний час" current={dashData.widgets.activeTime.current} total={`/ ${dashData.widgets.activeTime.target} хв`} progress={calcProgress(dashData.widgets.activeTime.current, dashData.widgets.activeTime.target)} color="var(--accent-blue)" />
                            <DashboardWidget title="Вода" current={dashData.widgets.water.current} total={`/ ${dashData.widgets.water.target} л`} progress={calcProgress(dashData.widgets.water.current, dashData.widgets.water.target)} color="#00a8ff" />
                        </div>
                    )}

                    <div className="section-title">
                        <h2>Рекомендовані на сьогодні</h2>
                        <button className="btn-small" onClick={() => navigate('/training')}>Дивитись усі</button>
                    </div>

                    {recommended.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px' }}>
                            <p style={{ color: 'var(--text-muted)' }}>У базі немає тренувань. Запустіть seed бекенду.</p>
                        </div>
                    ) : (
                        <div className="training-grid">
                            {recommended.map((training) => <TrainingCard key={training.id} training={training} />)}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Dashboard;
