import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiData, apiPatch, apiPost, type ApiEnvelope } from '../../api/client';
import { fallbackImage, mapTraining } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import ActiveTrainingDetail from '../../components/cards/Training/ActiveTrainingDetail';
import '../../styles/training/ActiveTraining.css';
import type { TrainingPlan, WorkoutDetail } from '../../types';

const ActiveTraining: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const [training, setTraining] = useState<TrainingPlan | null>(null);
    const [rawTraining, setRawTraining] = useState<any | null>(null);
    const [details, setDetails] = useState<WorkoutDetail | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [seconds, setSeconds] = useState(0);
    const [isRunning, setIsRunning] = useState(true);
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        const fetchTrainingAndDetails = async () => {
            if (!id) return;

            try {
                const item = await apiData<any>(`/trainings/${id}`);
                setRawTraining(item);
                setTraining(mapTraining(item));

                const exercises = item.trainingExercises?.map((row: any) => row.exercise?.title).filter(Boolean) || [];
                const tips = item.trainingExercises?.flatMap((row: any) => row.exercise?.mistakes || []).slice(0, 5) || [];

                setDetails({
                    video: 'https://www.w3schools.com/html/mov_bbb.mp4',
                    fullDescription: `${item.description || 'Опис тренування'}${exercises.length ? `\n\nВправи: ${exercises.join(', ')}.` : ''}`,
                    tips: tips.length ? tips : ['Слідкуйте за технікою', 'Дихайте рівномірно', 'Не забувайте про розминку'],
                });
            } catch (error) {
                console.error('Помилка завантаження активного тренування:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTrainingAndDetails();
    }, [id]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = window.setInterval(() => {
                setSeconds((prev) => prev + 1);
            }, 1000);
        } else if (intervalRef.current) {
            window.clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        return () => {
            if (intervalRef.current) window.clearInterval(intervalRef.current);
        };
    }, [isRunning]);

    const formatTime = (secs: number): string => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const togglePause = () => setIsRunning(!isRunning);

    const finishWorkout = async () => {
        if (!window.confirm('Завершити тренування і зберегти результат у PostgreSQL?')) return;

        if (!currentUser || !training || !rawTraining) {
            alert('Помилка: не знайдено користувача або дані тренування.');
            navigate('/training');
            return;
        }

        setIsSaving(true);
        setIsRunning(false);

        try {
            const caloriesBurned = parseInt(training.calories.toString().replace(/\D/g, ''), 10) || rawTraining.calories || 0;
            const minutesSpent = Math.max(1, Math.ceil(seconds / 60));

            const created = await apiPost<ApiEnvelope<any>>('/active-workouts', {
                trainingId: Number(id),
                typeId: rawTraining.typeId,
                title: training.title,
                status: 'ACTIVE',
                startedAt: new Date(Date.now() - seconds * 1000).toISOString(),
                durationMinutes: minutesSpent,
                caloriesBurned,
                notes: 'Створено з фронтенду після завершення тренування',
            });

            const workoutId = created.data?.id;
            if (!workoutId) throw new Error('Бекенд не повернув id активного тренування');

            await apiPatch<ApiEnvelope<any>>(`/active-workouts/${workoutId}/finish`, {
                durationMinutes: minutesSpent,
                caloriesBurned,
            });

            alert(`🎉 Тренування завершено! Спалено: ${caloriesBurned} ккал. Дані збережено через Express API.`);
            navigate('/progress');
        } catch (error) {
            console.error('Помилка збереження результатів:', error);
            alert(error instanceof Error ? error.message : 'Не вдалося зберегти прогрес у базу даних.');
            navigate('/training');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent-blue)' }}>
                <h2>Підготовка залу... ⏳</h2>
            </div>
        );
    }

    if (!training) {
        return (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <h2>Тренування не знайдено</h2>
                <button className="btn-small" onClick={() => navigate('/training')}>Повернутися до тренувань</button>
            </div>
        );
    }

    return isSaving ? (
        <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--accent-green)' }}>
            <h2>💾 Зберігаємо ваші досягнення в PostgreSQL...</h2>
        </div>
    ) : (
        <ActiveTrainingDetail
            training={{ ...training, image: training.image || fallbackImage }}
            details={details!}
            seconds={seconds}
            isRunning={isRunning}
            onTogglePause={togglePause}
            onFinishWorkout={finishWorkout}
            formatTime={formatTime}
        />
    );
};

export default ActiveTraining;
