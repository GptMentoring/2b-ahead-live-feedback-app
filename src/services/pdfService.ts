
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MentorSession, Response, SessionAnalytics, ChartDataPoint, NPSBreakdown } from '../types';
import { utils } from './utils';

export const pdfService = {
  // ============================================
  // SESSION REPORT EXPORT
  // ============================================

  async exportSessionReport(
    session: MentorSession,
    responses: Response[],
    analytics: SessionAnalytics | null
  ): Promise<void> {
    try {
      const doc = new jsPDF();
      let yPosition = 20;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(30, 41, 59); // slate-800
      doc.text('Live Feedback Report', 20, yPosition);
      yPosition += 10;

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`Erstellt am: ${utils.formatDateTime(Date.now())}`, 20, yPosition);
      yPosition += 15;

      // Session Info
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text('Session Information', 20, yPosition);
      yPosition += 8;

      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);

      const sessionInfo = [
        ['Titel', session.title],
        ['Beschreibung', session.description || '-'],
        ['Status', this.translateStatus(session.status)],
        ['Erstellt am', utils.formatDateTime(session.createdAt)],
        ['Gestartet am', session.startedAt ? utils.formatDateTime(session.startedAt) : '-'],
        ['Beendet am', session.endedAt ? utils.formatDateTime(session.endedAt) : '-'],
        ['Access Code', session.accessCode],
        ['Anzahl Fragen', session.questions.length.toString()],
        ['Anzahl Antworten', responses.length.toString()]
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Eigenschaft', 'Wert']],
        body: sessionInfo,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        margin: { left: 20, right: 20 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Analytics Section
      if (analytics) {
        if (yPosition > 240) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(16);
        doc.setTextColor(30, 41, 59);
        doc.text('Analytics', 20, yPosition);
        yPosition += 8;

        const analyticsData = [
          ['Gesamt Antworten', analytics.totalResponses.toString()],
          ['Sentiment Score', analytics.sentimentScore?.toFixed(2) || '-'],
          ['Positive Antworten', analytics.sentimentDistribution?.positive.toString() || '-'],
          ['Neutrale Antworten', analytics.sentimentDistribution?.neutral.toString() || '-'],
          ['Negative Antworten', analytics.sentimentDistribution?.negative.toString() || '-'],
          ['Response Rate', analytics.responseRate ? `${analytics.responseRate.toFixed(1)}%` : '-'],
          ['Completion Rate', analytics.completionRate ? `${analytics.completionRate.toFixed(1)}%` : '-']
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [['Metrik', 'Wert']],
          body: analyticsData,
          theme: 'grid',
          headStyles: { fillColor: [30, 41, 59] },
          margin: { left: 20, right: 20 }
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;

        // Key Insights
        if (analytics.keyInsights && analytics.keyInsights.length > 0) {
          if (yPosition > 240) {
            doc.addPage();
            yPosition = 20;
          }

          doc.setFontSize(14);
          doc.setTextColor(30, 41, 59);
          doc.text('Key Insights', 20, yPosition);
          yPosition += 6;

          doc.setFontSize(10);
          doc.setTextColor(51, 65, 85);

          analytics.keyInsights.forEach((insight, index) => {
            if (yPosition > 270) {
              doc.addPage();
              yPosition = 20;
            }
            const lines = doc.splitTextToSize(`${index + 1}. ${insight}`, 170);
            doc.text(lines, 20, yPosition);
            yPosition += lines.length * 5 + 3;
          });

          yPosition += 5;
        }

        // Top Concerns
        if (analytics.topConcerns && analytics.topConcerns.length > 0) {
          if (yPosition > 240) {
            doc.addPage();
            yPosition = 20;
          }

          doc.setFontSize(14);
          doc.setTextColor(30, 41, 59);
          doc.text('Top Concerns', 20, yPosition);
          yPosition += 6;

          doc.setFontSize(10);
          doc.setTextColor(51, 65, 85);

          analytics.topConcerns.forEach((concern, index) => {
            if (yPosition > 270) {
              doc.addPage();
              yPosition = 20;
            }
            const lines = doc.splitTextToSize(`${index + 1}. ${concern}`, 170);
            doc.text(lines, 20, yPosition);
            yPosition += lines.length * 5 + 3;
          });

          yPosition += 5;
        }

        // Recommendations
        if (analytics.recommendations && analytics.recommendations.length > 0) {
          if (yPosition > 240) {
            doc.addPage();
            yPosition = 20;
          }

          doc.setFontSize(14);
          doc.setTextColor(30, 41, 59);
          doc.text('Empfehlungen', 20, yPosition);
          yPosition += 6;

          doc.setFontSize(10);
          doc.setTextColor(51, 65, 85);

          analytics.recommendations.forEach((rec, index) => {
            if (yPosition > 270) {
              doc.addPage();
              yPosition = 20;
            }
            const lines = doc.splitTextToSize(`${index + 1}. ${rec}`, 170);
            doc.text(lines, 20, yPosition);
            yPosition += lines.length * 5 + 3;
          });
        }
      }

      // Questions & Responses
      doc.addPage();
      yPosition = 20;

      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text('Fragen & Antworten', 20, yPosition);
      yPosition += 10;

      session.questions.forEach((question, qIndex) => {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        doc.text(`Frage ${qIndex + 1}: ${question.question}`, 20, yPosition);
        yPosition += 6;

        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(`Typ: ${this.translateQuestionType(question.type)}`, 20, yPosition);
        yPosition += 8;

        // Get answers for this question
        const questionAnswers = responses
          .map(r => r.answers.find(a => a.questionId === question.id))
          .filter(a => a !== undefined)
          .map(a => a!.value);

        if (questionAnswers.length > 0) {
          // Calculate statistics based on question type
          if (question.type === 'scale' || question.type === 'nps') {
            const numericAnswers = questionAnswers.filter(a => typeof a === 'number') as number[];
            if (numericAnswers.length > 0) {
              const avg = utils.calculateAverage(numericAnswers);
              doc.setFontSize(10);
              doc.setTextColor(51, 65, 85);
              doc.text(`Durchschnitt: ${avg.toFixed(2)}`, 25, yPosition);
              yPosition += 5;
            }
          }

          // Show sample answers (max 5)
          doc.setFontSize(9);
          doc.setTextColor(71, 85, 105);
          const sampleAnswers = questionAnswers.slice(0, 5);
          sampleAnswers.forEach((answer, idx) => {
            if (yPosition > 275) {
              doc.addPage();
              yPosition = 20;
            }
            const answerText = `  • ${this.formatAnswerValue(answer)}`;
            const lines = doc.splitTextToSize(answerText, 165);
            doc.text(lines, 25, yPosition);
            yPosition += lines.length * 4 + 2;
          });

          if (questionAnswers.length > 5) {
            doc.text(`  ... und ${questionAnswers.length - 5} weitere Antworten`, 25, yPosition);
            yPosition += 5;
          }
        } else {
          doc.setFontSize(9);
          doc.setTextColor(148, 163, 184);
          doc.text('Keine Antworten vorhanden', 25, yPosition);
          yPosition += 5;
        }

        yPosition += 8;
      });

      // Footer on each page
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Seite ${i} von ${pageCount} | 2b AHEAD Live Feedback`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Save PDF
      const fileName = `${session.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report_${Date.now()}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error("PDF Export Error:", error);
      throw new Error("Fehler beim Erstellen des PDF-Reports.");
    }
  },

  // ============================================
  // ANALYTICS REPORT EXPORT
  // ============================================

  async exportAnalyticsReport(
    sessions: MentorSession[],
    allResponses: Response[],
    mentorName: string
  ): Promise<void> {
    try {
      const doc = new jsPDF();
      let yPosition = 20;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(30, 41, 59);
      doc.text('Analytics Report', 20, yPosition);
      yPosition += 10;

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Mentor: ${mentorName}`, 20, yPosition);
      yPosition += 5;
      doc.text(`Zeitraum: ${utils.formatDateTime(Date.now())}`, 20, yPosition);
      yPosition += 15;

      // Overview Statistics
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text('Übersicht', 20, yPosition);
      yPosition += 8;

      const activeSessions = sessions.filter(s => s.status === 'active').length;
      const endedSessions = sessions.filter(s => s.status === 'ended').length;
      const draftSessions = sessions.filter(s => s.status === 'draft').length;

      const overviewData = [
        ['Gesamt Sessions', sessions.length.toString()],
        ['Aktive Sessions', activeSessions.toString()],
        ['Beendete Sessions', endedSessions.toString()],
        ['Entwürfe', draftSessions.toString()],
        ['Gesamt Antworten', allResponses.length.toString()],
        ['Ø Antworten pro Session', sessions.length > 0 ? (allResponses.length / sessions.length).toFixed(1) : '0']
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Metrik', 'Wert']],
        body: overviewData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        margin: { left: 20, right: 20 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Session List
      if (yPosition > 240) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text('Sessions', 20, yPosition);
      yPosition += 8;

      const sessionTableData = sessions.map(session => {
        const sessionResponses = allResponses.filter(r => r.sessionId === session.id).length;
        return [
          session.title,
          this.translateStatus(session.status),
          sessionResponses.toString(),
          utils.formatDate(session.createdAt)
        ];
      });

      autoTable(doc, {
        startY: yPosition,
        head: [['Titel', 'Status', 'Antworten', 'Erstellt']],
        body: sessionTableData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        margin: { left: 20, right: 20 },
        columnStyles: {
          0: { cellWidth: 70 },
          1: { cellWidth: 30 },
          2: { cellWidth: 30 },
          3: { cellWidth: 40 }
        }
      });

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Seite ${i} von ${pageCount} | 2b AHEAD Live Feedback`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Save PDF
      const fileName = `analytics_report_${Date.now()}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error("Analytics PDF Export Error:", error);
      throw new Error("Fehler beim Erstellen des Analytics-Reports.");
    }
  },

  // ============================================
  // HELPER METHODS
  // ============================================

  translateStatus(status: string): string {
    const translations: Record<string, string> = {
      'draft': 'Entwurf',
      'active': 'Aktiv',
      'ended': 'Beendet'
    };
    return translations[status] || status;
  },

  translateQuestionType(type: string): string {
    const translations: Record<string, string> = {
      'multiple_choice': 'Multiple Choice',
      'scale': 'Skala',
      'text': 'Freitext',
      'nps': 'NPS',
      'emoji_rating': 'Emoji Rating',
      'ranking': 'Ranking'
    };
    return translations[type] || type;
  },

  formatAnswerValue(value: string | number | string[]): string {
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    return String(value);
  },

  // ============================================
  // QUICK EXPORT
  // ============================================

  async exportResponses(responses: Response[], sessionTitle: string): Promise<void> {
    try {
      const doc = new jsPDF();
      let yPosition = 20;

      doc.setFontSize(18);
      doc.setTextColor(30, 41, 59);
      doc.text(`Antworten: ${sessionTitle}`, 20, yPosition);
      yPosition += 15;

      const responseData = responses.map((response, index) => [
        (index + 1).toString(),
        response.participantEmail || 'Anonym',
        utils.formatDateTime(response.submittedAt),
        response.answers.length.toString()
      ]);

      autoTable(doc, {
        startY: yPosition,
        head: [['#', 'Teilnehmer', 'Zeit', 'Antworten']],
        body: responseData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        margin: { left: 20, right: 20 }
      });

      const fileName = `${sessionTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_responses_${Date.now()}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error("Responses Export Error:", error);
      throw new Error("Fehler beim Exportieren der Antworten.");
    }
  }
};

export default pdfService;
