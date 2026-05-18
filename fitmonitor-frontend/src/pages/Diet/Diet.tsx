import React, { useState, useEffect } from 'react';
import '../../styles/diet/diet.css';
import { apiData, apiPost, type ApiEnvelope } from '../../api/client';
import { mapRecipe, recipeToMeal } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import DietOverviewWidget from '../../components/cards/Diet/DietOverviewWidget.tsx';
import MealItemCard from '../../components/cards/Diet/MealItemCard.tsx';
import TrackedItemCard from '../../components/cards/Diet/TrackedItemCard.tsx';
import type { DietDataStructure, Recipe, TrackedItem } from '../../types';

const ACTIVE_PLAN_KEY = 'fitmonitor_active_meal_plan';

const buildDietData = (entries: any[], recipes: Recipe[]): DietDataStructure => {
    const tracked: TrackedItem[] = entries.map(entry => ({
        name: entry.name,
        calories: Number(entry.calories || 0),
        protein: Number(entry.protein || 0),
        fat: Number(entry.fat || 0),
        carbs: Number(entry.carbs || 0),
    }));

    const totals = tracked.reduce((acc, item) => ({
        calories: acc.calories + Number(item.calories || 0),
        protein: acc.protein + Number(item.protein || 0),
        fat: acc.fat + Number(item.fat || 0),
        carbs: acc.carbs + Number(item.carbs || 0),
    }), { calories: 0, protein: 0, fat: 0, carbs: 0 });

    const activePlanRaw = localStorage.getItem(ACTIVE_PLAN_KEY);
    const activePlan = activePlanRaw ? JSON.parse(activePlanRaw) : null;

    const dailyPlan = activePlan?.schedule?.[0]?.meals?.map((meal: any) => ({
        mealType: meal.type,
        items: [{
            title: meal.name,
            image: activePlan.image,
            calories: Number(meal.kcal || 0),
            macros: 'БЖВ залежить від порції',
            description: `Страва з активованого плану “${activePlan.title}”.`,
        }],
    })) || [
        { mealType: 'Рекомендовані страви', items: recipes.slice(0, 4).map(recipeToMeal) },
    ];

    return {
        overview: [
            { title: 'Калорії', current: Math.round(totals.calories), max: Number(activePlan?.calories?.replace(/\D/g, '') || 2000), unit: 'ккал', color: 'var(--accent-blue)' },
            { title: 'Білки', current: Math.round(totals.protein), max: Number(activePlan?.protein?.replace(/\D/g, '') || 120), unit: 'г', color: '#ffcc00' },
            { title: 'Жири', current: Math.round(totals.fat), max: Number(activePlan?.fat?.replace(/\D/g, '') || 70), unit: 'г', color: '#ff6600' },
            { title: 'Вуглеводи', current: Math.round(totals.carbs), max: Number(activePlan?.carbs?.replace(/\D/g, '') || 250), unit: 'г', color: 'var(--accent-green)' },
        ],
        dailyPlan,
        tracked,
    };
};

