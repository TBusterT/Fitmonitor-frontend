import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiData } from '../../api/client';
import { mapTraining } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import TrainingCard from '../../components/cards/Training/TrainingCard.tsx';
import '../../styles/training/training.css';
import type { TrainingPlan } from '../../types';

const Training: React.FC = () => {
    const { currentUser } = useAuth();
    const [searchParams] = useSearchParams();
    const [trainings, setTrainings] = useState<TrainingPlan[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTrainings = async () => {
            try {
                const data = await apiData<any[]>('/trainings');
                setTrainings(data.map(mapTraining));
            } catch (error) {
                console.error('Помилка завантаження тренувань:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити тренування');
            } finally {
                setLoading(false);
            }
        };

        fetchTrainings();
    }, []);

    const category = searchParams.get('category') || 'Усі';
    const difficulty = searchParams.get('difficulty') || 'all';
    const duration = searchParams.get('duration') || 'all';
    const caloriesLimit = searchParams.get('calories') || 'all';

    const filteredTrainings = trainings.filter((t) => {
        const matchCategory = category === 'Усі' || t.category === category;
        const matchDifficulty = difficulty === 'all' || t.badge === difficulty;
        const tDuration = parseInt(t.duration.toString(), 10) || 0;
        const tCalories = parseInt(t.calories.toString(), 10) || 0;

        let matchDuration = true;
        if (duration === 'short') matchDuration = tDuration <= 20;
        else if (duration === 'medium') matchDuration = tDuration > 20 && tDuration <= 40;
        else if (duration === 'long') matchDuration = tDuration > 40;

        let matchCalories = true;
        if (caloriesLimit === 'low') matchCalories = tCalories <= 200;
        else if (caloriesLimit === 'medium') matchCalories = tCalories > 200 && tCalories <= 400;
        else if (caloriesLimit === 'high') matchCalories = tCalories > 400;

        return matchCategory && matchDifficulty && matchDuration && matchCalories;
    });

    return (
        <div className="training-page">
            <header>
                <h1>Тренування</h1>
                <div className="user-profile">
                    <span>Привіт, {currentUser?.email || 'Спортсмен'}! 🔥</span>
                    <div className="avatar"></div>
                </div>
            </header>

            <main className="page-main-content" style={{ padding: 0 }}>
                <div className="section-title">
                    <h2>Доступні програми з PostgreSQL</h2>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}>
                        <h3>Завантаження тренувань з API... ⏳</h3>
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
                ) : (
                    <div className="training-grid">
                        {filteredTrainings.length === 0 ? (
                            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                                За вашими фільтрами нічого не знайдено 🕵️‍♂️
                            </p>
                        ) : (
                            filteredTrainings.map((training) => (
                                <TrainingCard key={training.id} training={training} />
                            ))
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Training;
