import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardBody } from '../shared/Card';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { Modal } from '../shared/Modal';
import { Loader } from '../shared/Loader';
import { Badge } from '../shared/Badge';
import { dbService } from '../../services/dbService';
import { Mentor, MentorSession } from '../../types';

interface MentorWithStats extends Mentor {
  sessionCount: number;
  totalResponses: number;
  activeSessions: number;
}

interface MentorFormData {
  name: string;
  email: string;
  isAdmin: boolean;
}

export const MentorManagement: React.FC = () => {
  const [mentors, setMentors] = useState<MentorWithStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null);
  const [formData, setFormData] = useState<MentorFormData>({
    name: '',
    email: '',
    isAdmin: false
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    setIsLoading(true);
    try {
      const allMentors = await dbService.getAllMentors();

      // Fetch stats for each mentor
      const mentorsWithStats = await Promise.all(
        allMentors.map(async (mentor) => {
          const sessions = await dbService.getMentorSessions(mentor.id);
          const activeSessions = sessions.filter(s => s.status === 'active').length;

          // Count total responses across all sessions
          const responseCounts = await Promise.all(
            sessions.map(s => dbService.getSessionResponseCount(s.id))
          );
          const totalResponses = responseCounts.reduce((sum, count) => sum + count, 0);

          return {
            ...mentor,
            sessionCount: sessions.length,
            totalResponses,
            activeSessions
          };
        })
      );

      setMentors(mentorsWithStats);
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingMentor(null);
    setFormData({ name: '', email: '', isAdmin: false });
    setIsModalOpen(true);
  };

  const openEditModal = (mentor: Mentor) => {
    setEditingMentor(mentor);
    setFormData({
      name: mentor.name,
      email: mentor.email,
      isAdmin: mentor.isAdmin
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingMentor) {
        // Update existing mentor
        const updatedMentor: Mentor = {
          ...editingMentor,
          name: formData.name,
          email: formData.email,
          isAdmin: formData.isAdmin
        };
        await dbService.saveMentor(updatedMentor);
      } else {
        // Create new mentor
        const newMentor: Mentor = {
          id: `mentor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: formData.name,
          email: formData.email,
          isAdmin: formData.isAdmin,
          createdAt: Date.now()
        };
        await dbService.saveMentor(newMentor);
      }

      setIsModalOpen(false);
      fetchMentors();
    } catch (error) {
      console.error('Error saving mentor:', error);
      alert('Fehler beim Speichern des Mentors');
    }
  };

  const handleDelete = async (mentorId: string) => {
    if (!window.confirm('Möchten Sie diesen Mentor wirklich löschen? Alle zugehörigen Sessions bleiben erhalten.')) {
      return;
    }

    try {
      // Note: We would need to add a deleteMentor method to dbService
      // For now, we'll just show an alert
      alert('Delete-Funktion muss noch in dbService implementiert werden');
      // await dbService.deleteMentor(mentorId);
      // fetchMentors();
    } catch (error) {
      console.error('Error deleting mentor:', error);
      alert('Fehler beim Löschen des Mentors');
    }
  };

  const toggleAdminStatus = async (mentor: Mentor) => {
    try {
      const updatedMentor = { ...mentor, isAdmin: !mentor.isAdmin };
      await dbService.saveMentor(updatedMentor);
      fetchMentors();
    } catch (error) {
      console.error('Error toggling admin status:', error);
      alert('Fehler beim Ändern des Admin-Status');
    }
  };

  const filteredMentors = mentors.filter(mentor =>
    mentor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mentor.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            Mentor Management
          </span>
          <h1 className="text-5xl font-black tracking-tight text-gray-900">
            Mentoren Verwaltung
          </h1>
        </div>
        <Button onClick={openCreateModal} variant="primary" size="md">
          + Neuer Mentor
        </Button>
      </header>

      {/* Search Bar */}
      <div className="mb-8">
        <Input
          type="text"
          placeholder="Suche nach Name oder E-Mail..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6">
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Total Mentoren
          </p>
          <p className="text-4xl font-black text-[#64162D]">
            {mentors.length}
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Admin Accounts
          </p>
          <p className="text-4xl font-black text-[#64162D]">
            {mentors.filter(m => m.isAdmin).length}
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Aktive Sessions
          </p>
          <p className="text-4xl font-black text-green-600">
            {mentors.reduce((sum, m) => sum + m.activeSessions, 0)}
          </p>
        </Card>
      </div>

      {/* Mentors Table */}
      <Card>
        <CardHeader>
          <h2 className="text-2xl font-black text-gray-900">
            Alle Mentoren
          </h2>
          <p className="text-sm text-gray-500 font-bold mt-1">
            {filteredMentors.length} Mentoren gefunden
          </p>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b-2 border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">
                    Mentor
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">
                    E-Mail
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">
                    Sessions
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">
                    Responses
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-black text-gray-500 uppercase tracking-widest">
                    Aktionen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredMentors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <p className="text-gray-400 font-bold">
                        Keine Mentoren gefunden
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredMentors.map((mentor) => (
                    <tr
                      key={mentor.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#64162D] text-white flex items-center justify-center font-black">
                            {mentor.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-black text-gray-900">
                              {mentor.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Seit {new Date(mentor.createdAt).toLocaleDateString('de-DE')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-700">
                          {mentor.email}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center">
                          <p className="text-2xl font-black text-[#64162D]">
                            {mentor.sessionCount}
                          </p>
                          {mentor.activeSessions > 0 && (
                            <p className="text-xs text-green-600 font-bold">
                              {mentor.activeSessions} aktiv
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <p className="text-2xl font-black text-gray-700">
                          {mentor.totalResponses}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => toggleAdminStatus(mentor)}
                          className="transition-transform hover:scale-105"
                        >
                          {mentor.isAdmin ? (
                            <Badge variant="success" size="sm">
                              Admin
                            </Badge>
                          ) : (
                            <Badge variant="draft" size="sm">
                              Mentor
                            </Badge>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => openEditModal(mentor)}
                            variant="secondary"
                            size="sm"
                          >
                            Bearbeiten
                          </Button>
                          <Button
                            onClick={() => handleDelete(mentor.id)}
                            variant="danger"
                            size="sm"
                          >
                            Löschen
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

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMentor ? 'Mentor bearbeiten' : 'Neuer Mentor'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Name
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Max Mustermann"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              E-Mail
            </label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="max@beispiel.de"
              required
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isAdmin"
              checked={formData.isAdmin}
              onChange={(e) => setFormData({ ...formData, isAdmin: e.target.checked })}
              className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D] focus:ring-[#64162D]"
            />
            <label htmlFor="isAdmin" className="text-sm font-bold text-gray-700">
              Admin-Rechte erteilen
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              variant="primary"
              fullWidth
            >
              {editingMentor ? 'Speichern' : 'Erstellen'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              fullWidth
            >
              Abbrechen
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MentorManagement;
