import React from 'react';
import CopyButton from './CopyButton';

interface ScenePrompt {
  scene: number;
  image_prompt: string;
  motion_prompt: string;
}

interface JsonDisplayProps {
  prompts: ScenePrompt[] | null;
  onNextStep: () => void;
  onGoBack: () => void;
}

const JsonDisplay: React.FC<JsonDisplayProps> = ({ prompts, onNextStep, onGoBack }) => {
  if (!prompts) {
    return <div>No prompts generated.</div>;
  }

  const fullJsonString = JSON.stringify(prompts, null, 2);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
          Generated Prompt JSON
        </h3>
        <div className="flex items-center">
          <span className="mr-2 text-sm text-gray-400 hidden sm:inline">Copy All Prompts:</span>
          <CopyButton textToCopy={fullJsonString} />
        </div>
      </div>

      <div className="space-y-4 max-h-[60vh] overflow-y-auto p-2 sm:p-4 bg-gray-900 rounded-lg border border-gray-700">
        {prompts.map((prompt) => (
          <div key={prompt.scene} className="bg-gray-800 p-4 rounded-md border border-gray-600">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-teal-300">Scene {prompt.scene}</h4>
              <CopyButton textToCopy={JSON.stringify(prompt, null, 2)} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-400">Image Prompt:</p>
              <pre className="mt-1 p-2 bg-gray-900/50 rounded-md text-xs text-gray-300 whitespace-pre-wrap font-mono">
                <code>{prompt.image_prompt}</code>
              </pre>
            </div>
            <div className="mt-3">
              <p className="text-sm font-semibold text-gray-400">Motion Prompt:</p>
              <pre className="mt-1 p-2 bg-gray-900/50 rounded-md text-xs text-gray-300 whitespace-pre-wrap font-mono">
                <code>{prompt.motion_prompt}</code>
              </pre>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-between items-center">
        <button
          onClick={onGoBack}
          className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-500 transition-colors duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-gray-800 flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 mr-2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
          Quay lại Chỉnh sửa
        </button>
        <button
          onClick={onNextStep}
          className="px-6 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-teal-800 flex items-center"
        >
          Confirm &amp; Create Video
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 ml-2">
            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default JsonDisplay;