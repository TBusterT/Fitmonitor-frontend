import React from 'react';
import type { MealItem } from '../../../types';

interface MealItemCardProps {
    meal: MealItem;
    onAdd?: () => void;
    disabled?: boolean;
}

const MealItemCard: React.FC<MealItemCardProps> = ({ meal, onAdd, disabled = false }) => {
    return (
        <div className="meal-item">
            <div className="meal-image">
                <img src={meal.image} alt={meal.title} />
            </div>

            <div className="meal-details">
                <h4>{meal.title}</h4>

                <div className="meal-info">
                    <span className="meal-calories">🔥 {meal.calories} ккал</span>
                    <span>{meal.macros}</span>
                </div>

                <p className="meal-description">{meal.description}</p>
            </div>

            {onAdd && (
                <button
                    className="btn-add"
                    type="button"
                    onClick={onAdd}
                    disabled={disabled}
                >
                    {disabled ? 'Додавання...' : '+ Додати'}
                </button>
            )}
        </div>
    );
};

export default MealItemCard;