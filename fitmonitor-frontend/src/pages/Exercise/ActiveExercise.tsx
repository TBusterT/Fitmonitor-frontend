import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiData } from '../../api/client';
import { mapExercise } from '../../api/mappers';
import ActiveExerciseDetail from '../../components/cards/Exercise/ActiveExerciseDetail';
import '../../styles/exercise/ActiveExercise.css';
import type { Exercise } from '../../types';

const ActiveExercise: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [exercise, setExercise] = useState<Exercise | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchExercise = async () => {
            if (!id) return;
            try {
                const data = await apiData<any>(`/exercises/${id}`);
                setExercise(mapExercise(data));
            } catch (error) {
                console.error('Помилка завантаження вправи:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchExercise();
    }, [id]);

    if (loading) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent-blue)' }}><h2>Завантажуємо техніку виконання... 📚</h2></div>;

    if (!exercise) {
        return (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <h2>Вправу не знайдено 🕵️‍♂️</h2>
                <button className="btn-small" onClick={() => navigate('/exercises')}>Повернутися до гіда</button>
            </div>
        );
    }

    return <ActiveExerciseDetail exercise={exercise} />;
};

export default ActiveExercise;
