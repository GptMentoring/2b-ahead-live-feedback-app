import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  // Legend, // unused
  ResponsiveContainer
} from 'recharts';
import { Card, CardHeader, CardBody } from '../shared/Card';
import { Button } from '../shared/Button';
// import { Badge } from '../shared/Badge'; // unused
import { Loader } from '../shared/Loader';
import { dbService } from '../../services/dbService';
import type { MentorSession, Response, SessionAnalytics, Mentor } from '../../types';

interface DashboardStats {
  totalSessions: number;
  totalResponses: number;
  activeSessions: number;
  averageResponseRate: number;
}

interface TimeFilter {
  label: string;
  days: number;
}

const TIME_FILTERS: TimeFilter[] = [
  { label: 'Letzte 7 Tage', days: 7 },
  { label: 'Letzte 30 Tage', days: 30 },
  { label: 'Letzte 90 Tage', days: 90 },
  { label: 'Alle Zeit', days: 0 }
];

const COLORS = ['#64162D', '#A02649', '#E53E6D', '#FF6B9D', '#FFB4D1'];

export const AdminDashboard: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [responses, setResponses] = useState<Map<string, Response[]>>(new Map());
  const [/* analytics */, setAnalytics] = useState<Map<string, SessionAnalytics>>(new Map());
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [timeFilter, setTimeFilter] = useState<number>(30);
  const [mentorFilter, setMentorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [allMentors, allSessions] = await Promise.all([
        dbService.getAllMentors(),
        fetchAllSessions()
      ]);

      setMentors(allMentors);
      setSessions(allSessions);

      // Fetch responses and analytics for each session
      const responsesMap = new Map<string, Response[]>();
      const analyticsMap = new Map<string, SessionAnalytics>();

      await Promise.all(
        allSessions.map(async (session) => {
          const [sessionResponses, sessionAnalytics] = await Promise.all([
            dbService.getSessionResponses(session.id),
            dbService.getAnalytics(session.id)
          ]);
          responsesMap.set(session.id, sessionResponses);
          if (sessionAnalytics) {
            analyticsMap.set(session.id, sessionAnalytics);
          }
        })
      );

      setResponses(responsesMap);
      setAnalytics(analyticsMap);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllSessions = async (): Promise<MentorSession[]> => {
    // Since we don't have a getAllSessions method, we'll need to fetch for all mentors
    const mentorsList = await dbService.getAllMentors();
    const allSessions = await Promise.all(
      mentorsList.map(mentor => dbService.getMentorSessions(mentor.id))
    );
    return allSessions.flat();
  };

  const filteredSessions = useMemo(() => {
    let filtered = sessions;

    // Time filter
    if (timeFilter > 0) {
      const cutoffDate = Date.now() - timeFilter * 24 * 60 * 60 * 1000;
      filtered = filtered.filter(s => s.createdAt >= cutoffDate);
    }

    // Mentor filter
    if (mentorFilter !== 'all') {
      filtered = filtered.filter(s => s.mentorId === mentorFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter);
    }

    return filtered;
  }, [sessions, timeFilter, mentorFilter, statusFilter]);

  const dashboardStats: DashboardStats = useMemo(() => {
    const totalResponses = Array.from(responses.values())
      .reduce((sum, r) => sum + r.length, 0);

    const activeSessions = sessions.filter(s => s.status === 'active').length;

    const sessionsWithResponses = sessions.filter(s =>
      (responses.get(s.id)?.length || 0) > 0
    );

    const averageResponseRate = sessionsWithResponses.length > 0
      ? totalResponses / sessionsWithResponses.length
      : 0;

    return {
      totalSessions: sessions.length,
      totalResponses,
      activeSessions,
      averageResponseRate
    };
  }, [sessions, responses]);

  const topPerformingSessions = useMemo(() => {
    return filteredSessions
      .map(session => ({
        session,
        responseCount: responses.get(session.id)?.length || 0
      }))
      .sort((a, b) => b.responseCount - a.responseCount)
      .slice(0, 5);
  }, [filteredSessions, responses]);

  const sessionsOverTime = useMemo(() => {
    const groupedByDay = new Map<string, number>();

    filteredSessions.forEach(session => {
      const date = new Date(session.createdAt);
      const dateKey = date.toLocaleDateString('de-DE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      groupedByDay.set(dateKey, (groupedByDay.get(dateKey) || 0) + 1);
    });

    return Array.from(groupedByDay.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14); // Last 14 days
  }, [filteredSessions]);

  const responseDistribution = useMemo(() => {
    const distribution = new Map<string, number>();

    filteredSessions.forEach(session => {
      const count = responses.get(session.id)?.length || 0;
      const bucket = count === 0 ? '0' :
                     count <= 5 ? '1-5' :
                     count <= 10 ? '6-10' :
                     count <= 20 ? '11-20' : '20+';
      distribution.set(bucket, (distribution.get(bucket) || 0) + 1);
    });

    return Array.from(distribution.entries())
      .map(([range, count]) => ({ range, count }));
  }, [filteredSessions, responses]);

  const sessionStatusBreakdown = useMemo(() => {
    const statusCounts = {
      draft: 0,
      active: 0,
      ended: 0
    };

    filteredSessions.forEach(session => {
      statusCounts[session.status]++;
    });

    return [
      { name: 'Entwurf', value: statusCounts.draft },
      { name: 'Aktiv', value: statusCounts.active },
      { name: 'Beendet', value: statusCounts.ended }
    ];
  }, [filteredSessions]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8 pb-32">
      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <span className="text-[11px] font-black text-[#64162D] uppercase tracking-[0.4em] mb-2 block">
            Admin Dashboard
          </span>
          <h1 className="text-5xl font-black tracking-tight text-gray-900">
            Live Feedback Analytics
          </h1>
        </div>
        <Button onClick={fetchDashboardData} variant="secondary" size="md">
          Aktualisieren
        </Button>
      </header>

      {/* Filters */}
      <Card className="mb-8 p-6">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
              Zeitraum
            </label>
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(Number(e.target.value))}
              className="px-4 py-2 bg-white border-2 border-gray-200 rounded-xl text-sm font-bold focus:border-[#64162D] outline-none"
            >
              {TIME_FILTERS.map(filter => (
                <option key={filter.days} value={filter.days}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
              Mentor
            </label>
            <select
              value={mentorFilter}
              onChange={(e) => setMentorFilter(e.target.value)}
              className="px-4 py-2 bg-white border-2 border-gray-200 rounded-xl text-sm font-bold focus:border-[#64162D] outline-none"
            >
              <option value="all">Alle Mentoren</option>
              {mentors.map(mentor => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-white border-2 border-gray-200 rounded-xl text-sm font-bold focus:border-[#64162D] outline-none"
            >
              <option value="all">Alle Status</option>
              <option value="draft">Entwurf</option>
              <option value="active">Aktiv</option>
              <option value="ended">Beendet</option>
            </select>
          </div>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <Card className="p-8 relative overflow-hidden group">
          <div className="absolute top-[-10px] right-[-10px] text-5xl opacity-10 group-hover:scale-125 transition-transform">
            📊
          </div>
          <p className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">
            Total Sessions
          </p>
          <p className="text-4xl font-black text-[#64162D] mb-1">
            {dashboardStats.totalSessions}
          </p>
          <p className="text-xs font-bold text-gray-400">Alle Zeit</p>
        </Card>

        <Card className="p-8 relative overflow-hidden group">
          <div className="absolute top-[-10px] right-[-10px] text-5xl opacity-10 group-hover:scale-125 transition-transform">
            💬
          </div>
          <p className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">
            Total Responses
          </p>
          <p className="text-4xl font-black text-[#64162D] mb-1">
            {dashboardStats.totalResponses}
          </p>
          <p className="text-xs font-bold text-gray-400">Gesamt</p>
        </Card>

        <Card className="p-8 relative overflow-hidden group">
          <div className="absolute top-[-10px] right-[-10px] text-5xl opacity-10 group-hover:scale-125 transition-transform">
            🔴
          </div>
          <p className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">
            Active Sessions
          </p>
          <p className="text-4xl font-black text-green-600 mb-1">
            {dashboardStats.activeSessions}
          </p>
          <p className="text-xs font-bold text-gray-400">Live jetzt</p>
        </Card>

        <Card className="p-8 relative overflow-hidden group">
          <div className="absolute top-[-10px] right-[-10px] text-5xl opacity-10 group-hover:scale-125 transition-transform">
            📈
          </div>
          <p className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">
            Avg. Response Rate
          </p>
          <p className="text-4xl font-black text-[#64162D] mb-1">
            {dashboardStats.averageResponseRate.toFixed(1)}
          </p>
          <p className="text-xs font-bold text-gray-400">Pro Session</p>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Sessions over Time */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-black text-gray-900">
              Sessions über Zeit
            </h3>
            <p className="text-sm text-gray-500 font-bold mt-1">
              Letzte 14 Tage
            </p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sessionsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  stroke="#999"
                  style={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <YAxis
                  stroke="#999"
                  style={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '2px solid #f0f0f0',
                    fontWeight: 'bold'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#64162D"
                  strokeWidth={3}
                  dot={{ fill: '#64162D', r: 6 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Response Distribution */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-black text-gray-900">
              Response Verteilung
            </h3>
            <p className="text-sm text-gray-500 font-bold mt-1">
              Antworten pro Session
            </p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={responseDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="range"
                  stroke="#999"
                  style={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <YAxis
                  stroke="#999"
                  style={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '2px solid #f0f0f0',
                    fontWeight: 'bold'
                  }}
                />
                <Bar dataKey="count" fill="#64162D" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Session Status Breakdown */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-black text-gray-900">
              Session Status
            </h3>
            <p className="text-sm text-gray-500 font-bold mt-1">
              Verteilung nach Status
            </p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sessionStatusBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sessionStatusBreakdown.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '2px solid #f0f0f0',
                    fontWeight: 'bold'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Top Performing Sessions */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-black text-gray-900">
              Top Performing Sessions
            </h3>
            <p className="text-sm text-gray-500 font-bold mt-1">
              Meiste Antworten
            </p>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {topPerformingSessions.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  Keine Sessions gefunden
                </p>
              ) : (
                topPerformingSessions.map(({ session, responseCount }, index) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#64162D] text-white flex items-center justify-center font-black text-lg">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-black text-gray-900">
                          {session.title}
                        </p>
                        <p className="text-xs text-gray-500 font-bold">
                          {mentors.find(m => m.id === session.mentorId)?.name || 'Unbekannt'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#64162D]">
                        {responseCount}
                      </p>
                      <p className="text-xs text-gray-500 font-bold">
                        Antworten
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
