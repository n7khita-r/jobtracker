import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';
import {
    PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const AnalyticsPage = () => {
    const { authAxios } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await authAxios.get('/api/analytics');
            setAnalytics(res.data);
        } catch (err) {
            console.error('Failed to fetch analytics', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="layout">
                <div className="card" style={{ textAlign: 'center', padding: 64 }}>
                    <h2>Loading Analytics...</h2>
                </div>
            </div>
        );
    }

    if (!analytics || analytics.total === 0) {
        return (
            <div className="layout">
                <h1 style={{ marginBottom: 32 }}>Analytics</h1>
                <div className="card" style={{ textAlign: 'center', padding: 64 }}>
                    <h2 style={{ marginBottom: 16, color: 'var(--text-muted)' }}>No Data Available</h2>
                    <p className="text-muted">Start adding job applications to see analytics</p>
                </div>
            </div>
        );
    }

    // Prepare data for charts
    const statusData = analytics.byStatus.map(item => ({
        name: item._id,
        value: item.count,
        percentage: ((item.count / analytics.total) * 100).toFixed(1)
    }));

    const sourceData = analytics.bySource.map(item => ({
        name: item._id || 'Unknown',
        count: item.count
    }));

    // Create timeline data with proper month names
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timelineData = analytics.timeline.map(item => ({
        name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
        applications: item.count
    }));

    // Colors matching the theme - orange/cream for dark mode, blue for light mode
    const COLORS = [
        'var(--primary)',
        'var(--primary-light)',
        'var(--accent-1)',
        'var(--accent-2)',
        'var(--accent-3)',
        'var(--text-secondary)'
    ];

    // Custom tooltip with better styling
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div style={{
                    background: 'var(--card-bg)',
                    border: '2px solid var(--border)',
                    borderRadius: '10px',
                    padding: '12px 16px'
                }}>
                    <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} style={{ margin: '4px 0', color: entry.color }}>
                            {entry.name}: {entry.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="layout">
            <div style={{ marginBottom: 40 }}>
                <h1 style={{ marginBottom: 8 }}>Visual Analytics</h1>
                <p className="text-muted" style={{ fontSize: 18 }}>
                    Comprehensive insights into your job application journey
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-4" style={{ marginBottom: 48 }}>
                <div className="stat-card">
                    <div className="stat-value">{analytics.total}</div>
                    <div className="stat-label">Total Applications</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{analytics.interviews}</div>
                    <div className="stat-label">Interviews</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{analytics.rejections}</div>
                    <div className="stat-label">Rejections</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {analytics.total > 0
                            ? Math.round((analytics.interviews / analytics.total) * 100)
                            : 0}%
                    </div>
                    <div className="stat-label">Interview Rate</div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-2" style={{ gap: 32 }}>
                {/* Status Distribution Pie Chart */}
                <div className="card">
                    <h2 style={{ marginBottom: 24, fontSize: 20 }}>Status Distribution</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={(entry) => `${entry.name} (${entry.percentage}%)`}
                                outerRadius={100}
                                fill="var(--primary)"
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div style={{ marginTop: 16 }}>
                        {statusData.map((item, index) => (
                            <div
                                key={item.name}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    marginBottom: 8
                                }}
                            >
                                <div style={{
                                    width: 16,
                                    height: 16,
                                    borderRadius: '4px',
                                    background: COLORS[index % COLORS.length]
                                }} />
                                <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>
                                    {item.name}: {item.value} ({item.percentage}%)
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Source Effectiveness Bar Chart */}
                <div className="card">
                    <h2 style={{ marginBottom: 24, fontSize: 20 }}>Applications by Source</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={sourceData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis
                                dataKey="name"
                                stroke="var(--text-muted)"
                                style={{ fontSize: 12 }}
                            />
                            <YAxis
                                stroke="var(--text-muted)"
                                style={{ fontSize: 12 }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" fill="var(--primary)" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Timeline Chart */}
                {timelineData.length > 0 && (
                    <div className="card" style={{ gridColumn: '1 / -1' }}>
                        <h2 style={{ marginBottom: 24, fontSize: 20 }}>Applications Timeline</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={timelineData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                <XAxis
                                    dataKey="name"
                                    stroke="var(--text-muted)"
                                    style={{ fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="var(--text-muted)"
                                    style={{ fontSize: 12 }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="applications"
                                    stroke="var(--primary)"
                                    strokeWidth={3}
                                    dot={{ fill: 'var(--primary)', r: 6 }}
                                    activeDot={{ r: 8 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Pipeline Funnel Visualization */}
                <div className="card" style={{ gridColumn: '1 / -1' }}>
                    <h2 style={{ marginBottom: 24, fontSize: 20 }}>Application Pipeline</h2>
                    <div style={{ padding: '20px 0' }}>
                        {statusData.map((item, index) => {
                            const widthPercent = (item.value / analytics.total) * 100;
                            return (
                                <div key={item.name} style={{ marginBottom: 16 }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: 8
                                    }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                            {item.name}
                                        </span>
                                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                            {item.value} ({item.percentage}%)
                                        </span>
                                    </div>
                                    <div style={{
                                        height: 40,
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: '10px',
                                        overflow: 'hidden',
                                        border: '2px solid var(--border)'
                                    }}>
                                        <div style={{
                                            width: `${widthPercent}%`,
                                            height: '100%',
                                            background: COLORS[index % COLORS.length],
                                            transition: 'width 0.3s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontWeight: 700,
                                            fontSize: 14
                                        }}>
                                            {widthPercent > 15 && `${item.percentage}%`}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
