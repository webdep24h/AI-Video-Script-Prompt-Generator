import React, { useState, useCallback, useEffect } from 'react';
import { VideoScript, Scene, VideoTone, VideoFormat, VideoLength, PresentationFormat, VideoPurpose, CombinedStyle } from './types';
import { generateVideoScript, generatePromptsForScenes, generateVideoFromPrompt, generateThumbnailImages } from './services/geminiService';
import Header from './components/Header';
import IdeaInputForm from './components/IdeaInputForm';
import ScriptDisplay from './components/ScriptDisplay';
import JsonDisplay from './components/JsonDisplay';
import VideoDisplay from './components/VideoDisplay';
import Loader from './components/Loader';
import ErrorMessage from './components/ErrorMessage';
import Stepper from './components/Stepper';
import IdeaSuggestions from './components/IdeaSuggestions';

type Step = 'idea' | 'script' | 'json' | 'video';

interface ScenePrompt {
  scene: number;
  image_prompt: string;
  motion_prompt: string;
}

interface ThumbnailImage {
    suggestion: string;
    imageUrl: string;
}

const ALL_SUGGESTIONS = [
  "Biến nhà ẩm mốc thành cung điện chỉ với một bước! (Before/After cực đỉnh)",
  "Sai lầm #1 khi tự chống thấm khiến bạn tốn cả gia tài.",
  "Cứu ngôi nhà của bạn khỏi 'cơn ác mộng' mùa mưa. Xem ngay!",
  "Thử thách 24h: Chống Thấm Quảng Bình đối mặt với trận rò rỉ tồi tệ nhất.",
  "Bạn sẽ không tin vào mắt mình! Màn lột xác chống thấm sân thượng ngoạn mục.",
  "Đừng để nước mắt 'rơi' trong nhà bạn. Giải pháp chống thấm triệt để là đây.",
  "Review cận cảnh công nghệ chống thấm 5 sao từ Chống Thấm Quảng Bình.",
  "Pha xử lý tường nứt, thấm dột 'đi vào lòng đất' của chuyên gia.",
  "Tại sao nhà mới xây vẫn bị thấm? Bí mật không ai nói cho bạn biết.",
  "Biến ban công 'bỏ đi' thành khu vườn chill sau khi chống thấm.",
  "Một ngày làm việc của đội ngũ Chống Thấm Quảng Bình: Chuyên nghiệp và Tận tâm.",
  "Thí nghiệm thực tế: Vật liệu chống thấm nào chịu được mưa bão Quảng Bình?",
  "Hậu quả kinh hoàng khi chọn đơn vị chống thấm giá rẻ.",
  "Quy trình chống thấm nhà vệ sinh từ A-Z: Nhanh gọn, hiệu quả, bảo hành 10 năm.",
  "Tạm biệt nồm ẩm! Tận hưởng không gian khô thoáng, an toàn cho cả gia đình."
];

const shuffleArray = (array: string[]) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
};


