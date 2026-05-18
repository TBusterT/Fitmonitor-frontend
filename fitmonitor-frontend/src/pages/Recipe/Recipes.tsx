import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../../styles/recipe/recipes.css';
import { apiData } from '../../api/client';
import { mapRecipe } from '../../api/mappers';
import { fetchMealPlans } from '../../data/mealPlans';
import { useAuth } from '../../contexts/AuthContext';
import MealPlanCard from '../../components/cards/Recipe/MealPlanCard.tsx';
import RecipeCard from '../../components/cards/Recipe/RecipeCard.tsx';
import type { MealPlan, Recipe } from '../../types';

const Recipes: React.FC = () => {
    const { currentUser } = useAuth();
    const [searchParams] = useSearchParams();
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const overlayColors = ['rgba(0, 255, 136, 0.25)', 'rgba(0, 210, 255, 0.25)', 'rgba(255, 153, 0, 0.25)'];

    useEffect(() => {
        const fetchPageData = async () => {
            try {
                const [recipesData, plansData] = await Promise.all([
                    apiData<any[]>('/recipes'),
                    fetchMealPlans(),
                ]);

                setRecipes(recipesData.map(mapRecipe));
                setMealPlans(plansData);
            } catch (error) {
                console.error('Помилка завантаження рецептів та планів:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити рецепти та плани');
            } finally {
                setLoading(false);
            }
        };

        fetchPageData();
    }, []);

    const category = searchParams.get('recipeCategory') || 'Усі';
    const calFilter = searchParams.get('calFilter') || 'all';
    const proFilter = searchParams.get('proFilter') || 'all';
    const fatFilter = searchParams.get('fatFilter') || 'all';
    const carbFilter = searchParams.get('carbFilter') || 'all';

    const filteredRecipes = recipes.filter(r => {
        const matchCategory = category === 'Усі' || r.category === category;
        let matchCal = true;
        if (calFilter === 'low') matchCal = r.calories <= 300;
        else if (calFilter === 'medium') matchCal = r.calories > 300 && r.calories <= 500;
        else if (calFilter === 'high') matchCal = r.calories > 500;
        let matchPro = true;
        if (proFilter === 'low') matchPro = r.protein <= 15;
        else if (proFilter === 'medium') matchPro = r.protein > 15 && r.protein <= 30;
        else if (proFilter === 'high') matchPro = r.protein > 30;
        let matchFat = true;
        if (fatFilter === 'low') matchFat = r.fat <= 10;
        else if (fatFilter === 'medium') matchFat = r.fat > 10 && r.fat <= 20;
        else if (fatFilter === 'high') matchFat = r.fat > 20;
        let matchCarb = true;
        if (carbFilter === 'low') matchCarb = r.carbs <= 20;
        else if (carbFilter === 'medium') matchCarb = r.carbs > 20 && r.carbs <= 50;
        else if (carbFilter === 'high') matchCarb = r.carbs > 50;
        return matchCategory && matchCal && matchPro && matchFat && matchCarb;
    });

    return (
        <div className="recipes-page">
            <header>
                <h1>Рецепти та плани</h1>
                <div className="user-profile"><span>Привіт, {currentUser?.email || 'Гурман'}! 🔥</span><div className="avatar"></div></div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-green)' }}><h2>Готуємо меню з API... 🍽️</h2></div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : (
                <>
                    <div className="meal-plans-section">
                        <div className="section-title"><h2>Рекомендовані плани харчування</h2></div>
                        <div className="plans-grid">
                            {mealPlans.map((plan, index) => <MealPlanCard key={plan.id} plan={plan} overlayColor={overlayColors[index % overlayColors.length]} />)}
                        </div>
                    </div>

                    {recipes.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px', marginBottom: '2rem' }}>
                            <h2>База рецептів порожня 👨‍🍳</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Запустіть seed бекенду.</p>
                        </div>
                    ) : (
                        <div className="recipes-section">
                            <div className="section-title"><h2>Здорові рецепти</h2></div>
                            <div className="recipes-grid">
                                {filteredRecipes.length === 0 ? <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>За вашими фільтрами нічого не знайдено 🕵️‍♂️</p> : filteredRecipes.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Recipes;
