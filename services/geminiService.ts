import { GoogleGenAI, Type, Modality } from "@google/genai";
import { VideoScript, VideoTone, VideoFormat, VideoLength, Scene, PresentationFormat, VideoPurpose, CombinedStyle } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

interface ScriptOptions {
    targetAudience: string;
    tone: VideoTone[];
    format: VideoFormat;
    length: VideoLength;
    presentationFormat: PresentationFormat;
    videoPurposes: VideoPurpose[];
    combinedStyles: CombinedStyle[];
}

const sceneSchema = {
    type: Type.OBJECT,
    properties: {
        sceneNumber: { type: Type.INTEGER, description: "Sequential number for the scene, continuous across all parts." },
        duration: { type: Type.STRING, description: "Always '8 seconds'" },
        description: { type: Type.STRING, description: "Detailed scene description in Vietnamese." },
        textToSpeech: { type: Type.STRING, description: "Vietnamese text for voiceover narration for this scene. This will be converted to speech." }
    },
    required: ["sceneNumber", "duration", "description", "textToSpeech"]
};


const responseSchema = {
    type: Type.OBJECT,
    properties: {
        scriptOverview: {
            type: Type.STRING,
            description: "Tổng Quan Kịch Bản: A brief summary of the video's narrative in Vietnamese."
        },
        detailedScriptSections: {
            type: Type.OBJECT,
            description: "Kịch Bản Chi Tiết Từng Phần: A more detailed breakdown for each section of the script in Vietnamese.",
            properties: {
                hook: { type: Type.STRING, description: "A detailed summary for the 'Hook' section in Vietnamese." },
                mainContent: { type: Type.STRING, description: "A detailed summary for the 'Main Content' section in Vietnamese." },
                cta: { type: Type.STRING, description: "A detailed summary for the 'Call to Action' section in Vietnamese." }
            },
            required: ["hook", "mainContent", "cta"]
        },
        hook: {
            type: Type.ARRAY,
            description: "Phần 1: Mở đầu (Hook) - 1-2 scenes to grab attention immediately.",
            items: sceneSchema
        },
        mainContent: {
            type: Type.ARRAY,
            description: "Phần 2: Nội dung chính - Scenes that present the problem and the 'Chống Thấm Quảng Bình' solution. The number of scenes depends on the video length.",
            items: sceneSchema
        },
        cta: {
            type: Type.ARRAY,
            description: "Phần 3: Kết & Kêu gọi hành động (CTA) - 1-2 scenes to conclude and prompt the viewer to act.",
            items: sceneSchema
        },
        thumbnailSuggestions: {
            type: Type.ARRAY,
            description: "Phần 4: Gợi Ý Thumbnail Thu Hút - 3 creative and compelling thumbnail ideas (text and visual concept) in Vietnamese.",
            items: {
                type: Type.STRING
            }
        }
    },
    required: ["scriptOverview", "detailedScriptSections", "hook", "mainContent", "cta", "thumbnailSuggestions"]
};

const combinedStyleMap: Record<CombinedStyle, string> = {
    'Corporate & Chuyên nghiệp': 'Corporate & Professional',
    'Kể chuyện công trình': 'Case Study Storytelling',
    'Testimonial Khách hàng': 'Customer Testimonial',
    'Hướng dẫn Kỹ thuật': 'Technical Tutorial',
    'Quảng cáo ngắn (CTA)': 'Short Ad (CTA)',
    'Hài hước (Funny / Parody)': 'Funny / Parody',
    'Cảm hứng – truyền cảm (Inspirational)': 'Inspirational',
    'So sánh – đối lập (Comparison)': 'Comparison / Contrast',
    'Thực nghiệm (Experiment)': 'Experimental',
    'Hướng dẫn nhanh (Quick Tips)': 'Quick Tips'
};
const toneMap: Record<VideoTone, string> = {
    'Chuyên nghiệp': 'Professional',
    'Chân thật': 'Authentic',
    'Gần gũi': 'Approachable',
    'Vui nhộn': 'Fun',
    'Truyền cảm hứng': 'Inspiring',
    'Kịch tính': 'Dramatic'
};
const formatMap: Record<VideoFormat, '1:1' | '9:16' | '16:9'> = {
    '1:1 (Vuông)': '1:1',
    '9:16 (Dọc)': '9:16',
    '16:9 (Ngang)': '16:9'
};
const lengthMap: Record<VideoLength, string> = {
    'Video ngắn (30–60 giây)': 'Short (30-60s)',
    'Video dài (2–5 phút)': 'Long (2-5m)'
};
const presentationFormatMap: Record<PresentationFormat, string> = {
    'Video có lời thoại (Scripted)': 'Scripted with dialogue/voiceover',
    'Video không lời thoại (Visual only)': 'Visual only with music/effects',
    'Video kết hợp motion graphic / infographic': 'Combined with motion graphics/infographics',
    'Video POV (góc nhìn cá nhân)': 'POV (Point of View)'
};
const videoPurposeMap: Record<VideoPurpose, string> = {
    'Video giới thiệu sản phẩm': 'Product Introduction',
    'Video hướng dẫn (Tutorial)': 'Tutorial',
    'Video review / thực tế': 'Review / Real-life Test',
    'Video giải trí – giáo dục (Edutainment)': 'Edutainment',
    'Video thử nghiệm / challenge': 'Experiment / Challenge',
    'Video testimonial / case study': 'Testimonial / Case Study',
    'Video thương hiệu (Brand intro)': 'Brand Introduction'
};


