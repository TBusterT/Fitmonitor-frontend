import type {
    Achievement,
    CalendarEvent,
    Exercise,
    Goal,
    HistoryItem,
    MealItem,
    MealPlan,
    Recipe,
    TrainingPlan,
} from '../types';

export const fallbackImage = 'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg';

const difficultyLabel = (value?: string) => {
    switch (value) {
        case 'BEGINNER': return 'Новачок';
        case 'INTERMEDIATE': return 'Середній';
        case 'ADVANCED': return 'Профі';
        default: return value || 'Новачок';
    }
};

export const toDateOnly = (value?: string | Date | null) => {
    if (!value) return new Date().toISOString().slice(0, 10);
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
    return date.toISOString().slice(0, 10);
};

export const toUkDate = (value?: string | Date | null) => {
    if (!value) return new Date().toLocaleDateString('uk-UA');
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
    return date.toLocaleDateString('uk-UA');
};

export const mapTraining = (item: any): TrainingPlan => ({
    id: item.id,
    title: item.title,
    image: item.image || item.type?.image || fallbackImage,
    badge: difficultyLabel(item.difficulty || item.badge),
    duration: `${item.durationMinutes ?? parseInt(item.duration || '0', 10) ?? 0} хв`,
    calories: `${item.calories ?? parseInt(item.calories || '0', 10) ?? 0} ккал`,
    description: item.description || '',
    category: item.type?.name || item.category || 'Тренування',
});

export const mapExercise = (item: any): Exercise => ({
    id: Number(item.id),
    title: item.title,
    image: item.image || fallbackImage,
    muscle: item.muscle || 'Все тіло',
    difficulty: difficultyLabel(item.difficulty),
    description: item.description || '',
    equipment: item.equipment || 'Без обладнання',
    steps: Array.isArray(item.steps) ? item.steps : [],
    mistakes: Array.isArray(item.mistakes) ? item.mistakes : [],
});

export const mapMealPlan = (item: any): MealPlan => ({
    id: Number(item.id),
    title: item.title || 'План харчування',
    badge: item.badge || 'План',
    image: item.image || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
    description: item.description || '',
    calories: item.calories || '0 ккал',
    protein: item.protein || '0 г',
    fat: item.fat || '0 г',
    carbs: item.carbs || '0 г',
    schedule: Array.isArray(item.schedule) ? item.schedule : [],
});

export const mapRecipe = (item: any): Recipe => ({
    id: Number(item.id),
    title: item.title,
    image: item.image || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
    time: item.time || '20 хв',
    calories: Number(item.calories || 0),
    protein: Number(item.protein || 0),
    fat: Number(item.fat || 0),
    carbs: Number(item.carbs || 0),
    description: item.description || '',
    category: item.category || 'Основне',
});

export const mapAchievement = (item: any): Achievement => ({
    id: item.id,
    title: item.title,
    description: item.description || '',
    points: Number(item.points || 0),
    icon: item.icon || '🏆',
    isUnlocked: Boolean(item.isUnlocked),
    unlockedDate: item.unlockedDate ? toDateOnly(item.unlockedDate) : undefined,
    current: Number(item.current || 0),
    target: Number(item.target || 1),
    unit: item.unit || '',
});

export const mapGoal = (item: any): Goal => ({
    id: Number(item.id),
    type: item.type || 'fitness',
    title: item.title,
    description: item.description || '',
    current: Number(item.current || 0),
    target: Number(item.target || 1),
    unit: item.unit || '',
    deadline: toDateOnly(item.deadline),
    status: item.status || 'active',
    image: item.image || 'https://images.pexels.com/photos/1552249/pexels-photo-1552249.jpeg',
});

export const mapCalendarEvent = (item: any): CalendarEvent => ({
    id: item.id,
    date: toDateOnly(item.date),
    title: item.title,
    duration: item.duration || undefined,
    status: item.status === 'completed' ? 'completed' : 'planned',
});

export const mapHistoryItem = (item: any): HistoryItem => ({
    id: Number(item.id),
    title: item.title,
    duration: `${item.durationMinutes ?? parseInt(item.duration || '0', 10) ?? 0} хв`,
    calories: Number(item.calories || 0),
    date: toUkDate(item.date || item.createdAt),
    image: item.image || fallbackImage,
});

export const recipeToMeal = (recipe: Recipe): MealItem => ({
    title: recipe.title,
    image: recipe.image,
    calories: recipe.calories,
    macros: `Б: ${recipe.protein}г • Ж: ${recipe.fat}г • В: ${recipe.carbs}г`,
    description: recipe.description,
});
