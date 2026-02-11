
import { GoogleGenAI } from "@google/genai";
import type { Response, TextAnalysis, SentimentType, SessionAnalytics } from "../types";

export const aiService = {
  // ============================================
  // TEXT ANALYSIS
  // ============================================

  async analyzeText(text: string): Promise<TextAnalysis> {
    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analysiere den folgenden Text und gib mir:
1. Sentiment (positive, neutral, negative)
2. Sentiment Score (-1.0 bis 1.0)
3. Bis zu 5 Keywords
4. Eine Kategorie (falls zutreffend)

Antworte AUSSCHLIESSLICH in diesem JSON-Format:
{
  "sentiment": "positive|neutral|negative",
  "score": 0.0,
  "keywords": ["keyword1", "keyword2"],
  "category": "optional category"
}

Text: "${text}"`,
        config: {
          temperature: 0.3,
        },
      });

      const result = JSON.parse(response.text || '{}');
      return {
        text,
        sentiment: result.sentiment as SentimentType,
        score: result.score,
        keywords: result.keywords,
        category: result.category
      };
    } catch (error) {
      console.error("Text Analysis Error:", error);
      // Fallback analysis
      return {
        text,
        sentiment: 'neutral',
        score: 0,
        keywords: [],
        category: undefined
      };
    }
  },

  async analyzeBatchTexts(texts: string[]): Promise<TextAnalysis[]> {
    try {
      const analyses = await Promise.all(
        texts.map(text => this.analyzeText(text))
      );
      return analyses;
    } catch (error) {
      console.error("Batch Text Analysis Error:", error);
      return texts.map(text => ({
        text,
        sentiment: 'neutral' as SentimentType,
        score: 0,
        keywords: [],
        category: undefined
      }));
    }
  },

  // ============================================
  // SENTIMENT ANALYSIS
  // ============================================

  async analyzeSentiment(responses: Response[], questionId: string): Promise<{
    distribution: { positive: number; neutral: number; negative: number };
    averageScore: number;
  }> {
    try {
      const textAnswers = responses
        .map(r => r.answers.find(a => a.questionId === questionId))
        .filter(a => a && typeof a.value === 'string')
        .map(a => a!.value as string);

      if (textAnswers.length === 0) {
        return {
          distribution: { positive: 0, neutral: 0, negative: 0 },
          averageScore: 0
        };
      }

      const analyses = await this.analyzeBatchTexts(textAnswers);

      const distribution = {
        positive: analyses.filter(a => a.sentiment === 'positive').length,
        neutral: analyses.filter(a => a.sentiment === 'neutral').length,
        negative: analyses.filter(a => a.sentiment === 'negative').length
      };

      const averageScore = analyses.reduce((sum, a) => sum + a.score, 0) / analyses.length;

      return { distribution, averageScore };
    } catch (error) {
      console.error("Sentiment Analysis Error:", error);
      return {
        distribution: { positive: 0, neutral: 0, negative: 0 },
        averageScore: 0
      };
    }
  },

  // ============================================
  // KEY INSIGHTS EXTRACTION
  // ============================================

  async extractKeyInsights(responses: Response[], sessionTitle: string): Promise<string[]> {
    try {
      // Sammle alle Textantworten
      const allTextAnswers: string[] = [];
      responses.forEach(response => {
        response.answers.forEach(answer => {
          if (typeof answer.value === 'string' && answer.value.length > 10) {
            allTextAnswers.push(answer.value);
          }
        });
      });

      if (allTextAnswers.length === 0) {
        return ["Keine Textantworten vorhanden für Insights-Extraktion."];
      }

      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Analysiere die folgenden Feedback-Antworten aus der Session "${sessionTitle}" und extrahiere die 5 wichtigsten Erkenntnisse (Key Insights).

Antworten:
${allTextAnswers.map((text, i) => `${i + 1}. ${text}`).join('\n')}

Gib mir die 5 wichtigsten Erkenntnisse als JSON-Array zurück:
["Insight 1", "Insight 2", "Insight 3", "Insight 4", "Insight 5"]

Die Insights sollen:
- Konkret und handlungsorientiert sein
- Die wichtigsten Themen zusammenfassen
- Auf Deutsch formuliert sein`,
        config: {
          temperature: 0.5,
        },
      });

      const insights = JSON.parse(response.text || '[]');
      return Array.isArray(insights) ? insights.slice(0, 5) : [];
    } catch (error) {
      console.error("Key Insights Extraction Error:", error);
      return ["Fehler bei der Insights-Extraktion. Bitte manuell prüfen."];
    }
  },

  // ============================================
  // COMMON THEMES EXTRACTION
  // ============================================

  async extractCommonThemes(responses: Response[]): Promise<string[]> {
    try {
      const allTextAnswers: string[] = [];
      responses.forEach(response => {
        response.answers.forEach(answer => {
          if (typeof answer.value === 'string' && answer.value.length > 10) {
            allTextAnswers.push(answer.value);
          }
        });
      });

      if (allTextAnswers.length === 0) {
        return [];
      }

      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analysiere die folgenden Antworten und identifiziere die 3-5 häufigsten Themen, die wiederholt erwähnt werden.

Antworten:
${allTextAnswers.join('\n---\n')}

Gib mir die Themen als JSON-Array zurück:
["Thema 1", "Thema 2", "Thema 3"]

Die Themen sollen:
- Kurz und prägnant sein (max. 3-4 Wörter)
- Auf Deutsch sein
- Wirklich mehrfach vorkommen`,
        config: {
          temperature: 0.4,
        },
      });

      const themes = JSON.parse(response.text || '[]');
      return Array.isArray(themes) ? themes : [];
    } catch (error) {
      console.error("Common Themes Extraction Error:", error);
      return [];
    }
  },

  // ============================================
  // TOP CONCERNS EXTRACTION
  // ============================================

  async extractTopConcerns(responses: Response[]): Promise<string[]> {
    try {
      const allTextAnswers: string[] = [];
      responses.forEach(response => {
        response.answers.forEach(answer => {
          if (typeof answer.value === 'string' && answer.value.length > 10) {
            allTextAnswers.push(answer.value);
          }
        });
      });

      if (allTextAnswers.length === 0) {
        return [];
      }

      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analysiere die folgenden Feedback-Antworten und identifiziere die TOP 3 Bedenken, Probleme oder Kritikpunkte.

Antworten:
${allTextAnswers.join('\n---\n')}

Gib mir die Top Concerns als JSON-Array zurück:
["Concern 1", "Concern 2", "Concern 3"]

Die Concerns sollen:
- Konkrete Probleme oder Kritikpunkte beschreiben
- Auf Deutsch formuliert sein
- Priorisiert nach Wichtigkeit`,
        config: {
          temperature: 0.4,
        },
      });

      const concerns = JSON.parse(response.text || '[]');
      return Array.isArray(concerns) ? concerns.slice(0, 3) : [];
    } catch (error) {
      console.error("Top Concerns Extraction Error:", error);
      return [];
    }
  },

  // ============================================
  // RECOMMENDATIONS
  // ============================================

  async generateRecommendations(
    responses: Response[],
    sessionTitle: string,
    keyInsights: string[]
  ): Promise<string[]> {
    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Basierend auf dem Feedback aus der Session "${sessionTitle}" und den folgenden Key Insights, erstelle 5 konkrete Handlungsempfehlungen für den Mentor.

Key Insights:
${keyInsights.map((insight, i) => `${i + 1}. ${insight}`).join('\n')}

Anzahl Responses: ${responses.length}

Gib mir die Empfehlungen als JSON-Array zurück:
["Empfehlung 1", "Empfehlung 2", "Empfehlung 3", "Empfehlung 4", "Empfehlung 5"]

Die Empfehlungen sollen:
- Konkret und umsetzbar sein
- Auf den Insights basieren
- Auf Deutsch formuliert sein
- Für einen Mentor/Trainer relevant sein`,
        config: {
          temperature: 0.6,
        },
      });

      const recommendations = JSON.parse(response.text || '[]');
      return Array.isArray(recommendations) ? recommendations.slice(0, 5) : [];
    } catch (error) {
      console.error("Recommendations Generation Error:", error);
      return ["Fehler bei der Empfehlungs-Generierung. Bitte manuell prüfen."];
    }
  },

  // ============================================
  // SESSION SUMMARY
  // ============================================

  async generateSessionSummary(
    session: { title: string; description?: string },
    responses: Response[],
    analytics: SessionAnalytics
  ): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Erstelle eine prägnante Zusammenfassung der Live-Feedback-Session.

Session: ${session.title}
${session.description ? `Beschreibung: ${session.description}` : ''}

Anzahl Teilnehmer: ${responses.length}
Sentiment Score: ${analytics.sentimentScore?.toFixed(2) || 'N/A'}
Sentiment Verteilung:
- Positiv: ${analytics.sentimentDistribution?.positive || 0}
- Neutral: ${analytics.sentimentDistribution?.neutral || 0}
- Negativ: ${analytics.sentimentDistribution?.negative || 0}

Key Insights:
${analytics.keyInsights.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

Top Concerns:
${analytics.topConcerns.map((c, idx) => `${idx + 1}. ${c}`).join('\n')}

Erstelle eine 3-4 Sätze lange Zusammenfassung auf Deutsch im Markdown-Format.
Die Zusammenfassung soll die wichtigsten Erkenntnisse und die allgemeine Stimmung erfassen.`,
        config: {
          temperature: 0.5,
        },
      });

      return response.text || '';
    } catch (error) {
      console.error("Session Summary Generation Error:", error);
      return `Fehler bei der Generierung der Session-Zusammenfassung. Die Session "${session.title}" hatte ${responses.length} Teilnehmer.`;
    }
  },

  // ============================================
  // FULL ANALYTICS GENERATION
  // ============================================

  async generateFullAnalytics(
    sessionId: string,
    sessionTitle: string,
    _sessionDescription: string | undefined,
    responses: Response[]
  ): Promise<Partial<SessionAnalytics>> {
    try {
      if (responses.length === 0) {
        return {
          sessionId,
          totalResponses: 0,
          averageRatings: {},
          keyInsights: ["Keine Antworten vorhanden."],
          topConcerns: [],
          recommendations: [],
          commonThemes: [],
          updatedAt: Date.now()
        };
      }

      // Parallel execution for better performance
      const [keyInsights, commonThemes, topConcerns] = await Promise.all([
        this.extractKeyInsights(responses, sessionTitle),
        this.extractCommonThemes(responses),
        this.extractTopConcerns(responses)
      ]);

      const recommendations = await this.generateRecommendations(
        responses,
        sessionTitle,
        keyInsights
      );

      // Calculate sentiment
      const allTextAnswers: string[] = [];
      responses.forEach(response => {
        response.answers.forEach(answer => {
          if (typeof answer.value === 'string' && answer.value.length > 10) {
            allTextAnswers.push(answer.value);
          }
        });
      });

      let sentimentScore = 0;
      let sentimentDistribution = { positive: 0, neutral: 0, negative: 0 };

      if (allTextAnswers.length > 0) {
        const analyses = await this.analyzeBatchTexts(allTextAnswers);
        sentimentScore = analyses.reduce((sum, a) => sum + a.score, 0) / analyses.length;
        sentimentDistribution = {
          positive: analyses.filter(a => a.sentiment === 'positive').length,
          neutral: analyses.filter(a => a.sentiment === 'neutral').length,
          negative: analyses.filter(a => a.sentiment === 'negative').length
        };
      }

      return {
        sessionId,
        totalResponses: responses.length,
        sentimentScore,
        sentimentDistribution,
        keyInsights,
        topConcerns,
        recommendations,
        commonThemes,
        updatedAt: Date.now()
      };
    } catch (error) {
      console.error("Full Analytics Generation Error:", error);
      return {
        sessionId,
        totalResponses: responses.length,
        keyInsights: ["Fehler bei der AI-Analyse."],
        topConcerns: [],
        recommendations: [],
        commonThemes: [],
        updatedAt: Date.now()
      };
    }
  },

  // ============================================
  // QUESTION-SPECIFIC ANALYSIS
  // ============================================

  async analyzeQuestionResponses(
    responses: Response[],
    questionId: string,
    questionText: string
  ): Promise<{
    summary: string;
    insights: string[];
  }> {
    try {
      const answers = responses
        .map(r => r.answers.find(a => a.questionId === questionId))
        .filter(a => a !== undefined)
        .map(a => a!.value);

      if (answers.length === 0) {
        return {
          summary: "Keine Antworten vorhanden.",
          insights: []
        };
      }

      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analysiere die Antworten auf die folgende Frage und gib mir eine kurze Zusammenfassung (2-3 Sätze) und 2-3 Insights.

Frage: ${questionText}

Antworten:
${answers.map((a, i) => `${i + 1}. ${JSON.stringify(a)}`).join('\n')}

Antworte im folgenden JSON-Format:
{
  "summary": "Zusammenfassung in 2-3 Sätzen",
  "insights": ["Insight 1", "Insight 2", "Insight 3"]
}`,
        config: {
          temperature: 0.5,
        },
      });

      const result = JSON.parse(response.text || '{}');
      return {
        summary: result.summary || "Keine Zusammenfassung verfügbar.",
        insights: Array.isArray(result.insights) ? result.insights : []
      };
    } catch (error) {
      console.error("Question Analysis Error:", error);
      return {
        summary: "Fehler bei der Analyse.",
        insights: []
      };
    }
  }
};

export default aiService;
