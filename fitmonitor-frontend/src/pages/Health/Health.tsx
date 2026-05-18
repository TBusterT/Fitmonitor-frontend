import React, { useState, useEffect } from 'react';
import '../../styles/health/health.css';
import { apiData, apiPost, type ApiEnvelope } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import HealthWidget from '../../components/cards/Health/HealthWidget.tsx';
import SleepAnalysisCard from '../../components/cards/Health/SleepAnalysisCard.tsx';
import BodyMetricsCard from '../../components/cards/Health/BodyMetricsCard.tsx';
import RecommendationCard from '../../components/cards/Health/RecommendationCard.tsx';
import type { BodyMetric, HealthDataStructure } from '../../types';

const mapHealthData = (metrics: any[]): HealthDataStructure & { metricsHistory: any[] } => {
    const latestByName = new Map<string, any>();
    for (const metric of metrics) {
        if (!latestByName.has(metric.name)) latestByName.set(metric.name, metric);
    }

    const bodyMetrics: BodyMetric[] = [
        latestByName.get('Вага') ? {
            name: 'Вага',
            value: latestByName.get('Вага').value,
            trend: latestByName.get('Вага').trend || 'stable',
            trendText: latestByName.get('Вага').trendText || 'актуально',
        } : { name: 'Вага', value: '78 кг', trend: 'stable', trendText: 'норма' },
        latestByName.get('ІМТ') ? {
            name: 'ІМТ',
            value: latestByName.get('ІМТ').value,
            trend: latestByName.get('ІМТ').trend || 'stable',
            trendText: latestByName.get('ІМТ').trendText || 'норма',
        } : { name: 'ІМТ', value: '24.2', trend: 'stable', trendText: 'норма' },
        latestByName.get('Відсоток жиру') ? {
            name: 'Відсоток жиру',
            value: latestByName.get('Відсоток жиру').value,
            trend: latestByName.get('Відсоток жиру').trend || 'stable',
            trendText: latestByName.get('Відсоток жиру').trendText || 'актуально',
        } : { name: 'Відсоток жиру', value: '18%', trend: 'stable', trendText: 'ціль' },
        latestByName.get("М'язова маса") ? {
            name: "М'язова маса",
            value: latestByName.get("М'язова маса").value,
            trend: latestByName.get("М'язова маса").trend || 'stable',
            trendText: latestByName.get("М'язова маса").trendText || 'актуально',
        } : { name: "М'язова маса", value: '34 кг', trend: 'stable', trendText: 'стабільно' },
    ];

    return {
        widgets: {
            sleep: { time: '7 год 40 хв', status: 'Норма', statusClass: 'good', icon: '🌙', color: 'var(--accent-blue)' },
            heartRate: { value: '68 <span>уд/хв</span>', status: 'У нормі', statusClass: 'good', icon: '❤️', color: '#ff4757' },
            stress: { level: 'Низький', percentage: 32, color: 'var(--accent-green)', icon: '🧘' },
        },
        sleepAnalysis: { deepSleep: '2 год 10 хв', quality: 86, chartData: [35, 70, 55, 90, 75, 62, 88] },
        bodyMetrics,
        recommendations: [
            { icon: '💧', title: 'Вода', text: 'Випийте ще 2–3 склянки води до вечора.' },
            { icon: '🚶', title: 'Рух', text: 'Додайте 10 хв легкої ходьби після навчання або роботи.' },
            { icon: '🌙', title: 'Сон', text: 'Лягайте спати в один і той самий час для кращого відновлення.' },
        ],
        metricsHistory: metrics.map(metric => ({
            date: new Date(metric.measuredAt || metric.createdAt || Date.now()).toLocaleDateString('uk-UA'),
            name: metric.name,
            value: metric.value,
        })),
    };
};

