import React, { useState, useEffect, useCallback } from 'react';
import { SPELLS } from './constants';
import { identifyAndEvaluateSpell } from './services/geminiService';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import SpellCard from './components/SpellCard';
import FeedbackModal from './components/FeedbackModal';
import ListeningView from './components/ListeningView';

const App: React.FC = () => {
  const [identifiedSpellName, setIdentifiedSpellName] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [isLoadingFeedback, setIsLoadingFeedback] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const {
    transcript,
    isListening,
    startListening,
    stopListening,
    error,
    resetTranscript
  } = useSpeechRecognition({ lang: 'fr-FR' });

  const handlePronunciationAttempt = useCallback(async (userAttempt: string) => {
    if (!userAttempt) {
      return; // Ne pas appeler l'API si le transcript est vide
    }
    setIsLoadingFeedback(true);
    setIdentifiedSpellName(null);
    setFeedback('');
    try {
      const { identifiedSpellName: spellName, feedback: geminiFeedback } = await identifyAndEvaluateSpell(userAttempt, SPELLS);
      setIdentifiedSpellName(spellName);
      setFeedback(geminiFeedback);
    } catch (e) {
      console.error(e);
      setIdentifiedSpellName(null);
      setFeedback("Il semble y avoir une interférence magique avec nos instruments... Veuillez réessayer plus tard.");
    } finally {
      setIsLoadingFeedback(false);
      setIsModalOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!isListening && transcript && !isLoadingFeedback && !isModalOpen) {
      handlePronunciationAttempt(transcript);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening, transcript]);

  const closeModal = () => {
    setIsModalOpen(false);
    resetTranscript();
    setIdentifiedSpellName(null);
    setFeedback('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-yellow-100 p-4 sm:p-8">
      <main className="container mx-auto max-w-4xl text-center">
        <header className="mb-12">
          <h1 className="text-4xl sm:text-6xl font-bold text-yellow-300 tracking-wider drop-shadow-lg">
            L'École de Prononciation du Professeur Dumbledore
          </h1>
          <p className="mt-4 text-lg text-slate-300">La maîtrise de la magie commence par la parole.</p>
        </header>

        <ListeningView
          isListening={isListening}
          transcript={transcript}
          startListening={startListening}
          stopListening={stopListening}
          isLoadingFeedback={isLoadingFeedback}
          error={error}
        />

        <div className="mt-20">
            <h2 className="text-3xl font-bold text-yellow-200 mb-8">Grimoire des Sorts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SPELLS.map((spell) => (
                <SpellCard key={spell.name} spell={spell} />
              ))}
            </div>
        </div>

        <FeedbackModal
          isOpen={isModalOpen}
          onClose={closeModal}
          feedback={feedback}
          identifiedSpellName={identifiedSpellName}
          transcript={transcript}
        />
      </main>
    </div>
  );
};

export default App;
