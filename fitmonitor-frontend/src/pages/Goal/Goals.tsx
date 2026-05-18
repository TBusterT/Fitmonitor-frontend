import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../../styles/goal/goals.css';
import { apiData, apiPost, type ApiEnvelope } from '../../api/client';
import { mapGoal } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import GoalCard from '../../components/cards/Goal/GoalCard.tsx';
import type { Goal } from '../../types';

const Goals: React.FC = () => {
    const { currentUser } = useAuth();
    const [searchParams] = useSearchParams();
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [newType, setNewType] = useState('weight');
    const [newDesc, setNewDesc] = useState('');
    const [newTarget, setNewTarget] = useState('');
    const [newDeadline, setNewDeadline] = useState('');
    const [newImage, setNewImage] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const filterStatus = searchParams.get('status') || 'all';

    const loadGoals = async () => {
        try {
            const data = await apiData<any[]>('/goals');
            setGoals(data.map(mapGoal));
        } catch (error) {
            console.error('Помилка завантаження цілей:', error);
            setError(error instanceof Error ? error.message : 'Не вдалося завантажити цілі');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadGoals();
    }, []);

    const handleCreateGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);

        let title = '';
        let unit = '';
        switch (newType) {
            case 'weight': title = 'Схуднути / Вага'; unit = 'кг'; break;
            case 'muscle': title = "Набрати м'язи"; unit = 'кг'; break;
            case 'steps': title = 'Кроки на день'; unit = 'кроків'; break;
            case 'calories': title = 'Калорії на день'; unit = 'ккал'; break;
            case 'workouts': title = 'Кількість тренувань'; unit = 'занять'; break;
            default: title = 'Нова ціль'; unit = '';
        }

        try {
            const payload = await apiPost<ApiEnvelope<any>>('/goals', {
                type: newType,
                title,
                description: newDesc,
                current: 0,
                target: Number(newTarget),
                unit,
                deadline: newDeadline,
                status: 'active',
                image: newImage || 'https://images.pexels.com/photos/1552249/pexels-photo-1552249.jpeg',
            });

            if (payload.data) setGoals(prev => [mapGoal(payload.data), ...prev]);
            setNewDesc('');
            setNewTarget('');
            setNewDeadline('');
            setNewImage('');
            alert('✅ Ціль успішно створена через API!');
        } catch (error) {
            console.error('Помилка при створенні цілі:', error);
            alert(error instanceof Error ? error.message : 'Не вдалося створити ціль.');
        } finally {
            setIsCreating(false);
        }
    };

    const filteredGoals = goals.filter(goal => {
        if (filterStatus === 'all') return true;
        return goal.status === filterStatus;
    });

    return (
        <div className="goals-page">
            <header>
                <h1>Цілі та мотивація</h1>
                <div className="user-profile"><span>Привіт, {currentUser?.email || 'Спортсмен'}! 🎯</span><div className="avatar"></div></div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}><h2>Шукаємо ваші цілі... ⏳</h2></div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : (
                <>
                    <div className="goals-overview">
                        <div className="section-title"><h2>Ваші цілі</h2></div>
                        {goals.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px', marginBottom: '2rem' }}>
                                <h2>У вас ще немає цілей 📉</h2>
                                <p style={{ color: 'var(--text-muted)' }}>Створіть першу ціль нижче. Вона збережеться в PostgreSQL.</p>
                            </div>
                        ) : (
                            <div className="goals-grid">
                                {filteredGoals.length === 0 ? (
                                    <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>За вашим фільтром немає цілей.</p>
                                ) : filteredGoals.map(goal => <GoalCard key={goal.id} goal={goal} />)}
                            </div>
                        )}
                    </div>

                    <div className="set-new-goal">
                        <div className="section-title"><h2>Встановити нову ціль</h2></div>
                        <form className="goal-form" onSubmit={handleCreateGoal}>
                            <div className="form-group">
                                <label>Категорія:</label>
                                <select required value={newType} onChange={(e) => setNewType(e.target.value)} disabled={isCreating}>
                                    <option value="weight">Вага / Схуднення</option>
                                    <option value="muscle">М'язи</option>
                                    <option value="steps">Кроки</option>
                                    <option value="calories">Калорії</option>
                                    <option value="workouts">Тренування</option>
                                </select>
                            </div>
                            <div className="form-group full-width">
                                <label>Опис цілі:</label>
                                <textarea placeholder="Наприклад: знизити вагу до 75 кг" required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} disabled={isCreating} />
                            </div>
                            <div className="form-group">
                                <label>Цільове значення:</label>
                                <input type="number" placeholder="Наприклад: 5 або 10000" required value={newTarget} onChange={(e) => setNewTarget(e.target.value)} disabled={isCreating} />
                            </div>
                            <div className="form-group">
                                <label>Дедлайн:</label>
                                <input type="date" required value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} disabled={isCreating} />
                            </div>
                            <div className="form-group full-width">
                                <label>Фото цілі (URL):</label>
                                <input type="url" placeholder="https://images.pexels.com/..." value={newImage} onChange={(e) => setNewImage(e.target.value)} disabled={isCreating} />
                                <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>Залиште пустим, щоб використати стандартне фото.</small>
                            </div>
                            <button type="submit" className="btn-set-goal" disabled={isCreating}>{isCreating ? 'Створення...' : 'Створити ціль'}</button>
                        </form>
                    </div>
                </>
            )}
        </div>
    );
};

export default Goals;
