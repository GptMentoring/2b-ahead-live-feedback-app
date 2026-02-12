/**
 * AI Session Generator Service
 *
 * Automatically generates Mentimeter-style sessions from text input using Google Gemini
 */

import type { Question, QuestionType, MentorSession, SessionSettings } from '../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const sessionGeneratorService = {
  /**
   * Generate a complete session from a text description
   *
   * @param input - Text description of the session (e.g., "Workshop über KI-Strategie")
   * @param options - Optional configuration
   */
  async generateSession(
    input: string,
    options: {
      questionCount?: number;
      includeNPS?: boolean;
      includeEmoji?: boolean;
      includeText?: boolean;
      language?: 'de' | 'en';
    } = {}
  ): Promise<{
    title: string;
    description: string;
    questions: Omit<Question, 'id'>[];
    settings: SessionSettings;
  }> {
    const {
      questionCount = 5,
      includeNPS = true,
      includeEmoji = true,
      includeText = true,
      language = 'de'
    } = options;

    // If Gemini is not available, use template-based generation
    if (!GEMINI_API_KEY) {
      return this.generateSessionTemplate(input, options);
    }

    try {
      const prompt = this.buildPrompt(input, {
        questionCount,
        includeNPS,
        includeEmoji,
        includeText,
        language
      });

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: prompt }]
            }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 2048,
            }
          })
        }
      );

      if (!response.ok) {
        throw new Error('Gemini API request failed');
      }

      const data = await response.json();
      const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!generatedText) {
        throw new Error('No response from Gemini');
      }

      // Parse JSON response
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid response format');
      }

      const result = JSON.parse(jsonMatch[0]);
      return this.validateAndFormatResult(result);

    } catch (error) {
      console.error('AI generation failed, using template:', error);
      return this.generateSessionTemplate(input, options);
    }
  },

  /**
   * Build the prompt for Gemini
   */
  buildPrompt(
    input: string,
    options: {
      questionCount: number;
      includeNPS: boolean;
      includeEmoji: boolean;
      includeText: boolean;
      language: 'de' | 'en';
    }
  ): string {
    const lang = options.language === 'de' ? 'Deutsch' : 'English';

    return `Du bist ein Experte für Mentimeter-Umfragen und Feedback-Systeme.

Erstelle eine professionelle Feedback-Session basierend auf:
"${input}"

Generiere eine Session mit ${options.questionCount} Fragen in ${lang}.

WICHTIG: Antworte AUSSCHLIESSLICH mit einem JSON-Objekt in diesem Format:
{
  "title": "Kurzer prägnanter Titel (max. 60 Zeichen)",
  "description": "1-2 Sätze Beschreibung",
  "questions": [
    {
      "type": "nps" | "emoji_rating" | "multiple_choice" | "scale" | "text" | "ranking",
      "question": "Die Frage",
      "options": ["Option 1", "Option 2"], // nur für multiple_choice und ranking
      "scaleMin": 1, // nur für scale
      "scaleMax": 10, // nur für scale
      "scaleLabels": {"min": "Label", "max": "Label"}, // optional für scale
      "emojiSet": ["😞", "😐", "🙂", "😊", "😍"], // nur für emoji_rating
      "aiAnalysis": true, // nur für text
      "required": true,
      "order": 0
    }
  ],
  "settings": {
    "showLiveResults": true,
    "allowAnonymous": true,
    "requireEmail": false,
    "allowMultipleSubmissions": false
  }
}

Fragen-Mix:
${options.includeNPS ? '- 1 NPS-Frage (Weiterempfehlung 0-10)' : ''}
${options.includeEmoji ? '- 1 Emoji-Rating-Frage (Zufriedenheit)' : ''}
- 2-3 Multiple-Choice-Fragen (konkrete Themen)
- 1 Skala-Frage (1-10 Bewertung)
${options.includeText ? '- 1 Text-Frage (Verbesserungsvorschläge mit aiAnalysis: true)' : ''}

WICHTIG:
- Fragen müssen spezifisch zum Thema passen
- Antworte NUR mit dem JSON-Objekt, kein anderer Text
- Alle Fragen auf ${lang}
- Keine Markdown-Formatierung`;
  },

  /**
   * Validate and format the AI-generated result
   */
  validateAndFormatResult(result: any): {
    title: string;
    description: string;
    questions: Omit<Question, 'id'>[];
    settings: SessionSettings;
  } {
    // Ensure all required fields exist
    if (!result.title || !result.questions || !Array.isArray(result.questions)) {
      throw new Error('Invalid result structure');
    }

    return {
      title: result.title.substring(0, 100),
      description: result.description || '',
      questions: result.questions.map((q: any, index: number) => ({
        type: q.type as QuestionType,
        question: q.question,
        options: q.options || undefined,
        scaleMin: q.scaleMin || undefined,
        scaleMax: q.scaleMax || undefined,
        scaleLabels: q.scaleLabels || undefined,
        emojiSet: q.emojiSet || ['😞', '😐', '🙂', '😊', '😍'],
        aiAnalysis: q.aiAnalysis || false,
        required: q.required !== false,
        order: index
      })),
      settings: {
        showLiveResults: result.settings?.showLiveResults !== false,
        allowAnonymous: result.settings?.allowAnonymous !== false,
        requireEmail: result.settings?.requireEmail || false,
        allowMultipleSubmissions: result.settings?.allowMultipleSubmissions || false
      }
    };
  },

  /**
   * Fallback: Generate session using templates (when Gemini is not available)
   */
  generateSessionTemplate(
    input: string,
    options: {
      questionCount?: number;
      includeNPS?: boolean;
      includeEmoji?: boolean;
      includeText?: boolean;
    }
  ): {
    title: string;
    description: string;
    questions: Omit<Question, 'id'>[];
    settings: SessionSettings;
  } {
    const keywords = this.extractKeywords(input);
    const topic = keywords[0] || 'Session';

    const questions: Omit<Question, 'id'>[] = [];
    let order = 0;

    // NPS Question
    if (options.includeNPS !== false) {
      questions.push({
        type: 'nps',
        question: `Wie wahrscheinlich würdest du diese ${topic}-Session weiterempfehlen?`,
        scaleMin: 0,
        scaleMax: 10,
        required: true,
        order: order++
      });
    }

    // Emoji Rating
    if (options.includeEmoji !== false) {
      questions.push({
        type: 'emoji_rating',
        question: `Wie fühlst du dich nach der ${topic}-Session?`,
        emojiSet: ['😞', '😐', '🙂', '😊', '😍'],
        required: true,
        order: order++
      });
    }

    // Multiple Choice
    questions.push({
      type: 'multiple_choice',
      question: 'Was fandest du am wertvollsten?',
      options: [
        'Praxis-Beispiele',
        'Theoretischer Hintergrund',
        'Diskussion & Q&A',
        'Material & Tools'
      ],
      required: true,
      order: order++
    });

    // Scale Question
    questions.push({
      type: 'scale',
      question: 'Wie hilfreich war die Session?',
      scaleMin: 1,
      scaleMax: 10,
      scaleLabels: { min: 'Nicht hilfreich', max: 'Sehr hilfreich' },
      required: true,
      order: order++
    });

    // Text Question
    if (options.includeText !== false) {
      questions.push({
        type: 'text',
        question: 'Was können wir beim nächsten Mal verbessern?',
        aiAnalysis: true,
        required: false,
        order: order++
      });
    }

    return {
      title: `Feedback: ${topic}`,
      description: `Feedback-Session für ${input}`,
      questions: questions.slice(0, options.questionCount || 5),
      settings: {
        showLiveResults: true,
        allowAnonymous: true,
        requireEmail: false,
        allowMultipleSubmissions: false
      }
    };
  },

  /**
   * Extract keywords from input text
   */
  extractKeywords(input: string): string[] {
    const stopWords = ['der', 'die', 'das', 'ein', 'eine', 'und', 'oder', 'für', 'über', 'mit'];
    const words = input
      .toLowerCase()
      .split(/\s+/)
      .filter(w => w.length > 3 && !stopWords.includes(w));
    return words;
  }
};
