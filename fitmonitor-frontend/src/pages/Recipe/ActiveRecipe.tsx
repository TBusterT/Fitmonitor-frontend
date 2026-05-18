import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiData } from '../../api/client';
import { mapRecipe } from '../../api/mappers';
import { defaultRecipeDetail } from '../../data/mealPlans';
import ActiveRecipeDetail from '../../components/cards/Recipe/ActiveRecipeDetail';
import '../../styles/recipe/ActiveRecipe.css';
import type { Recipe, RecipeDetail } from '../../types';

const ActiveRecipe: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [recipe, setRecipe] = useState<Recipe | null>(null);
    const [detail, setDetail] = useState<RecipeDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFullRecipe = async () => {
            if (!id) return;
            try {
                const data = await apiData<any>(`/recipes/${id}`);
                const mapped = mapRecipe(data);
                setRecipe(mapped);
                setDetail(defaultRecipeDetail(mapped.title));
            } catch (err) {
                console.error('Помилка завантаження рецепту:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchFullRecipe();
    }, [id]);

    if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}><h2>Розігріваємо плиту... 🍳</h2></div>;

    if (!recipe || !detail) {
        return (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <h2>Рецепт не знайдено 🕵️‍♂️</h2>
                <button className="btn-small" onClick={() => navigate('/recipes')}>Повернутися до рецептів</button>
            </div>
        );
    }

    return <ActiveRecipeDetail recipe={recipe} detail={detail} />;
};

export default ActiveRecipe;
