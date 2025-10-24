import React, { useState } from 'react';
import { VideoTone, VideoFormat, VideoLength, PresentationFormat, VideoPurpose, CombinedStyle } from '../types';

interface OptionButtonProps<T> {
  options: T[];
  selected: T | T[];
  onSelect: (option: T) => void;
  title: string;
  multiSelect?: boolean;
}

const OptionGroup = <T extends string>({ options, selected, onSelect, title, multiSelect = false }: OptionButtonProps<T>) => (
  <div>
    <h4 className="text-md font-semibold text-gray-400 mb-3">{title}</h4>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = multiSelect
            ? (selected as T[]).includes(option)
            : selected === option;
        
        return (
            <button
                key={option}
                onClick={() => onSelect(option)}
                className={`px-3 py-1.5 text-sm rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                isSelected
                    ? 'bg-teal-600 text-white font-semibold shadow-md focus:ring-teal-500'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600 focus:ring-gray-500'
                }`}
            >
                {option}
            </button>
        );
      })}
    </div>
  </div>
);

interface IdeaInputFormProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: () => void;
  isLoading: boolean;
  targetAudience: string;
  onTargetAudienceChange: (value: string) => void;
  videoTones: VideoTone[];
  onVideoToneChange: (tone: VideoTone) => void;
  videoFormat: VideoFormat;
  onVideoFormatChange: (format: VideoFormat) => void;
  videoLength: VideoLength;
  onVideoLengthChange: (length: VideoLength) => void;
  presentationFormat: PresentationFormat;
  onPresentationFormatChange: (format: PresentationFormat) => void;
  videoPurposes: VideoPurpose[];
  onVideoPurposeChange: (purpose: VideoPurpose) => void;
  combinedStyles: CombinedStyle[];
  onCombinedStyleChange: (style: CombinedStyle) => void;
}

const allCombinedStyles: CombinedStyle[] = [
    'Corporate & Chuyên nghiệp', 'Kể chuyện công trình', 'Testimonial Khách hàng', 'Hướng dẫn Kỹ thuật', 'Quảng cáo ngắn (CTA)',
    'Hài hước (Funny / Parody)', 'Cảm hứng – truyền cảm (Inspirational)', 'So sánh – đối lập (Comparison)', 'Thực nghiệm (Experiment)', 'Hướng dẫn nhanh (Quick Tips)'
];
const allVideoTones: VideoTone[] = ['Chuyên nghiệp', 'Chân thật', 'Gần gũi', 'Vui nhộn', 'Truyền cảm hứng', 'Kịch tính'];
const allVideoFormats: VideoFormat[] = ['1:1 (Vuông)', '9:16 (Dọc)', '16:9 (Ngang)'];
const allVideoLengths: VideoLength[] = ['Video ngắn (30–60 giây)', 'Video dài (2–5 phút)'];
const allPresentationFormats: PresentationFormat[] = ['Video có lời thoại (Scripted)', 'Video không lời thoại (Visual only)', 'Video kết hợp motion graphic / infographic', 'Video POV (góc nhìn cá nhân)'];
const allVideoPurposes: VideoPurpose[] = ['Video giới thiệu sản phẩm', 'Video hướng dẫn (Tutorial)', 'Video review / thực tế', 'Video giải trí – giáo dục (Edutainment)', 'Video thử nghiệm / challenge', 'Video testimonial / case study', 'Video thương hiệu (Brand intro)'];


const IdeaInputForm: React.FC<IdeaInputFormProps> = ({ 
    value, onChange, onSubmit, isLoading,
    targetAudience, onTargetAudienceChange,
    videoTones, onVideoToneChange,
    videoFormat, onVideoFormatChange,
    videoLength, onVideoLengthChange,
    presentationFormat, onPresentationFormatChange,
    videoPurposes, onVideoPurposeChange,
    combinedStyles, onCombinedStyleChange
}) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="mb-8">
      <label htmlFor="idea-input" className="block text-lg font-semibold text-gray-300 mb-3">
        Nhập ý tưởng video của bạn
      </label>
      <textarea
        id="idea-input"
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        placeholder="VD: Một video cho thấy sự nguy hiểm của việc thấm dột và cách công ty chúng tôi cung cấp giải pháp đáng tin cậy, kết thúc bằng cảnh một gia đình hạnh phúc trong ngôi nhà an toàn."
        className="w-full h-40 p-4 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none text-gray-200 placeholder-gray-500"
        disabled={isLoading}
      />
      
      {/* Advanced Options */}
      <div className="mt-4">
        <button onClick={() => setIsAdvancedOpen(!isAdvancedOpen)} className="text-sm text-blue-400 hover:text-blue-300 flex items-center">
            Tùy chỉnh nâng cao
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-4 h-4 ml-1 transition-transform duration-300 ${isAdvancedOpen ? 'rotate-180' : ''}`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
        </button>
        {isAdvancedOpen && (
             <div className="mt-4 p-6 bg-gray-800 rounded-lg border border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8 animate-fade-in">
                <div className="md:col-span-2">
                    <label htmlFor="target-audience-input" className="block text-md font-semibold text-gray-400 mb-3">Đối tượng người xem muốn hướng tới</label>
                    <input
                        id="target-audience-input"
                        type="text"
                        value={targetAudience}
                        onChange={(e) => onTargetAudienceChange(e.target.value)}
                        placeholder="VD: chủ nhà, thợ xây, kỹ sư, đại lý vật liệu..."
                        className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-200 placeholder-gray-500"
                    />
                </div>
                <div className="md:col-span-2">
                    <OptionGroup title="Phong cách Video & Sáng tạo" options={allCombinedStyles} selected={combinedStyles} onSelect={onCombinedStyleChange} multiSelect />
                </div>
                 <div className="md:col-span-2">
                    <OptionGroup title="Mục đích Video" options={allVideoPurposes} selected={videoPurposes} onSelect={onVideoPurposeChange} multiSelect />
                </div>
                <div className="md:col-span-2">
                    <OptionGroup title="Tông giọng" options={allVideoTones} selected={videoTones} onSelect={onVideoToneChange} multiSelect />
                </div>
                 <div className="md:col-span-2">
                    <OptionGroup title="Hình thức thể hiện" options={allPresentationFormats} selected={presentationFormat} onSelect={onPresentationFormatChange} />
                </div>
                <div>
                    <OptionGroup title="Định dạng Video" options={allVideoFormats} selected={videoFormat} onSelect={onVideoFormatChange} />
                </div>
                <div>
                    <OptionGroup title="Độ dài Video" options={allVideoLengths} selected={videoLength} onSelect={onVideoLengthChange} />
                </div>
             </div>
        )}
      </div>


      <div className="flex justify-end items-center mt-6">
         <p className="text-sm text-gray-500 mr-4">
            Mẹo: Dùng Ctrl+Enter hoặc Cmd+Enter để gửi
        </p>
        <button
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-800"
        >
          {isLoading ? 'Đang tạo...' : 'Tạo Kịch bản'}
        </button>
      </div>
    </div>
  );
};

export default IdeaInputForm;