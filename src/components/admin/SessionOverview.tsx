import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardBody } from '../shared/Card';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { Modal } from '../shared/Modal';
import { Badge } from '../shared/Badge';
import { Loader } from '../shared/Loader';
import { dbService } from '../../services/dbService';
import type { MentorSession, Response, SessionAnalytics, Mentor, SessionStatus } from '../../types';

interface SessionWithData extends MentorSession {
  responseCount: number;
  mentorName: string;
}

export const SessionOverview: React.FC = () => {
  const [sessions, setSessions] = useState<SessionWithData[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [mentorFilter, setMentorFilter] = useState<string>('all');
  const [selectedSessions, setSelectedSessions] = useState<Set<string>>(new Set());
  const [detailModal, setDetailModal] = useState<{
    isOpen: boolean;
    session: SessionWithData | null;
    responses: Response[];
    analytics: SessionAnalytics | null;
  }>({
    isOpen: false,
    session: null,
    responses: [],
    analytics: null
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const allMentors = await dbService.getAllMentors();
      setMentors(allMentors);

      // Fetch all sessions from all mentors
      const allSessionsArrays = await Promise.all(
        allMentors.map(mentor => dbService.getMentorSessions(mentor.id))
      );
      const allSessions = allSessionsArrays.flat();

      // Enrich sessions with response counts and mentor names
      const enrichedSessions = await Promise.all(
        allSessions.map(async (session) => {
          const responseCount = await dbService.getSessionResponseCount(session.id);
          const mentor = allMentors.find(m => m.id === session.mentorId);

          return {
            ...session,
            responseCount,
            mentorName: mentor?.name || 'Unbekannt'
          };
        })
      );

      setSessions(enrichedSessions);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSessions = useMemo(() => {
    let filtered = sessions;

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        s =>
          s.title.toLowerCase().includes(term) ||
          s.description?.toLowerCase().includes(term) ||
          s.mentorName.toLowerCase().includes(term) ||
          s.accessCode.includes(term)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter);
    }

    // Mentor filter
    if (mentorFilter !== 'all') {
      filtered = filtered.filter(s => s.mentorId === mentorFilter);
    }

    return filtered;
  }, [sessions, searchTerm, statusFilter, mentorFilter]);

  const handleSelectSession = (sessionId: string) => {
    const newSelected = new Set(selectedSessions);
    if (newSelected.has(sessionId)) {
      newSelected.delete(sessionId);
    } else {
      newSelected.add(sessionId);
    }
    setSelectedSessions(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedSessions.size === filteredSessions.length) {
      setSelectedSessions(new Set());
    } else {
      setSelectedSessions(new Set(filteredSessions.map(s => s.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedSessions.size === 0) {
      alert('Bitte wählen Sie mindestens eine Session aus.');
      return;
    }

    if (!window.confirm(`Möchten Sie wirklich ${selectedSessions.size} Session(s) löschen?`)) {
      return;
    }

    try {
      await Promise.all(
        Array.from(selectedSessions).map(sessionId =>
          dbService.deleteSession(sessionId)
        )
      );
      setSelectedSessions(new Set());
      fetchData();
    } catch (error) {
      console.error('Error deleting sessions:', error);
      alert('Fehler beim Löschen der Sessions');
    }
  };

  const handleBulkExport = () => {
    if (selectedSessions.size === 0) {
      alert('Bitte wählen Sie mindestens eine Session aus.');
      return;
    }

    const selectedSessionData = filteredSessions.filter(s =>
      selectedSessions.has(s.id)
    );

    const csvHeaders = [
      'Session ID',
      'Titel',
      'Mentor',
      'Status',
      'Access Code',
      'Erstellt am',
      'Gestartet am',
      'Beendet am',
      'Anzahl Fragen',
      'Anzahl Antworten'
    ];

    const csvRows = selectedSessionData.map(session => [
      session.id,
      session.title,
      session.mentorName,
      session.status,
      session.accessCode,
      new Date(session.createdAt).toLocaleString('de-DE'),
      session.startedAt ? new Date(session.startedAt).toLocaleString('de-DE') : 'N/A',
      session.endedAt ? new Date(session.endedAt).toLocaleString('de-DE') : 'N/A',
      session.questions.length,
      session.responseCount
    ]);

    const csvContent = [
      csvHeaders.join(';'),
      ...csvRows.map(row => row.map(cell => `"${cell}"`).join(';'))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;'
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().split('T')[0];

    link.setAttribute('href', url);
    link.setAttribute('download', `sessions-export-${timestamp}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openDetailModal = async (session: SessionWithData) => {
    try {
      const [responses, analytics] = await Promise.all([
        dbService.getSessionResponses(session.id),
        dbService.getAnalytics(session.id)
      ]);

      setDetailModal({
        isOpen: true,
        session,
        responses,
        analytics
      });
    } catch (error) {
      console.error('Error loading session details:', error);
      alert('Fehler beim Laden der Session-Details');
    }
  };

  const getStatusBadge = (status: SessionStatus) => {
    switch (status) {
      case 'active':
        return <Badge variant="live">Aktiv</Badge>;
      case 'ended':
        return <Badge variant="ended">Beendet</Badge>;
      case 'draft':
        return <Badge variant="draft">Entwurf</Badge>;
      default:
        return <Badge variant="draft">{status}</Badge>;
    }
  };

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
            Session Overview
          </span>
          <h1 className="text-5xl font-black tracking-tight text-gray-900">
            Alle Sessions
          </h1>
        </div>
        <Button onClick={fetchData} variant="secondary" size="md">
          Aktualisieren
        </Button>
      </header>

      {/* Filters */}
      <Card className="mb-8 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <Input
              type="text"
              placeholder="Suche nach Titel, Mentor, Access Code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-sm font-bold focus:border-[#64162D] outline-none"
            >
              <option value="all">Alle Status</option>
              <option value="draft">Entwurf</option>
              <option value="active">Aktiv</option>
              <option value="ended">Beendet</option>
            </select>
          </div>

          <div>
            <select
              value={mentorFilter}
              onChange={(e) => setMentorFilter(e.target.value)}
              className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-sm font-bold focus:border-[#64162D] outline-none"
            >
              <option value="all">Alle Mentoren</option>
              {mentors.map(mentor => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedSessions.size > 0 && (
        <Card className="mb-8 p-6 bg-amber-50 border-amber-200">
          <div className="flex items-center justify-between">
            <p className="font-bold text-gray-900">
              {selectedSessions.size} Session(s) ausgewählt
            </p>
            <div className="flex gap-3">
              <Button onClick={handleBulkExport} variant="secondary" size="sm">
                Export CSV
              </Button>
              <Button onClick={handleBulkDelete} variant="danger" size="sm">
                Löschen
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Sessions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-gray-900">
                Sessions Übersicht
              </h2>
              <p className="text-sm text-gray-500 font-bold mt-1">
                {filteredSessions.length} Sessions gefunden
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedSessions.size === filteredSessions.length && filteredSessions.length > 0}
                onChange={handleSelectAll}
                className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
              />
              <label className="text-sm font-bold text-gray-700">
                Alle auswählen
              </label>
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b-2 border-gray-100">
                <tr>
                  <th className="px-6 py-4 w-12"></th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">
                    Session
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">
                    Mentor
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">
                    Access Code
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">
                    Antworten
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-black text-gray-500 uppercase tracking-widest">
                    Aktionen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSessions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <p className="text-gray-400 font-bold">
                        Keine Sessions gefunden
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredSessions.map((session) => (
                    <tr
                      key={session.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedSessions.has(session.id)}
                          onChange={() => handleSelectSession(session.id)}
                          className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-black text-gray-900">
                            {session.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {session.questions.length} Fragen · Erstellt{' '}
                            {new Date(session.createdAt).toLocaleDateString('de-DE')}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-700">
                          {session.mentorName}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {getStatusBadge(session.status)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <p className="font-mono font-black text-lg text-[#64162D]">
                          {session.accessCode}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <p className="text-2xl font-black text-gray-700">
                          {session.responseCount}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => openDetailModal(session)}
                            variant="secondary"
                            size="sm"
                          >
                            Details
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, session: null, responses: [], analytics: null })}
        title="Session Details"
        size="xl"
      >
        {detailModal.session && (
          <div className="space-y-6">
            {/* Session Info */}
            <div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">
                {detailModal.session.title}
              </h3>
              {detailModal.session.description && (
                <p className="text-gray-600 mb-4">
                  {detailModal.session.description}
                </p>
              )}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Mentor</p>
                  <p className="text-sm font-black text-gray-900">
                    {detailModal.session.mentorName}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Status</p>
                  <div className="mt-1">
                    {getStatusBadge(detailModal.session.status)}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Access Code</p>
                  <p className="font-mono font-black text-xl text-[#64162D]">
                    {detailModal.session.accessCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Antworten</p>
                  <p className="text-xl font-black text-gray-900">
                    {detailModal.responses.length}
                  </p>
                </div>
              </div>
            </div>

            {/* Questions */}
            <div>
              <h4 className="text-lg font-black text-gray-900 mb-4">
                Fragen ({detailModal.session.questions.length})
              </h4>
              <div className="space-y-3">
                {detailModal.session.questions.map((question, index) => (
                  <div
                    key={question.id}
                    className="p-4 bg-gray-50 rounded-2xl"
                  >
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">
                      Frage {index + 1} · {question.type}
                    </p>
                    <p className="font-bold text-gray-900">
                      {question.question}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Analytics */}
            {detailModal.analytics && (
              <div>
                <h4 className="text-lg font-black text-gray-900 mb-4">
                  Analytics
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {detailModal.analytics.sentimentScore !== undefined && (
                    <div className="p-4 bg-blue-50 rounded-2xl">
                      <p className="text-xs font-bold text-blue-600 uppercase">
                        Sentiment Score
                      </p>
                      <p className="text-2xl font-black text-blue-900">
                        {detailModal.analytics.sentimentScore.toFixed(2)}
                      </p>
                    </div>
                  )}
                  {detailModal.analytics.completionRate && (
                    <div className="p-4 bg-green-50 rounded-2xl">
                      <p className="text-xs font-bold text-green-600 uppercase">
                        Completion Rate
                      </p>
                      <p className="text-2xl font-black text-green-900">
                        {(detailModal.analytics.completionRate * 100).toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>

                {detailModal.analytics.keyInsights && detailModal.analytics.keyInsights.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-bold text-gray-700 mb-2">Key Insights:</p>
                    <ul className="space-y-2">
                      {detailModal.analytics.keyInsights.map((insight, index) => (
                        <li key={index} className="text-sm text-gray-600">
                          • {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SessionOverview;