const Diet: React.FC = () => {
    const { currentUser } = useAuth();
    const [dietData, setDietData] = useState<DietDataStructure | null>(null);
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [trackName, setTrackName] = useState('');
    const [trackCalories, setTrackCalories] = useState('');
    const [trackProtein, setTrackProtein] = useState('');
    const [trackFat, setTrackFat] = useState('');
    const [trackCarbs, setTrackCarbs] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDietData = async () => {
        try {
            const [entries, rawRecipes] = await Promise.all([
                apiData<any[]>('/diet-entries'),
                apiData<any[]>('/recipes'),
            ]);

            const mappedRecipes = rawRecipes.map(mapRecipe);
            setRecipes(mappedRecipes);
            setDietData(buildDietData(entries, mappedRecipes));
        } catch (error) {
            console.error('Помилка завантаження раціону:', error);
            setError(error instanceof Error ? error.message : 'Не вдалося завантажити раціон');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDietData();
    }, []);

    const handleAddFood = async (
        name: string,
        calories: number,
        protein: number = 0,
        fat: number = 0,
        carbs: number = 0
    ) => {
        if (!name.trim() || !calories || calories <= 0) return;

        setIsUpdating(true);

        try {
            const payload = await apiPost<ApiEnvelope<any>>('/diet-entries', {
                name: name.trim(),
                calories,
                protein,
                fat,
                carbs,
                mealType: 'Додано вручну',
            });

            const newItem: TrackedItem = {
                name: payload.data?.name || name.trim(),
                calories,
                protein,
                fat,
                carbs,
            };

            setDietData(prev => prev ? buildDietData([
                ...prev.tracked.map(item => ({ ...item })),
                newItem,
            ], recipes) : null);

            setTrackName('');
            setTrackCalories('');
            setTrackProtein('');
            setTrackFat('');
            setTrackCarbs('');
        } catch (error) {
            console.error('Помилка додавання їжі:', error);
            alert(error instanceof Error ? error.message : 'Не вдалося додати страву.');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleSubmitFood = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        handleAddFood(
            trackName,
            Number(trackCalories),
            Number(trackProtein || 0),
            Number(trackFat || 0),
            Number(trackCarbs || 0),
        );
    };

    return (
        <div className="diet-page">
            <header>
                <h1>Раціон</h1>
                <div className="user-profile">
                    <span>Привіт, {currentUser?.email || 'Спортсмен'}! 🍏</span>
                    <div className="avatar"></div>
                </div>
            </header>

            {loading ? (
                <div className="diet-state diet-state--loading">
                    <h2>Аналізуємо меню... ⏳</h2>
                </div>
            ) : error ? (
                <div className="diet-state diet-state--error">{error}</div>
            ) : !dietData ? (
                <div className="diet-state diet-state--empty">
                    <h2>Раціон не завантажено 🍽️</h2>
                </div>
            ) : (
                <>
                    <div className="diet-overview">
                        <div className="section-title">
                            <h2>Огляд харчування сьогодні</h2>
                        </div>

                        <div className="diet-widgets">
                            {dietData.overview.map((item, index) => (
                                <DietOverviewWidget key={index} item={item} />
                            ))}
                        </div>
                    </div>

                    <div className="diet-main-grid">
                        <div className="daily-plan">
                            <div className="section-title">
                                <h2>План на сьогодні</h2>
                            </div>

                            <div>
                                {dietData.dailyPlan.map((plan, index) => (
                                    <div key={index} className="meal-section">
                                        <h3>{plan.mealType}</h3>

                                        <div>
                                            {plan.items.map((meal, idx) => (
                                                <MealItemCard
                                                    key={idx}
                                                    meal={meal}
                                                    disabled={isUpdating}
                                                    onAdd={() => {
                                                        const protein = Math.round((meal.calories * 0.3) / 4);
                                                        const fat = Math.round((meal.calories * 0.3) / 9);
                                                        const carbs = Math.round((meal.calories * 0.4) / 4);

                                                        handleAddFood(meal.title, meal.calories, protein, fat, carbs);
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="tracking-section">
                            <div className="section-title">
                                <h2>Відстеження їжі</h2>
                            </div>

                            <form className="tracker-form" onSubmit={handleSubmitFood}>
                                <input
                                    type="text"
                                    placeholder="Назва страви"
                                    value={trackName}
                                    onChange={(e) => setTrackName(e.target.value)}
                                    disabled={isUpdating}
                                />

                                <input
                                    type="number"
                                    placeholder="Калорії"
                                    value={trackCalories}
                                    onChange={(e) => setTrackCalories(e.target.value)}
                                    disabled={isUpdating}
                                    min="1"
                                />

                                <input
                                    type="number"
                                    placeholder="Білки"
                                    value={trackProtein}
                                    onChange={(e) => setTrackProtein(e.target.value)}
                                    disabled={isUpdating}
                                    min="0"
                                />

                                <input
                                    type="number"
                                    placeholder="Жири"
                                    value={trackFat}
                                    onChange={(e) => setTrackFat(e.target.value)}
                                    disabled={isUpdating}
                                    min="0"
                                />

                                <input
                                    type="number"
                                    placeholder="Вуглеводи"
                                    value={trackCarbs}
                                    onChange={(e) => setTrackCarbs(e.target.value)}
                                    disabled={isUpdating}
                                    min="0"
                                />

                                <button
                                    className="btn-track"
                                    type="submit"
                                    disabled={isUpdating || !trackName.trim() || !trackCalories}
                                >
                                    {isUpdating ? 'Додавання...' : 'Додати страву'}
                                </button>
                            </form>

                            <div className="tracked-items">
                                {dietData.tracked.length === 0 ? (
                                    <p className="tracked-empty">Ви ще нічого не додали.</p>
                                ) : (
                                    [...dietData.tracked]
                                        .reverse()
                                        .map((item, idx) => <TrackedItemCard key={idx} item={item} />)
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Diet;