import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMealPlanById } from '../../data/mealPlans';
import { useAuth } from '../../contexts/AuthContext';
import ActivePlanDetail from '../../components/cards/Recipe/ActivePlanDetail';
import '../../styles/recipe/ActivePlan.css';
import type { MealPlan } from '../../types';

const ACTIVE_PLAN_KEY = 'fitmonitor_active_meal_plan';

const ActivePlan: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [plan, setPlan] = useState<MealPlan | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isActivating, setIsActivating] = useState<boolean>(false);

    useEffect(() => {
        const fetchPlan = async () => {
            if (!id) {
                setError('ID плану не вказано');
                setLoading(false);
                return;
            }

            try {
                const found = await fetchMealPlanById(id);
                if (found) setPlan(found);
                else setError('План харчування не знайдено');
            } catch (error) {
                console.error('Помилка завантаження плану харчування:', error);
                setError(error instanceof Error ? error.message : 'План харчування не знайдено');
            } finally {
                setLoading(false);
            }
        };

        fetchPlan();
    }, [id]);

    const handleActivatePlan = async () => {
        if (!plan) return;
        if (!currentUser) {
            alert('Будь ласка, увійдіть в акаунт, щоб активувати план.');
            return;
        }
        setIsActivating(true);
        try {
            localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(plan));
            alert(`✅ План "${plan.title}" активовано! Сторінка раціону тепер сформує меню на основі плану з бази даних.`);
            navigate('/diet');
        } finally {
            setIsActivating(false);
        }
    };

    if (loading) return <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--accent-green)' }}><h2>Готуємо меню... ⏳</h2></div>;

    if (error || !plan) {
        return (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', maxWidth: '620px', margin: '0 auto' }}>
                <h2 style={{ marginBottom: '1rem' }}>{error || 'План харчування не знайдено'} 🕵️‍♂️</h2>
                <button onClick={() => navigate('/recipes')} style={{ padding: '12px 24px', background: 'transparent', color: 'var(--accent-blue)', border: '1px solid var(--accent-blue)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>← Повернутися до рецептів</button>
            </div>
        );
    }

    return (
        <div>
            {isActivating && <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'var(--accent-green)', color: '#000', borderRadius: '10px', marginBottom: '1rem', fontWeight: 'bold' }}>⚙️ Застосовуємо план харчування...</div>}
            <ActivePlanDetail plan={plan} onActivatePlan={handleActivatePlan} />
        </div>
    );
};

export default ActivePlan;
