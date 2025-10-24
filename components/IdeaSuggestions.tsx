import React from 'react';

interface IdeaSuggestionsProps {
  ideas: string[];
  onIdeaClick: (idea: string) => void;
  onRefresh: () => void;
}

const IdeaSuggestions: React.FC<IdeaSuggestionsProps> = ({ ideas, onIdeaClick, onRefresh }) => {
  return (
    <div className="mt-8 border-t border-gray-700 pt-6 animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-300">
          Gợi ý ý tưởng video (Viral Ideas)
        </h3>
        <button
          onClick={onRefresh}
          className="flex items-center text-sm text-blue-400 hover:text-blue-300 transition-colors"
          aria-label="Refresh ideas"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 11.667 0l3.182-3.182m0-11.667a8.25 8.25 0 0 0-11.667 0L2.985 7.985m11.667 0-3.182 3.182" />
          </svg>
          Làm mới
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        {ideas.map((idea, index) => (
          <button
            key={index}
            onClick={() => onIdeaClick(idea)}
            className="px-4 py-2 bg-gray-700 text-gray-300 rounded-full text-sm hover:bg-teal-600 hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-gray-800"
          >
            {idea}
          </button>
        ))}
      </div>
    </div>
  );
};

export default IdeaSuggestions;