const Health: React.FC = () => {
    const { currentUser } = useAuth();
    const [healthData, setHealthData] = useState<(HealthDataStructure & { metricsHistory?: any[] }) | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [showForm, setShowForm] = useState(false);
    const [weightInput, setWeightInput] = useState('');
    const [fatInput, setFatInput] = useState('');
    const [muscleInput, setMuscleInput] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchHealthData = async () => {
        try {
            const data = await apiData<any[]>('/health-metrics');
            setHealthData(mapHealthData(data));
        } catch (error) {
            console.error('Помилка читання даних здоровʼя:', error);
            setError(error instanceof Error ? error.message : 'Не вдалося завантажити показники');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHealthData();
    }, []);

    const handleSaveMetrics = async () => {
        if (!healthData) return;
        setIsSaving(true);

        try {
            const requests: Promise<ApiEnvelope<any>>[] = [];
            if (weightInput) requests.push(apiPost<ApiEnvelope<any>>('/health-metrics', { name: 'Вага', value: `${weightInput} кг`, trend: 'stable', trendText: 'оновлено' }));
            if (fatInput) requests.push(apiPost<ApiEnvelope<any>>('/health-metrics', { name: 'Відсоток жиру', value: `${fatInput}%`, trend: 'stable', trendText: 'оновлено' }));
            if (muscleInput) requests.push(apiPost<ApiEnvelope<any>>('/health-metrics', { name: "М'язова маса", value: `${muscleInput} кг`, trend: 'stable', trendText: 'оновлено' }));
            await Promise.all(requests);

            setShowForm(false);
            setWeightInput('');
            setFatInput('');
            setMuscleInput('');
            await fetchHealthData();
        } catch (error) {
            console.error('Помилка збереження метрик:', error);
            alert(error instanceof Error ? error.message : 'Не вдалося зберегти дані.');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent-blue)' }}><h2>Завантаження показників... ⏳</h2></div>;

    if (error) return <div style={{ padding: '3rem', textAlign: 'center', color: '#ff4757' }}>{error}</div>;
    if (!healthData) return <div style={{ padding: '3rem', textAlign: 'center' }}><h2>У вас ще немає даних здоров'я 🩺</h2></div>;

    const historyLog = healthData.metricsHistory || [];

    return (
        <div className="health-page">
            <header>
                <h1>Показники здоров'я</h1>
                <div className="user-profile"><span>Привіт, {currentUser?.email || 'Спортсмен'}! 🔥</span><div className="avatar"></div></div>
            </header>

            <div className="health-widgets">
                <HealthWidget icon={healthData.widgets.sleep.icon} color={healthData.widgets.sleep.color} title="Сон" value={healthData.widgets.sleep.time} status={healthData.widgets.sleep.status} statusClass={healthData.widgets.sleep.statusClass} />
                <HealthWidget icon={healthData.widgets.heartRate.icon} color={healthData.widgets.heartRate.color} title="Пульс (у спокої)" value={<span dangerouslySetInnerHTML={{ __html: healthData.widgets.heartRate.value }} />} status={healthData.widgets.heartRate.status} statusClass={healthData.widgets.heartRate.statusClass} />
                <HealthWidget icon={healthData.widgets.stress.icon} color={healthData.widgets.stress.color} title="Рівень стресу" value={healthData.widgets.stress.level}>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${healthData.widgets.stress.percentage}%`, backgroundColor: healthData.widgets.stress.color }} /></div>
                </HealthWidget>
            </div>

            <div className="health-grid">
                <SleepAnalysisCard deepSleep={healthData.sleepAnalysis.deepSleep} quality={healthData.sleepAnalysis.quality} chartData={healthData.sleepAnalysis.chartData} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <BodyMetricsCard metrics={healthData.bodyMetrics} />
                    <div style={{ backgroundColor: 'var(--bg-panel)', padding: '20px', borderRadius: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showForm ? '15px' : '0' }}>
                            <h3 style={{ margin: 0 }}>Оновлення параметрів</h3>
                            <button onClick={() => setShowForm(!showForm)} style={{ background: 'transparent', color: 'var(--accent-blue)', border: '1px solid var(--accent-blue)', padding: '5px 15px', borderRadius: '8px', cursor: 'pointer' }}>{showForm ? 'Скасувати' : '+ Оновити'}</button>
                        </div>
                        {showForm && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    <input type="number" placeholder="Вага (кг)" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} disabled={isSaving} style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }} />
                                    <input type="number" placeholder="Жир (%)" value={fatInput} onChange={(e) => setFatInput(e.target.value)} disabled={isSaving} style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }} />
                                </div>
                                <input type="number" placeholder="М'язова маса (кг)" value={muscleInput} onChange={(e) => setMuscleInput(e.target.value)} disabled={isSaving} style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }} />
                                <button onClick={handleSaveMetrics} disabled={isSaving || (!weightInput && !fatInput && !muscleInput)} style={{ padding: '12px', background: 'var(--accent-green)', color: '#000', fontWeight: 'bold', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '5px' }}>{isSaving ? 'Збереження...' : 'Зберегти в PostgreSQL'}</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {historyLog.length > 0 && (
                <div style={{ marginTop: '2rem', backgroundColor: 'var(--bg-panel)', padding: '20px', borderRadius: '15px' }}>
                    <h2 style={{ marginBottom: '1rem' }}>Історія змін 📈</h2>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                            <thead><tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}><th style={{ padding: '10px' }}>Дата</th><th style={{ padding: '10px' }}>Показник</th><th style={{ padding: '10px' }}>Значення</th></tr></thead>
                            <tbody>{[...historyLog].reverse().map((entry: any, index: number) => <tr key={index} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '10px', color: 'var(--accent-blue)' }}>{entry.date}</td><td style={{ padding: '10px' }}>{entry.name}</td><td style={{ padding: '10px' }}>{entry.value}</td></tr>)}</tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="health-recommendations" style={{ marginTop: '2rem' }}>
                <h2>Щоденні рекомендації</h2>
                <div className="recommendations-list">{healthData.recommendations.map((rec, idx) => <RecommendationCard key={idx} recommendation={rec} />)}</div>
            </div>
        </div>
    );
};

export default Health;
