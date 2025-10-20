import React from 'react';

interface ListeningViewProps {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  isLoadingFeedback: boolean;
  error: string | null;
}

const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a3 3 0 00-3 3v8a3 3 0 006 0V5a3 3 0 00-3-3z"></path>
    <path d="M19 10v2a7 7 0 01-14 0v-2H3v2a9 9 0 008 8.94V23h2v-2.06A9 9 0 0021 12v-2h-2z"></path>
  </svg>
);

const ListeningView: React.FC<ListeningViewProps> = ({
  isListening,
  transcript,
  startListening,
  stopListening,
  isLoadingFeedback,
  error,
}) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-yellow-500/20 rounded-lg p-8 flex flex-col items-center shadow-2xl shadow-yellow-500/10">
      <h2 className="text-3xl text-slate-300 mb-2">Prononcez une formule magique</h2>
      <p className="text-lg text-slate-400 mb-8">Appuyez sur le microphone et parlez distinctement.</p>

      <div className="my-8">
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={isLoadingFeedback}
          className={`relative rounded-full p-8 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-yellow-400/50 ${
            isListening 
              ? 'bg-red-600 hover:bg-red-500 text-white' 
              : 'bg-yellow-600 hover:bg-yellow-500 text-slate-900'
          } ${isLoadingFeedback ? 'opacity-50 cursor-not-allowed' : ''}`}
          aria-label={isListening ? "Arrêter l'enregistrement" : "Commencer l'enregistrement"}
        >
          {isListening && <span className="absolute inset-0 rounded-full bg-red-500 animate-ping"></span>}
          <MicrophoneIcon className="h-12 w-12" />
        </button>
      </div>

      <div className="h-16 flex items-center justify-center w-full">
        {isLoadingFeedback ? (
          <div className="flex flex-col items-center">
             <div className="w-8 h-8 border-4 border-t-transparent border-yellow-400 rounded-full animate-spin"></div>
             <p className="mt-2 text-slate-300">Le professeur analyse votre diction...</p>
          </div>
        ) : (
          <p className="text-2xl text-white h-full min-h-[2rem]" aria-live="polite">{transcript || (isListening ? 'Écoute...' : "Prêt à lancer un sort...")}</p>
        )}
      </div>
      {error && <p className="text-red-400 mt-4" role="alert">{error}</p>}
    </div>
  );
};

export default ListeningView;
