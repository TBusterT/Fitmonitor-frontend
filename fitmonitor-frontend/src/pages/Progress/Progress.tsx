import React, { useState, useEffect } from 'react';
import '../../styles/progress/progress.css';
import { apiData } from '../../api/client';
import { mapHistoryItem } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import SimpleBarChart from '../../components/cards/Progress/SimpleBarChart.tsx';
import TrainingHistoryCard from '../../components/cards/Progress/TrainingHistoryCard.tsx';
import type { ProgressDataStructure } from '../../types';

type ActiveWorkoutGroup = {
    typeId: number;
    typeName: string;
    count: number;
    totalCalories: number;
    totalMinutes: number;
    workouts: any[];
};

const Progress: React.FC = () => {
    const { currentUser } = useAuth();
    const [data, setData] = useState<ProgressDataStructure | null>(null);
    const [activeGroups, setActiveGroups] = useState<ActiveWorkoutGroup[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const [progress, grouped] = await Promise.all([
                    apiData<any>('/progress'),
                    apiData<ActiveWorkoutGroup[]>('/active-workouts/grouped'),
                ]);

                const history = (progress.history || []).map(mapHistoryItem);
                const caloriesChart = history.slice(0, 7).reverse().map((item: any) => item.calories || 0);
                const stepsBase = Number(progress.overall?.steps || 0);

                setData({
                    overall: {
                        workouts: Number(progress.overall?.workouts || 0),
                        calories: Number(progress.overall?.calories || 0),
                        steps: stepsBase,
                        streak: Number(progress.overall?.streak || 0),
                    },
                    charts: {
                        stepsWeekly: [0.45, 0.58, 0.73, 0.66, 0.82, 0.91, 1].map((k) => Math.round((stepsBase || 9000) * k)),
                        caloriesMonthly: caloriesChart.length ? caloriesChart : [120, 180, 240, 160, 300, 220, 350],
                    },
                    history,
                });
                setActiveGroups(grouped);
            } catch (error) {
                console.error('Помилка завантаження прогресу:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити прогрес');
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    return (
        <div className="progress-page">
            <header>
                <h1>Мій прогрес</h1>
                <div className="user-profile">
                    <span>Привіт, {currentUser?.email || 'Чемпіон'}! 📈</span>
                    <div className="avatar"></div>
                </div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}>
                    <h2>Рахуємо вашу статистику через API... ⏳</h2>
                </div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : !data ? (
                <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px', marginBottom: '2rem' }}>
                    <h2>Дані прогресу не знайдені 📊</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Перевірте, чи запущений бекенд і виконаний seed.</p>
                </div>
            ) : (
                <>
                    <div className="progress-overview">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <h3>Всього тренувань</h3>
                                <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{data.overall.workouts}</div>
                                <div className="stat-detail">З PostgreSQL</div>
                            </div>
                            <div className="stat-card">
                                <h3>Спалено калорій</h3>
                                <div className="stat-value" style={{ color: '#ff4757' }}>{data.overall.calories.toLocaleString()} <span>ккал</span></div>
                                <div className="stat-detail">Загалом</div>
                            </div>
                            <div className="stat-card">
                                <h3>Кроки</h3>
                                <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>{data.overall.steps.toLocaleString()}</div>
                                <div className="stat-detail">Загальна кількість</div>
                            </div>
                            <div className="stat-card">
                                <h3>Серія днів</h3>
                                <div className="stat-value" style={{ color: '#ffcc00' }}>{data.overall.streak} <span>днів</span></div>
                                <div className="stat-detail">Поточна</div>
                            </div>
                        </div>
                    </div>

                    <div className="section-title"><h2>Активні тренування за типами</h2></div>
                    <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                        {activeGroups.length === 0 ? (
                            <div className="stat-card" style={{ gridColumn: '1/-1' }}>
                                <h3>Активних тренувань немає</h3>
                                <div className="stat-detail">Після seed тут будуть ACTIVE / PLANNED тренування.</div>
                            </div>
                        ) : activeGroups.map(group => (
                            <div className="stat-card" key={group.typeId}>
                                <h3>{group.typeName}</h3>
                                <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>{group.count}</div>
                                <div className="stat-detail">{group.totalMinutes} хв • {group.totalCalories} ккал</div>
                            </div>
                        ))}
                    </div>

                    <div className="section-title"><h2>Аналітика</h2></div>
                    <div className="charts-grid">
                        <SimpleBarChart data={data.charts.stepsWeekly} color="var(--accent-blue)" label="Кроки (Останні 7 днів)" />
                        <SimpleBarChart data={data.charts.caloriesMonthly} color="#ff4757" label="Калорії (Останні тренування)" />
                    </div>

                    <div className="section-title"><h2>Історія тренувань</h2></div>
                    <div className="history-filters">
                        <button className="btn-filter active">Всі</button>
                        <button className="btn-filter">За тиждень</button>
                        <button className="btn-filter">За місяць</button>
                    </div>
                    <div className="training-list">
                        {data.history.length === 0 ? (
                            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Історія поки порожня. Завершіть тренування, щоб додати запис.</p>
                        ) : (
                            data.history.map(item => <TrainingHistoryCard key={item.id} item={item} />)
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default Progress;
