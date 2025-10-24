import React, { useState, useEffect } from 'react';
import { VideoScript, Scene, DetailedScriptSections } from '../types';

// A new component for an editable scene
const EditableSceneRow: React.FC<{
  scene: Scene;
  onChange: (field: keyof Scene, value: string | number) => void;
}> = ({ scene, onChange }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 border-t border-gray-700 py-6 px-2 md:px-0">
            <div className="md:col-span-1 text-center flex flex-col items-center">
                <span className="text-sm text-gray-400">Scene</span>
                <span className="text-2xl font-bold text-blue-400">{scene.sceneNumber}</span>
                <span className="text-xs text-gray-500">{scene.duration}</span>
            </div>
            <div className="md:col-span-5">
                <label className="font-semibold text-teal-300 mb-2 block">Description</label>
                <textarea
                    value={scene.description}
                    onChange={(e) => onChange('description', e.target.value)}
                    className="w-full h-32 p-2 bg-gray-900 border border-gray-600 rounded-md text-sm text-gray-300 focus:ring-1 focus:ring-blue-500"
                />
            </div>
            <div className="md:col-span-6">
                <label className="font-semibold text-teal-300 mb-2 block">Text to Speech</label>
                <textarea
                    value={scene.textToSpeech}
                    onChange={(e) => onChange('textToSpeech', e.target.value)}
                    className="w-full h-32 p-2 bg-gray-900 border border-gray-600 rounded-md text-sm text-gray-300 focus:ring-1 focus:ring-blue-500"
                />
            </div>
        </div>
    );
};

// A component for rendering a section of scenes
const SceneSection: React.FC<{
  title: string;
  scenes: Scene[];
  onSceneChange: (sectionIndex: number, sceneIndex: number, field: keyof Scene, value: string | number) => void;
  sectionIndex: number;
}> = ({ title, scenes, onSceneChange, sectionIndex }) => (
    <div className="mt-8">
        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300 mb-2">
            {title}
        </h3>
        <div className="flex flex-col">
            {scenes.map((scene, index) => (
                <EditableSceneRow
                    key={scene.sceneNumber}
                    scene={scene}
                    onChange={(field, value) => onSceneChange(sectionIndex, index, field, value)}
                />
            ))}
        </div>
    </div>
);

interface ScriptDisplayProps {
  script: VideoScript;
  onNextStep: (finalScript: VideoScript) => void;
  thumbnailImages: { suggestion: string, imageUrl: string }[];
  isGeneratingThumbnails: boolean;
}