const App: React.FC = () => {
  const [userIdea, setUserIdea] = useState<string>('');
  const [videoScript, setVideoScript] = useState<VideoScript | null>(null);
  const [prompts, setPrompts] = useState<ScenePrompt[] | null>(null);
  const [videoUrls, setVideoUrls] = useState<{sceneNumber: number, url: string}[]>([]);
  const [suggestedIdeas, setSuggestedIdeas] = useState<string[]>([]);
  const [thumbnailImages, setThumbnailImages] = useState<ThumbnailImage[]>([]);
  const [isGeneratingThumbnails, setIsGeneratingThumbnails] = useState<boolean>(false);
  
  // State for advanced options
  const [targetAudience, setTargetAudience] = useState<string>('Chủ nhà đang xây/sửa nhà, thợ xây dựng, kỹ sư, đại lý vật liệu');
  const [videoTones, setVideoTones] = useState<VideoTone[]>(['Chuyên nghiệp']);
  const [videoFormat, setVideoFormat] = useState<VideoFormat>('16:9 (Ngang)');
  const [videoLength, setVideoLength] = useState<VideoLength>('Video ngắn (30–60 giây)');
  const [presentationFormat, setPresentationFormat] = useState<PresentationFormat>('Video có lời thoại (Scripted)');
  const [videoPurposes, setVideoPurposes] = useState<VideoPurpose[]>(['Video giới thiệu sản phẩm']);
  
  // Merged state for video and creative style
  const [combinedStyles, setCombinedStyles] = useState<CombinedStyle[]>(['Kể chuyện công trình']);


  const [currentStep, setCurrentStep] = useState<Step>('idea');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateSuggestions = useCallback(() => {
    const shuffled = shuffleArray(ALL_SUGGESTIONS);
    setSuggestedIdeas(shuffled.slice(0, 10));
  }, []);

  useEffect(() => {
    generateSuggestions();
  }, [generateSuggestions]);

  const handleSuggestionClick = (idea: string) => {
    setUserIdea(idea);
  };
  
  const handleMultiSelectChange = <T,>(
    value: T, 
    currentValues: T[], 
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
      setter(prev => {
          if (prev.includes(value)) {
              if (prev.length === 1) return prev; // Keep at least one selected
              return prev.filter(item => item !== value);
          } else {
              return [...prev, value];
          }
      });
  };

  const handleVideoTonesChange = (tone: VideoTone) => handleMultiSelectChange(tone, videoTones, setVideoTones);
  const handleVideoPurposesChange = (purpose: VideoPurpose) => handleMultiSelectChange(purpose, videoPurposes, setVideoPurposes);
  const handleCombinedStylesChange = (style: CombinedStyle) => handleMultiSelectChange(style, combinedStyles, setCombinedStyles);


  const handleGenerateScript = useCallback(async () => {
    if (!userIdea.trim()) {
      setError('Please enter a video idea.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setVideoScript(null);
    setThumbnailImages([]);
    setCurrentStep('idea');

    try {
      const script = await generateVideoScript(userIdea, {
          targetAudience: targetAudience,
          tone: videoTones,
          format: videoFormat,
          length: videoLength,
          presentationFormat: presentationFormat,
          videoPurposes: videoPurposes,
          combinedStyles: combinedStyles,
      });
      setVideoScript(script);
      setCurrentStep('script');
      
      // Start generating thumbnail images in the background
      setIsGeneratingThumbnails(true);
      try {
        const images = await generateThumbnailImages(script.thumbnailSuggestions);
        setThumbnailImages(images);
      } catch (thumbErr) {
        console.error("Failed to generate thumbnail images:", thumbErr);
        // Don't block the user, just log the error. The UI will show placeholders.
        setThumbnailImages(script.thumbnailSuggestions.map(s => ({ suggestion: s, imageUrl: '' })));
      } finally {
        setIsGeneratingThumbnails(false);
      }

    } catch (err) {
      console.error(err);
      setError('Failed to generate script. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [userIdea, targetAudience, videoTones, videoFormat, videoLength, presentationFormat, videoPurposes, combinedStyles]);

  const handleConfirmScriptAndGenerateJson = useCallback(async (finalScript: VideoScript) => {
    if (!finalScript) return;
    setVideoScript(finalScript);
    
    setIsLoading(true);
    setError(null);
    setCurrentStep('script');

    try {
      const allScenes = [...finalScript.hook, ...finalScript.mainContent, ...finalScript.cta];
      const generatedPrompts = await generatePromptsForScenes(allScenes, videoFormat);
      
      setPrompts(generatedPrompts);
      setCurrentStep('json');
    } catch (err) {
      console.error(err);
      setError('Failed to generate prompts from the script. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [videoFormat]);

  const handleGoBackToScript = () => {
    setCurrentStep('script');
  };
  
  const handleGoBackToJson = () => {
    setCurrentStep('json');
  };

  const handleGenerateVideos = useCallback(async () => {
    if (!prompts) return;

    // Veo API Key Check
    try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await window.aistudio.openSelectKey();
            // Assume success after prompt, but check again on actual failure
        }
    } catch (e) {
        console.error('API Key selection error:', e);
        setError('Could not verify API Key. Please select a key to proceed.');
        return;
    }
    
    setIsLoading(true);
    setError(null);
    setVideoUrls([]);
    setCurrentStep('video');

    try {
      for (const scenePrompt of prompts) {
        const prompt = `${scenePrompt.image_prompt}, ${scenePrompt.motion_prompt}`;
        const videoBlobUrl = await generateVideoFromPrompt(prompt, videoFormat);
        setVideoUrls(prev => [...prev, { sceneNumber: scenePrompt.scene, url: videoBlobUrl }]);
      }
    } catch (err) {
       console.error(err);
       let errorMessage = 'An unknown error occurred during video generation.';
       if (err instanceof Error) {
           if (err.message.includes('Requested entity was not found')) {
               errorMessage = 'Video generation failed. Your API key might be invalid. Please try selecting a different key.';
               // Optionally reset key state here if a mechanism exists
           } else {
               errorMessage = `Failed to generate videos: ${err.message}`;
           }
       }
       setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [prompts, videoFormat]);

  const renderContent = () => {
    if (isLoading && (currentStep === 'idea' || currentStep === 'script')) {
       const loaderText = currentStep === 'idea' 
        ? "Generating your cinematic script..." 
        : "Generating Image & Motion Prompts...";
      return <Loader text={loaderText} />;
    }
    if (error) {
      return <ErrorMessage message={error} />;
    }

    switch (currentStep) {
      case 'script':
        return videoScript && <ScriptDisplay 
            script={videoScript} 
            onNextStep={handleConfirmScriptAndGenerateJson}
            thumbnailImages={thumbnailImages}
            isGeneratingThumbnails={isGeneratingThumbnails}
          />;
      case 'json':
        return <JsonDisplay prompts={prompts} onNextStep={handleGenerateVideos} onGoBack={handleGoBackToScript} />;
      case 'video':
        const allScenesForVideo = videoScript ? [...videoScript.hook, ...videoScript.mainContent, ...videoScript.cta] : [];
        return <VideoDisplay scenes={allScenesForVideo} videoUrls={videoUrls} isLoading={isLoading} onGoBack={handleGoBackToJson} />;
      case 'idea':
      default:
        return (
          <>
            <IdeaInputForm
              value={userIdea}
              onChange={(e) => setUserIdea(e.target.value)}
              onSubmit={handleGenerateScript}
              isLoading={isLoading}
              // Pass down state and setters
              targetAudience={targetAudience}
              onTargetAudienceChange={setTargetAudience}
              videoTones={videoTones}
              onVideoToneChange={handleVideoTonesChange}
              videoFormat={videoFormat}
              onVideoFormatChange={setVideoFormat}
              videoLength={videoLength}
              onVideoLengthChange={setVideoLength}
              presentationFormat={presentationFormat}
              onPresentationFormatChange={setPresentationFormat}
              videoPurposes={videoPurposes}
              onVideoPurposeChange={handleVideoPurposesChange}
              // Pass down new combined style state and setter
              combinedStyles={combinedStyles}
              onCombinedStyleChange={handleCombinedStylesChange}
            />
            <IdeaSuggestions
              ideas={suggestedIdeas}
              onIdeaClick={handleSuggestionClick}
              onRefresh={generateSuggestions}
            />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-10 border border-gray-700">
          <h2 className="text-xl font-semibold text-center text-gray-400 mb-2">3-Step Idea-to-Video Process</h2>
          <Stepper currentStep={currentStep} />
          <div className="mt-8">
            {renderContent()}
          </div>
        </div>
        <footer className="text-center text-gray-500 mt-12 text-sm">
          <p>Powered by Google Gemini. Designed for "Chống Thấm Quảng Bình".</p>
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
            Veo API Billing Information
          </a>
        </footer>
      </main>
    </div>
  );
};

export default App;