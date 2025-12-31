import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';
import AnalyticsCards from '../components/AnalyticsCards.jsx';
import FollowUps from '../components/FollowUps.jsx';

const DashboardPage = () => {
  const { authAxios, user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState({ total: 0, interviews: 0, rejections: 0, byStatus: [], bySource: [] });
  const [followups, setFollowups] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, followRes] = await Promise.all([
        authAxios.get('/api/analytics'),
        authAxios.get('/api/applications/followups')
      ]);
      setAnalytics(analyticsRes.data);
      setFollowups(followRes.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="layout">
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ marginBottom: 8 }}>
          {getGreeting()}
        </h1>
        <p className="text-muted" style={{ fontSize: 18 }}>
          Welcome back! Here's your job search overview.
        </p>
      </div>

      <AnalyticsCards analytics={analytics} />
      <FollowUps items={followups} onViewAll={() => navigate('/applications')} />
    </div>
  );
};

export default DashboardPage;