const ScriptDisplay: React.FC<ScriptDisplayProps> = ({ script, onNextStep, thumbnailImages, isGeneratingThumbnails }) => {
  const [editableScript, setEditableScript] = useState<VideoScript>(script);

  useEffect(() => {
    setEditableScript(script);
  }, [script]);

  const handleOverviewChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setEditableScript(prev => ({ ...prev, scriptOverview: e.target.value }));
  };

  const handleDetailedSectionChange = (section: keyof DetailedScriptSections, value: string) => {
    setEditableScript(prev => ({
        ...prev,
        detailedScriptSections: {
            ...prev.detailedScriptSections,
            [section]: value
        }
    }));
  };
  
  const handleSceneChange = (sectionIndex: number, sceneIndex: number, field: keyof Scene, value: string | number) => {
    setEditableScript(prev => {
        const newScript = { ...prev };
        const sections = ['hook', 'mainContent', 'cta'] as const;
        const sectionKey = sections[sectionIndex];
        
        if (newScript[sectionKey] && newScript[sectionKey][sceneIndex]) {
            const newScenes = [...newScript[sectionKey]];
            newScenes[sceneIndex] = { ...newScenes[sceneIndex], [field]: value };
            return { ...newScript, [sectionKey]: newScenes };
        }
        return newScript;
    });
  };

  const handleThumbnailChange = (index: number, value: string) => {
      setEditableScript(prev => {
          const newThumbnails = [...prev.thumbnailSuggestions];
          newThumbnails[index] = value;
          return { ...prev, thumbnailSuggestions: newThumbnails };
      });
  };

  return (
    <div className="mt-8 animate-fade-in">
      <div className="mb-8 p-6 bg-gray-900/50 rounded-lg border border-gray-700">
        <label className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300 mb-3 block">
          Tổng Quan Kịch Bản
        </label>
        <textarea
            value={editableScript.scriptOverview}
            onChange={handleOverviewChange}
            className="w-full h-24 p-2 bg-gray-900 border border-gray-600 rounded-md text-gray-300 leading-relaxed focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="mb-8 p-6 bg-gray-900/50 rounded-lg border border-gray-700">
        <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300 mb-4">
          Kịch Bản Chi Tiết Từng Phần
        </h3>
        <div className="space-y-4">
            <div>
                <label className="text-md font-semibold text-gray-400 mb-2 block">Phần Mở đầu (Hook)</label>
                <textarea
                    value={editableScript.detailedScriptSections.hook}
                    onChange={(e) => handleDetailedSectionChange('hook', e.target.value)}
                    className="w-full h-20 p-2 bg-gray-900 border border-gray-600 rounded-md text-gray-300 focus:ring-1 focus:ring-blue-500"
                />
            </div>
            <div>
                <label className="text-md font-semibold text-gray-400 mb-2 block">Phần Nội dung chính</label>
                <textarea
                    value={editableScript.detailedScriptSections.mainContent}
                    onChange={(e) => handleDetailedSectionChange('mainContent', e.target.value)}
                    className="w-full h-20 p-2 bg-gray-900 border border-gray-600 rounded-md text-gray-300 focus:ring-1 focus:ring-blue-500"
                />
            </div>
            <div>
                <label className="text-md font-semibold text-gray-400 mb-2 block">Phần Kết & Kêu gọi hành động (CTA)</label>
                <textarea
                    value={editableScript.detailedScriptSections.cta}
                    onChange={(e) => handleDetailedSectionChange('cta', e.target.value)}
                    className="w-full h-20 p-2 bg-gray-900 border border-gray-600 rounded-md text-gray-300 focus:ring-1 focus:ring-blue-500"
                />
            </div>
        </div>
      </div>

      <SceneSection title="Phần 1: Mở đầu (Hook)" scenes={editableScript.hook} onSceneChange={handleSceneChange} sectionIndex={0} />
      <SceneSection title="Phần 2: Nội dung chính" scenes={editableScript.mainContent} onSceneChange={handleSceneChange} sectionIndex={1} />
      <SceneSection title="Phần 3: Kết & Kêu gọi hành động (CTA)" scenes={editableScript.cta} onSceneChange={handleSceneChange} sectionIndex={2} />

      <div className="mt-8 p-6 bg-gray-900/50 rounded-lg border border-gray-700">
        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300 mb-4">
          Phần 4: Gợi Ý Thumbnail Thu Hút
        </h3>
        <div className="space-y-6">
            {editableScript.thumbnailSuggestions.map((suggestion, index) => {
                const generatedImage = thumbnailImages[index];
                return (
                    <div key={index} className="flex flex-col md:flex-row gap-4 items-start">
                        <div className="w-full md:w-56 flex-shrink-0">
                            <div className="aspect-video bg-gray-900 rounded-md flex items-center justify-center border border-gray-600">
                                {isGeneratingThumbnails && !generatedImage?.imageUrl ? (
                                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                ) : generatedImage?.imageUrl ? (
                                    <img src={generatedImage.imageUrl} alt={`Thumbnail for "${suggestion}"`} className="w-full h-full object-cover rounded-md" />
                                ) : (
                                    <div className="text-center text-gray-500 text-xs p-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        Image Preview
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="w-full">
                            <label className="text-sm font-semibold text-gray-400 mb-1 block">Gợi ý {index + 1}</label>
                            <textarea
                                value={suggestion}
                                onChange={(e) => handleThumbnailChange(index, e.target.value)}
                                className="w-full h-28 p-2 bg-gray-900 border border-gray-600 rounded-md text-gray-300 focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                );
            })}
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
            onClick={() => onNextStep(editableScript)}
            className="px-8 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-teal-800"
        >
          Xác nhận Kịch bản & Tạo JSON &rarr;
        </button>
      </div>
    </div>
  );
};

export default ScriptDisplay;