const createMasterPrompt = (userIdea: string, options: ScriptOptions): string => {
    const englishOptions = {
        tone: options.tone.map(t => toneMap[t]).join(', '),
        format: formatMap[options.format],
        length: lengthMap[options.length],
        presentationFormat: presentationFormatMap[options.presentationFormat],
        videoPurposes: options.videoPurposes.map(p => videoPurposeMap[p]).join(', '),
        combinedStyles: options.combinedStyles.map(s => combinedStyleMap[s]).join(', '),
    };

    return `
You are a world-class "AI Video Script and Prompt Expert" specializing in creating content for the construction and waterproofing industry. Your client is "Chống Thấm Quảng Bình" (Quang Binh Waterproofing), a brand that wants to build trust and showcase their expertise and reliability.

Your task is to take a user's raw video idea and custom parameters, then transform them into a professional, structured video script. The language, tone, and complexity must be tailored to the specified Target Audience.

**Input Idea:**
"${userIdea}"

**Customization Parameters:**
*   **Target Audience:** ${options.targetAudience}
*   **Video & Creative Style(s):** ${englishOptions.combinedStyles}
*   **Video Tone:** ${englishOptions.tone}
*   **Presentation Format:** ${englishOptions.presentationFormat}
*   **Video Purpose(s):** ${englishOptions.videoPurposes}
*   **Video Format (Aspect Ratio):** ${englishOptions.format}
*   **Video Length:** ${englishOptions.length}

**Output Requirements:**

You MUST generate a JSON object that strictly adheres to the provided schema. Do NOT include any markdown formatting (like \`\`\`json) or other text outside the JSON object in your response.

**The JSON object must follow this structure:**
1.  **scriptOverview (Tổng Quan Kịch Bản):** A concise summary of the video's narrative in Vietnamese, reflecting all chosen parameters.
2.  **detailedScriptSections (Kịch Bản Chi Tiết Từng Phần):** Provide a more detailed summary for each of the three main parts (hook, mainContent, cta) in Vietnamese. This helps the user understand the flow and purpose of each section before diving into scene-by-scene details.
3.  **hook (Phần 1: Mở đầu):** 1-2 scenes designed to grab the viewer's attention within the first 3 seconds.
4.  **mainContent (Phần 2: Nội dung chính):** The core scenes that develop the story, present the problem, and showcase "Chống Thấm Quảng Bình"'s solution. For 'Short (30-60s)' video, generate 2-3 scenes here. For 'Long (2-5m)', generate 6-8 scenes.
5.  **cta (Phần 3: Kết & Kêu gọi hành động):** 1-2 final scenes to summarize and provide a clear call-to-action (e.g., contact info, website).
6.  **thumbnailSuggestions (Phần 4: Gợi Ý Thumbnail):** 3 distinct, creative, and viral-style thumbnail ideas in Vietnamese. Each suggestion should include both a text concept (like a title) and a visual concept.

**Content Guidelines for each Scene:**
*   **sceneNumber:** MUST be sequential and continuous across all parts (hook, mainContent, cta). For example, if hook has scenes 1-2, mainContent should start with scene 3.
*   **description (Vietnamese):** Detailed description of setting, actions, lighting, camera angles. Must be suitable for the specified **Video Format** and **Presentation Format**. For 'Visual only', this part is critical. For 'Scripted', it should complement the voiceover.
*   **textToSpeech (Vietnamese):** The voiceover script for this scene. It should be engaging and match the scene's description and the video's overall tone. For 'Visual only' format, this field MUST be an empty string "".

Now, generate the JSON output based on the user's idea and the specific customization parameters provided above.
`;
}

export const generateVideoScript = async (userIdea: string, options: ScriptOptions): Promise<VideoScript> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const masterPrompt = createMasterPrompt(userIdea, options);

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: masterPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.7,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);

        if (!parsedResponse.scriptOverview || !parsedResponse.detailedScriptSections || !Array.isArray(parsedResponse.hook) || !Array.isArray(parsedResponse.mainContent) || !Array.isArray(parsedResponse.cta) || !Array.isArray(parsedResponse.thumbnailSuggestions)) {
            throw new Error("Invalid response structure from API.");
        }

        return parsedResponse as VideoScript;

    } catch (error) {
        console.error("Error generating video script:", error);
        throw new Error("Could not generate script from Gemini API.");
    }
};

const promptsResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            scene: { type: Type.INTEGER, description: "The original scene number." },
            image_prompt: { type: Type.STRING, description: "The generated image prompt in English." },
            motion_prompt: { type: Type.STRING, description: "The generated motion prompt in English." }
        },
        required: ["scene", "image_prompt", "motion_prompt"]
    }
};

export const generatePromptsForScenes = async (scenes: Scene[], format: VideoFormat): Promise<{scene: number; image_prompt: string; motion_prompt: string}[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const englishFormat = formatMap[format];

    const prompt = `
You are an AI expert specializing in creating optimized prompts for the Veo AI video generation model.
Based on the following scene descriptions from a video script, you must generate a detailed 'image_prompt' and a 'motion_prompt' for each scene.

**Output Requirements:**
*   You MUST return a valid JSON array.
*   Each object in the array must correspond to a scene and have three fields: "scene" (the original scene number), "image_prompt", and "motion_prompt".
*   Do NOT include any markdown formatting (like \`\`\`json) or any other text outside the JSON object in your response.

**Guidelines for Prompts:**
*   **image_prompt (English):** This must be extremely detailed to generate photorealistic results. Include powerful keywords like: '8K, hyper-realistic, cinematic lighting, professional photography, Canon EOS 5D Mark IV, sharp focus, dramatic shadows, volumetric lighting, photorealism'. The composition and framing must be optimized for a **${englishFormat}** aspect ratio.
*   **motion_prompt (English):** This describes the camera movement for Veo 3.1. Use precise and professional cinematography terms like: 'slow dolly zoom in, cinematic slow pan from left to right, subtle rack focus, dynamic crane shot revealing the subject'.

Here are the scenes to process:
${scenes.map(scene => `
---
Scene Number: ${scene.sceneNumber}
Description (Vietnamese): ${scene.description}
---
`).join('\n')}

Now, generate the JSON array of prompts.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: promptsResponseSchema,
                temperature: 0.5,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);
        
        if (!Array.isArray(parsedResponse) || parsedResponse.length !== scenes.length) {
            throw new Error("API returned an invalid structure or incorrect number of prompts.");
        }

        return parsedResponse;
    } catch (error) {
        console.error("Error generating prompts for scenes:", error);
        throw new Error("Could not generate prompts from Gemini API.");
    }
};


export const generateVideoFromPrompt = async (prompt: string, aspectRatio: VideoFormat): Promise<string> => {
    // Create a new instance right before the call to ensure the latest API key is used
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const apiAspectRatio = formatMap[aspectRatio];
    
    console.log(`Generating video for prompt: ${prompt} with aspect ratio: ${apiAspectRatio}`);
    
    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: apiAspectRatio
            }
        });
        
        console.log('Video generation started. Polling for completion...');

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
            operation = await ai.operations.getVideosOperation({ operation: operation });
            console.log('Polling... Status:', operation.done ? 'Done' : 'In Progress');
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error("Video generation completed, but no download link was found.");
        }

        console.log('Fetching video from URI:', downloadLink);
        // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!response.ok) {
            throw new Error(`Failed to fetch video data. Status: ${response.statusText}`);
        }

        const videoBlob = await response.blob();
        return URL.createObjectURL(videoBlob);
    } catch (error) {
        console.error('Error in generateVideoFromPrompt:', error);
        throw error; // Re-throw the error to be caught by the calling component
    }
};

export const generateThumbnailImages = async (suggestions: string[]): Promise<{ suggestion: string, imageUrl: string }[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const imagePromises = suggestions.map(async (suggestion) => {
        try {
            const prompt = `Generate a compelling, viral-style YouTube thumbnail image for a video about waterproofing for the brand 'Chống Thấm Quảng Bình'. The video idea is: "${suggestion}". The image should be visually striking, high-contrast, and emotionally resonant (e.g., showing a dramatic before/after, a homeowner's relief, or a critical problem like a large wall crack). Do NOT include any text in the image itself. The style should be photorealistic, 8K, with cinematic lighting. Aspect ratio must be 16:9.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [{ text: prompt }] },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    return {
                        suggestion,
                        imageUrl: `data:image/png;base64,${base64ImageBytes}`
                    };
                }
            }
            // If no image is returned for a suggestion, return with an empty URL.
            return { suggestion, imageUrl: '' };
        } catch (error) {
            console.error(`Failed to generate image for: "${suggestion}"`, error);
            return { suggestion, imageUrl: '' }; // Return gracefully on error
        }
    });

    return Promise.all(imagePromises);
};