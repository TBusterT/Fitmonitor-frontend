import { apiData } from '../api/client';
import { mapMealPlan } from '../api/mappers';
import type { MealPlan, RecipeDetail } from '../types';

export const fetchMealPlans = async (): Promise<MealPlan[]> => {
    const data = await apiData<any[]>('/meal-plans');
    return data.map(mapMealPlan);
};

export const fetchMealPlanById = async (id?: string | number): Promise<MealPlan | null> => {
    if (!id) return null;

    try {
        const data = await apiData<any>(`/meal-plans/${id}`);
        return mapMealPlan(data);
    } catch (error) {
        console.error('Помилка завантаження плану харчування:', error);
        return null;
    }
};

export const defaultRecipeDetail = (title: string): RecipeDetail => ({
    servings: 2,
    ingredients: [
        'Основний білковий інгредієнт',
        'Овочі за смаком',
        'Крупа або цільнозерновий гарнір',
        'Сіль, перець та спеції',
    ],
    steps: [
        `Підготуйте інгредієнти для рецепта “${title}”.`,
        'Наріжте овочі та підготуйте основу страви.',
        'Приготуйте білковий інгредієнт до готовності.',
        'Змішайте компоненти, додайте спеції та подавайте теплим.',
    ],
});
