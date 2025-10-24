import React from 'react';
import { Scene } from '../types';
import Loader from './Loader';

interface VideoDisplayProps {
  scenes: Scene[];
  videoUrls: { sceneNumber: number, url: string }[];
  isLoading: boolean;
  onGoBack: () => void;
}

const VideoDisplay: React.FC<VideoDisplayProps> = ({ scenes, videoUrls, isLoading, onGoBack }) => {
  const currentlyGeneratingScene = scenes[videoUrls.length]?.sceneNumber;
  const totalScenes = scenes.length;

  if (isLoading && videoUrls.length < totalScenes) {
    const loadingText = `Generating video for scene ${currentlyGeneratingScene} of ${totalScenes}... This can take a few minutes.`;
    return (
        <div className="animate-fade-in">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                    Generating Videos...
                </h3>
                <button
                    onClick={onGoBack}
                    disabled={true}
                    className="px-6 py-2 bg-gray-700 text-white font-bold rounded-lg transition-colors duration-300 shadow-lg flex items-center cursor-not-allowed"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 mr-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                  </svg>
                  Back to Prompts
                </button>
            </div>
            <Loader text={loadingText} />
        </div>
    );
  }
  
  return (
    <div className="animate-fade-in">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                Generated Videos
            </h3>
            <button
                onClick={onGoBack}
                disabled={isLoading}
                className="px-6 py-2 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-500 transition-colors duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-gray-800 flex items-center disabled:bg-gray-700 disabled:cursor-not-allowed"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 mr-2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
              Back to Prompts
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenes.map(scene => {
                const video = videoUrls.find(v => v.sceneNumber === scene.sceneNumber);
                return (
                    <div key={scene.sceneNumber} className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden shadow-lg">
                        <div className="p-4">
                            <h4 className="font-bold text-lg text-teal-300">Scene {scene.sceneNumber}</h4>
                            <p className="text-xs text-gray-400 mt-1 h-10 overflow-hidden">{scene.description}</p>
                        </div>
                        <div className="aspect-video bg-gray-900 flex items-center justify-center">
                            {video ? (
                                <video src={video.url} controls className="w-full h-full" />
                            ) : (
                                <div className="text-center text-gray-500">
                                    {isLoading ? 'Waiting...' : 'Failed'}
                                </div>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    </div>
  );
};

export default VideoDisplay;