export interface Scene {
  sceneNumber: number;
  duration: string;
  description: string;
  textToSpeech: string;
}

export interface DetailedScriptSections {
  hook: string;
  mainContent: string;
  cta: string;
}

export interface VideoScript {
  scriptOverview: string;
  detailedScriptSections: DetailedScriptSections;
  hook: Scene[];
  mainContent: Scene[];
  cta: Scene[];
  thumbnailSuggestions: string[];
}

export type VideoTone = 'Chuyên nghiệp' | 'Chân thật' | 'Gần gũi' | 'Vui nhộn' | 'Truyền cảm hứng' | 'Kịch tính';
export type VideoFormat = '1:1 (Vuông)' | '9:16 (Dọc)' | '16:9 (Ngang)';
export type VideoLength = 'Video ngắn (30–60 giây)' | 'Video dài (2–5 phút)';
export type PresentationFormat = 'Video có lời thoại (Scripted)' | 'Video không lời thoại (Visual only)' | 'Video kết hợp motion graphic / infographic' | 'Video POV (góc nhìn cá nhân)';
export type VideoPurpose = 'Video giới thiệu sản phẩm' | 'Video hướng dẫn (Tutorial)' | 'Video review / thực tế' | 'Video giải trí – giáo dục (Edutainment)' | 'Video thử nghiệm / challenge' | 'Video testimonial / case study' | 'Video thương hiệu (Brand intro)';

// Merged VideoStyle and CreativeStyle into a single multi-select type
export type CombinedStyle =
  // Formerly VideoStyle
  'Corporate & Chuyên nghiệp' |
  'Kể chuyện công trình' |
  'Testimonial Khách hàng' |
  'Hướng dẫn Kỹ thuật' |
  'Quảng cáo ngắn (CTA)' |
  // Formerly CreativeStyle
  'Hài hước (Funny / Parody)' |
  'Cảm hứng – truyền cảm (Inspirational)' |
  'So sánh – đối lập (Comparison)' |
  'Thực nghiệm (Experiment)' |
  'Hướng dẫn nhanh (Quick Tips)';
