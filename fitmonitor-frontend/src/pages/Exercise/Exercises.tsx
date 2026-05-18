import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../../styles/exercise/exercises.css';
import { apiData } from '../../api/client';
import { mapExercise } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import ExerciseCard from '../../components/cards/Exercise/ExerciseCard.tsx';
import type { Exercise } from '../../types';

const Exercises: React.FC = () => {
    const { currentUser } = useAuth();
    const [searchParams] = useSearchParams();
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [muscleFilter, setMuscleFilter] = useState('Усі');

    useEffect(() => {
        const fetchExercises = async () => {
            try {
                const data = await apiData<any[]>('/exercises');
                setExercises(data.map(mapExercise));
            } catch (error) {
                console.error('Помилка завантаження вправ:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити вправи');
            } finally {
                setLoading(false);
            }
        };

        fetchExercises();
    }, []);

    const equipmentFilter = searchParams.get('equipment') || 'Усі';
    const difficultyFilter = searchParams.get('exDifficulty') || 'Усі';
    const uniqueMuscles = ['Усі', ...Array.from(new Set(exercises.map(ex => ex.muscle)))];

    const filteredExercises = exercises.filter(ex => {
        const matchSearch = ex.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchMuscle = muscleFilter === 'Усі' || ex.muscle === muscleFilter;
        const matchEquipment = equipmentFilter === 'Усі' || ex.equipment.includes(equipmentFilter);
        const matchDifficulty = difficultyFilter === 'Усі' || ex.difficulty === difficultyFilter;
        return matchSearch && matchMuscle && matchEquipment && matchDifficulty;
    });

    return (
        <div className="exercises-page">
            <header>
                <h1>Гід по вправам</h1>
                <div className="user-profile">
                    <span>Привіт, {currentUser?.email || 'Спортсмен'}! 💪</span>
                    <div className="avatar"></div>
                </div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}><h2>Завантажуємо вправи з API... ⏳</h2></div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : exercises.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px', marginBottom: '2rem' }}>
                    <h2>Довідник вправ порожній 🏋️‍♂️</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Запустіть seed у бекенді, щоб створити вправи у PostgreSQL.</p>
                </div>
            ) : (
                <>
                    <div className="exercises-header">
                        <div className="search-bar">
                            <input type="text" placeholder="🔍 Пошук вправи..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        </div>
                        <div className="filters">
                            {uniqueMuscles.map(muscle => (
                                <button key={muscle} className={`btn-filter ${muscleFilter === muscle ? 'active' : ''}`} onClick={() => setMuscleFilter(muscle)}>
                                    {muscle}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="exercises-grid">
                        {filteredExercises.length === 0 ? (
                            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Вправ за цими критеріями не знайдено 🕵️‍♂️</p>
                        ) : filteredExercises.map(ex => <ExerciseCard key={ex.id} exercise={ex} />)}
                    </div>
                </>
            )}
        </div>
    );
};

export default Exercises;
