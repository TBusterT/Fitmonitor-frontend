import React, { useState, useEffect } from 'react';
import '../../styles/calendar/calendar.css';
import { apiData } from '../../api/client';
import { mapCalendarEvent } from '../../api/mappers';
import { useAuth } from '../../contexts/AuthContext';
import CalendarEventCard from '../../components/cards/Calendar/CalendarEventCard.tsx';
import type { CalendarEvent } from '../../types';

const Calendar: React.FC = () => {
    const { currentUser } = useAuth();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const data = await apiData<any[]>('/calendar-events');
                setEvents(data.map(mapCalendarEvent));
            } catch (error) {
                console.error('Помилка завантаження календаря:', error);
                setError(error instanceof Error ? error.message : 'Не вдалося завантажити календар');
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const [currentDate, setCurrentDate] = useState(new Date());
    const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const date = new Date();
        const day = date.getDay();
        const diff = date.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(date.setDate(diff));
    });

    const monthNames = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
    const nextMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    const prevMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    const nextWeek = () => setCurrentWeekStart(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7));
    const prevWeek = () => setCurrentWeekStart(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7));

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    let firstDayIndex = new Date(currentYear, currentMonth, 1).getDay() - 1;
    if (firstDayIndex === -1) firstDayIndex = 6;

    const formatDateStr = (year: number, month: number, day: number) => `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const isToday = (year: number, month: number, day: number) => {
        const today = new Date();
        return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
    };
    const weekDays = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(currentWeekStart);
        d.setDate(d.getDate() + i);
        return d;
    });

    return (
        <div className="calendar-page">
            <header>
                <h1>Календар тренувань</h1>
                <div className="user-profile"><span>Привіт, {currentUser?.email || 'Спортсмен'}! 🗓️</span><div className="avatar"></div></div>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}><h2>Синхронізація розкладу... ⏳</h2></div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#ff4757' }}>{error}</div>
            ) : events.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--bg-panel)', borderRadius: '15px', marginBottom: '2rem' }}>
                    <h2>Ваш календар порожній 📅</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Додайте події через API або запустіть seed бекенду.</p>
                </div>
            ) : (
                <>
                    <div className="calendar-controls">
                        <button className="btn-prev" onClick={prevMonth}>&lt; Попередній</button>
                        <h2>{monthNames[currentMonth]} {currentYear}</h2>
                        <button className="btn-next" onClick={nextMonth}>Наступний &gt;</button>
                    </div>

                    <div className="calendar-grid">
                        {daysOfWeek.map(day => <div key={`header-${day}`} className="calendar-header">{day}</div>)}
                        {Array.from({ length: firstDayIndex }).map((_, i) => <div key={`empty-${i}`} className="calendar-day empty"></div>)}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const dateStr = formatDateStr(currentYear, currentMonth, day);
                            const dayEvents = events.filter(e => e.date === dateStr);
                            const todayClass = isToday(currentYear, currentMonth, day) ? 'today' : '';
                            return (
                                <div key={`day-${day}`} className={`calendar-day ${todayClass}`}>
                                    <div className="day-number">{day}</div>
                                    <div className="day-events">{dayEvents.map(event => <CalendarEventCard key={event.id} event={event} variant="month" />)}</div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="week-view">
                        <div className="calendar-controls">
                            <button className="btn-prev" onClick={prevWeek}>&lt; Попередній тиждень</button>
                            <h2>Розклад на тиждень</h2>
                            <button className="btn-next" onClick={nextWeek}>Наступний тиждень &gt;</button>
                        </div>
                        <div className="week-grid">
                            {weekDays.map((date, idx) => {
                                const dateStr = formatDateStr(date.getFullYear(), date.getMonth(), date.getDate());
                                const dayEvents = events.filter(e => e.date === dateStr);
                                return (
                                    <div key={`week-day-${idx}`} className="week-day">
                                        <h3>{daysOfWeek[idx]}<span className="week-day-date">{date.getDate()} {monthNames[date.getMonth()].toLowerCase()}</span></h3>
                                        {dayEvents.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Вихідний</p> : <ul>{dayEvents.map(event => <CalendarEventCard key={event.id} event={event} variant="week" />)}</ul>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Calendar;
