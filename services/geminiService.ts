import { GoogleGenAI, Type } from "@google/genai";
import { GeminiResponse, Spell } from "./types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY is not defined in environment variables");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function identifyAndEvaluateSpell(transcript: string, spells: Spell[]): Promise<GeminiResponse> {
  const spellList = spells.map(s => `- ${s.name} (prononciation: ${s.pronunciation})`).join('\n');

  const prompt = `
    Agissez en tant que Professeur Dumbledore. Un jeune étudiant en sorcellerie a tenté de lancer un sort.
    La prononciation de l'étudiant était : "${transcript}".

    Voici une liste de sortilèges connus :
    ${spellList}

    Votre double tâche est la suivante :
    1. Identifiez le sortilège le plus probable que l'étudiant essayait de prononcer à partir de la liste fournie. Si la prononciation est trop éloignée de tout sortilège connu, considérez-la comme non identifiable.
    2. Fournissez une évaluation douce, encourageante et constructive en français sur la prononciation du sortilège identifié.
        - Si la prononciation est parfaite pour le sort identifié, félicitez l'étudiant.
        - Si elle est incorrecte, identifiez gentiment la partie à améliorer (syllabe, intonation).
        - Si aucun sortilège n'est identifié, encouragez l'étudiant à parler plus clairement et à réessayer.

    Votre réponse doit être courte (2-4 phrases), sage, et parfaitement dans le personnage de Dumbledore.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    identifiedSpellName: {
                        type: Type.STRING,
                        description: "Le nom du sortilège identifié dans la liste. Doit être l'un des noms fournis, ou null si aucun ne correspond.",
                    },
                    feedback: {
                        type: Type.STRING,
                        description: "Vos commentaires constructifs de 2 à 4 phrases dans le style de Dumbledore."
                    }
                },
                required: ['identifiedSpellName', 'feedback']
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as GeminiResponse;
  } catch (error) {
    console.error("Error fetching feedback from Gemini API:", error);
    return {
        identifiedSpellName: null,
        feedback: "Il semble y avoir une perturbation dans les flux magiques. Je ne parviens pas à vous entendre clairement. Veuillez réessayer."
    };
  }
}
