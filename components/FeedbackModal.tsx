import React from 'react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  feedback: string;
  identifiedSpellName: string | null;
  transcript: string;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  feedback,
  identifiedSpellName,
  transcript
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-title"
    >
      <div
        className="bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-yellow-600/50 rounded-lg p-8 max-w-lg w-full text-center shadow-2xl shadow-yellow-500/20 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="feedback-title" className="text-3xl font-bold text-yellow-300 mb-4">Le verdict du Professeur</h2>
        
        <div className="text-left bg-slate-900/50 p-4 rounded-md mb-6">
            <p className="text-sm text-slate-400">Sortilège détecté : <span className="font-bold text-slate-200">{identifiedSpellName || 'Non identifié'}</span></p>
            <p className="text-sm text-slate-400">Votre prononciation : "<em className="text-slate-200">{transcript || '...'}</em>"</p>
        </div>

        <div className="text-lg text-slate-200 italic leading-relaxed border-l-4 border-yellow-600 pl-4 my-6">
          <p>"{feedback}"</p>
        </div>

        <button
          onClick={onClose}
          className="mt-6 bg-yellow-600 hover:bg-yellow-500 text-slate-900 font-bold py-2 px-6 rounded-lg transition-colors duration-300"
        >
          Entendu !
        </button>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default FeedbackModal;
