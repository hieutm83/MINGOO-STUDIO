// FIX: Add GenerateVideosResponse to import
import { GoogleGenAI, Modality, Part, Operation, GenerateContentResponse, GenerateVideosResponse } from "@google/genai";
import type { ImageFile } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const qualityMap = {
    '2K': { en: '2K resolution (2048 x 1080 pixels)', vi: 'độ phân giải 2K (2048 x 1080 pixel)' },
    '4K': { en: '4K UHD resolution (3840 x 2160 pixels)', vi: 'độ phân giải 4K UHD (3840 x 2160 pixel)' },
    '8K': { en: '8K UHD resolution (7680 x 4320 pixels)', vi: 'độ phân giải 8K UHD (7680 x 4320 pixel)' },
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

const extractImageFromResponse = (response: GenerateContentResponse): string | null => {
    if (response?.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }
    }
    return null;
};

interface TryOnOptions {
    background: string;
    pose: string;
    style: string;
    aspectRatio: string;
    notes: string;
    numberOfImages: number;
    quality: string;
}

export const generateVirtualTryOnImage = async (
    modelImage: ImageFile,
    clothingImages: ImageFile[],
    accessoryImages: ImageFile[],
    options: TryOnOptions,
    language: 'en' | 'vi'
): Promise<string[]> => {

    const modelImageBase64 = await fileToBase64(modelImage.file);
    const clothingImagesBase64 = await Promise.all(clothingImages.map(img => fileToBase64(img.file)));
    const accessoryImagesBase64 = await Promise.all(accessoryImages.map(img => fileToBase64(img.file)));

    let prompt = language === 'vi' ? `Nhiệm vụ: Tạo một bức ảnh thời trang chân thực, chất lượng cao.
- Sử dụng người mẫu từ ảnh đầu tiên.
- YÊU CẦU CỰC KỲ QUAN TRỌNG: BẮT BUỘC phải giữ lại 100% khuôn mặt của người mẫu từ ảnh gốc. Không được thay đổi bất kỳ đặc điểm, biểu cảm hay danh tính nào trên khuôn mặt của họ.
- Mặc cho người mẫu các trang phục từ các ảnh quần áo.
- Thêm các phụ kiện từ các ảnh phụ kiện.
- Kết hợp tất cả các yếu tố một cách liền mạch và tự nhiên.
` : `Task: Create a realistic, high-quality fashion photograph.
- Use the model from the first image.
- CRITICAL REQUIREMENT: You MUST preserve the model's face from the original photo with 100% accuracy. Do not change their facial features, expression, or identity in any way.
- Dress the model in the garments from the clothing images.
- Add the accessories from the accessory images.
- Combine all elements seamlessly and naturally.
`;

    if (options.pose !== 'Auto' && options.pose !== 'Keep Original Pose' && options.pose !== 'Tự động' && options.pose !== 'Giữ nguyên tư thế gốc') {
        prompt += language === 'vi' ? `- Tư thế của người mẫu: ${options.pose}.\n` : `- Model's pose: ${options.pose}.\n`;
    } else if (options.pose === 'Keep Original Pose' || options.pose === 'Giữ nguyên tư thế gốc') {
        prompt += language === 'vi' ? `- Giữ nguyên tư thế gốc của người mẫu từ ảnh gốc.\n` : `- Keep the model's original pose from the source image.\n`;
    }

    if (options.background !== 'Auto' && options.background !== 'Keep Original Background' && options.background !== 'Tự động' && options.background !== 'Giữ nguyên bối cảnh gốc') {
        prompt += language === 'vi' ? `- Bối cảnh (background): ${options.background}.\n` : `- Background: ${options.background}.\n`;
    } else if (options.background === 'Keep Original Background' || options.background === 'Giữ nguyên bối cảnh gốc') {
        prompt += language === 'vi' ? `- Giữ nguyên bối cảnh gốc từ ảnh người mẫu.\n` : `- Keep the original background from the model's photo.\n`;
    }
    
    if (options.style && options.style !== 'Auto' && options.style !== 'Tự động') {
        prompt += language === 'vi' ? `- Phong cách ảnh: ${options.style}.\n` : `- Photo style: ${options.style}.\n`;
    }

    if (options.aspectRatio && options.aspectRatio !== 'Keep' && options.aspectRatio !== 'Giữ nguyên') {
        prompt += language === 'vi' ? `- BẮT BUỘC: Tỉ lệ khung hình (aspect ratio) của ảnh kết quả phải là ${options.aspectRatio}.\n` : `- REQUIRED: The aspect ratio of the resulting image must be ${options.aspectRatio}.\n`;
    }
    
    if (options.quality !== 'Standard') {
        const qualityString = qualityMap[options.quality as keyof typeof qualityMap][language];
        prompt += language === 'vi' 
            ? `- BẮT BUỘC: Ảnh kết quả phải có chất lượng cực cao, sắc nét, với ${qualityString}.\n` 
            : `- REQUIRED: The resulting photo must be of extremely high quality and sharpness, with ${qualityString}.\n`;
    }

    if (options.notes) {
        prompt += language === 'vi' ? `- Ghi chú bổ sung quan trọng: ${options.notes}.\n` : `- Important additional notes: ${options.notes}.\n`;
    }

    prompt += language === 'vi' ? `\n- Bức ảnh cuối cùng phải có chất lượng tuyệt vời, sắc nét, và chuyên nghiệp, phù hợp cho tạp chí thời trang hoặc quảng cáo.` : `\n- The final photograph must be of excellent quality, sharp, and professional, suitable for a fashion magazine or advertisement.`;


    const parts: Part[] = [
        { text: prompt },
        { inlineData: { data: modelImageBase64, mimeType: modelImage.file.type } },
        ...clothingImagesBase64.map((data, index) => ({ inlineData: { data, mimeType: clothingImages[index].file.type } })),
        ...accessoryImagesBase64.map((data, index) => ({ inlineData: { data, mimeType: accessoryImages[index].file.type } })),
    ];

    const imageUrls: string[] = [];
    for (let i = 0; i < options.numberOfImages; i++) {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        const imageUrl = extractImageFromResponse(response);
        if (imageUrl) {
            imageUrls.push(imageUrl);
        }
    }

    if (imageUrls.length === 0) {
        throw new Error(language === 'vi' ? 'Không thể tạo bất kỳ ảnh nào. Vui lòng thử lại với ảnh hoặc tùy chọn khác.' : 'Could not generate any images. Please try again with different images or options.');
    }
    
    return imageUrls;
};


export const generateProductPhotoImage = async (
    productImage: ImageFile,
    category: string,
    customPrompt: string,
    numberOfImages: number,
    quality: string,
    aspectRatio: string,
    language: 'en' | 'vi'
): Promise<string[]> => {

    const productImageBase64 = await fileToBase64(productImage.file);
    
    let prompt = language === 'vi' ? `Nhiệm vụ: Tạo một bức ảnh sản phẩm chuyên nghiệp.
        - Lấy sản phẩm từ ảnh được cung cấp.
        - Đặt sản phẩm vào một bối cảnh đẹp, phù hợp với ngành hàng: "${category}".
        - Nếu có yêu cầu bổ sung, hãy thực hiện theo: "${customPrompt}". Nếu không, hãy sáng tạo một bối cảnh thật hấp dẫn và phù hợp.`
    : `Task: Create a professional product photograph.
        - Use the product from the provided image.
        - Place the product in a beautiful setting suitable for the category: "${category}".
        - If there are additional requests, follow them: "${customPrompt}". Otherwise, create a compelling and appropriate scene.`;
    
    if (aspectRatio) {
        prompt += language === 'vi' ? `\n- BẮT BUỘC: Tỉ lệ khung hình (aspect ratio) của ảnh kết quả phải là ${aspectRatio}.` : `\n- REQUIRED: The aspect ratio of the final image must be ${aspectRatio}.`;
    }

    if (quality !== 'Standard') {
        const qualityString = qualityMap[quality as keyof typeof qualityMap][language];
        prompt += language === 'vi' 
            ? `\n- BẮT BUỘC: Chất lượng ảnh đầu ra phải cực kỳ cao, sắc nét, với ${qualityString}.` 
            : `\n- REQUIRED: The output image quality must be extremely high, sharp, with ${qualityString}.`;
    }

    prompt += language === 'vi' ? `\n- Bức ảnh cuối cùng phải có chất lượng cao, ánh sáng tốt và bố cục chuyên nghiệp để sử dụng cho mục đích thương mại.` : `\n- The final photo must be high quality, with good lighting and professional composition for commercial use.`

    const parts: Part[] = [ { text: prompt }, { inlineData: { data: productImageBase64, mimeType: productImage.file.type } }];
    
    const imageUrls: string[] = [];
    for (let i = 0; i < numberOfImages; i++) {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        const imageUrl = extractImageFromResponse(response);
        if (imageUrl) {
            imageUrls.push(imageUrl);
        }
    }

    if (imageUrls.length === 0) {
        throw new Error(language === 'vi' ? 'Không thể tạo ảnh. Vui lòng thử lại với ảnh khác.' : 'Could not create image. Please try again with a different photo.');
    }
    return imageUrls;
};

export const editImage = async (
    base64ImageDataUrl: string,
    prompt: string,
    language: 'en' | 'vi'
): Promise<string> => {
    const [header, data] = base64ImageDataUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';

    const augmentedPrompt = prompt + (language === 'vi'
        ? "\n\n- YÊU CẦU CỰC KỲ QUAN TRỌNG: BẮT BUỘC phải giữ lại 100% khuôn mặt của người mẫu từ ảnh gốc. Không được thay đổi bất kỳ đặc điểm nào trên khuôn mặt của họ."
        : "\n\n- CRITICAL REQUIREMENT: You MUST preserve the model's face from the original photo with 100% accuracy. Do not change their facial features.");

    const imagePart = {
        inlineData: { data, mimeType },
    };
    const textPart = { text: augmentedPrompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    const imageUrl = extractImageFromResponse(response);
    if (!imageUrl) {
        throw new Error(language === 'vi' ? 'Không thể chỉnh sửa ảnh. Vui lòng thử lại.' : 'Could not edit the image. Please try again.');
    }
    return imageUrl;
};

// FIX: Update function signature to use Operation<GenerateVideosResponse> to resolve generic type error.
export const startVideoGeneration = async (base64ImageDataUrl: string, language: 'en' | 'vi'): Promise<Operation<GenerateVideosResponse>> => {
    const [header, data] = base64ImageDataUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
    
    const prompt = language === 'vi' 
        ? 'Làm cho người này và cảnh vật hoạt ảnh một cách tinh tế, giống như một bức ảnh sống (cinemagraph). Chuyển động phải mượt mà và tự nhiên. YÊU CẦU CỰC KỲ QUAN TRỌNG: BẮT BUỘC phải giữ lại 100% khuôn mặt và các đặc điểm của người mẫu. Không được thay đổi danh tính của họ.'
        : 'Make this person and the scene subtly animate, like a living photo (cinemagraph). The movement should be smooth and natural. CRITICAL REQUIREMENT: You MUST preserve the model\'s face and features with 100% accuracy. Do not alter their identity.';

    let operation = await ai.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: prompt,
        image: {
            imageBytes: data,
            mimeType: mimeType,
        },
        config: {
            numberOfVideos: 1
        }
    });
    return operation;
};

// FIX: Update function signature to use Operation<GenerateVideosResponse> to resolve generic type error.
export const getVideosOperationStatus = async (operation: Operation<GenerateVideosResponse>): Promise<Operation<GenerateVideosResponse>> => {
    const updatedOperation = await ai.operations.getVideosOperation({ operation: operation });
    return updatedOperation;
};

export const generateVirtualTryOnPrompt = async (
    options: { background: string, pose: string, style: string, notes: string },
    language: 'en' | 'vi'
): Promise<string> => {
    const { background, pose, style, notes } = options;
    const prompt = language === 'vi' ? `Bạn là một giám đốc nghệ thuật cho buổi chụp hình thời trang. Dựa trên các lựa chọn sau và ý tưởng ban đầu của người dùng, hãy viết một đoạn mô tả chi tiết, sống động và đầy cảm hứng để tạo ra một bức ảnh thời trang đỉnh cao. Nhiệm vụ của bạn là làm cho bức ảnh trở nên chuyên nghiệp hơn bằng cách xây dựng bối cảnh và không khí.

- Bối cảnh: "${background}"
- Tư thế người mẫu: "${pose}"
- Phong cách ảnh: "${style}"
- Ý tưởng ban đầu: "${notes}"

Quan trọng: Mô tả của bạn không được thay đổi người mẫu (đặc biệt là khuôn mặt), trang phục hay phụ kiện đã được cung cấp qua hình ảnh. Thay vào đó, hãy tập trung vào các yếu tố sau để làm phong phú thêm cho cảnh:
1.  **Không khí & Cảm xúc (Mood & Emotion):** Bức ảnh nên mang lại cảm giác gì? (ví dụ: sang trọng, bí ẩn, vui tươi, năng động, hoài cổ...).
2.  **Ánh sáng (Lighting):** Mô tả ánh sáng một cách chi tiết. (ví dụ: ánh nắng vàng óng lúc hoàng hôn, ánh sáng neon mờ ảo, ánh sáng studio sắc nét...).
3.  **Chi tiết bối cảnh (Scene Details):** Thêm các chi tiết nhỏ để làm bối cảnh sống động hơn. (ví dụ: những cánh hoa rơi nhẹ, hơi nước bốc lên từ ly cà phê, những vệt đèn xe mờ ảo...).
4.  **Tương tác của người mẫu (Model's Interaction):** Người mẫu tương tác với môi trường xung quanh như thế nào? (ví dụ: ánh mắt nhìn xa xăm, tay nhẹ nhàng chạm vào một bức tường rêu phong...).

Chỉ trả về duy nhất đoạn mô tả đó, không thêm bất kỳ lời chào hỏi hay giải thích nào khác. Nếu ý tưởng ban đầu trống, hãy tự do sáng tạo dựa trên các lựa chọn còn lại.`
    : `You are an art director for a fashion photoshoot. Based on the following selections and the user's initial idea, write a detailed, vivid, and inspiring description to generate a high-fashion photograph. Your task is to make the photo more professional by building out the scene and atmosphere.

- Background: "${background}"
- Model's Pose: "${pose}"
- Photo Style: "${style}"
- Initial Idea: "${notes}"

Important: Your description must not change the model (especially the face), clothing, or accessories, which will be provided via images. Instead, focus on enriching the scene with the following elements:
1.  **Mood & Emotion:** What feeling should the photo evoke? (e.g., luxurious, mysterious, playful, energetic, nostalgic...).
2.  **Lighting:** Describe the lighting in detail. (e.g., golden hour sunlight, hazy neon lights, crisp studio lighting...).
3.  **Scene Details:** Add small details to make the scene more alive. (e.g., gently falling petals, steam rising from a coffee cup, blurry car light trails...).
4.  **Model's Interaction:** How does the model interact with the environment? (e.g., a distant gaze, a hand gently touching a mossy wall...).

Return only the scene description, with no greetings or other explanations. If the initial idea is blank, feel free to be creative based on the other selections.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text.trim();
};

export const generateCreativePrompt = async (
    category: string,
    initialPrompt: string,
    language: 'en' | 'vi'
): Promise<string> => {
    const prompt = language === 'vi' ? `Bạn là một trợ lý sáng tạo cho nhiếp ảnh gia sản phẩm. Dựa trên ngành hàng "${category}" và ý tưởng ban đầu của người dùng là "${initialPrompt}", hãy viết một đoạn mô tả bối cảnh (prompt) thật chi tiết, sống động và chuyên nghiệp để tạo ra một bức ảnh sản phẩm tuyệt đẹp.
    
    Hãy tập trung vào các yếu-tố sau:
    1.  **Bối cảnh (Setting):** Mô tả không gian xung quanh sản phẩm. (ví dụ: trên một tảng đá rêu phong trong khu rừng, trên bàn cafe bằng gỗ sồi, bay lơ lửng giữa những đám mây, v.v.)
    2.  **Ánh sáng (Lighting):** Mô tả nguồn sáng và chất lượng ánh sáng. (ví dụ: ánh nắng buổi sớm dịu nhẹ xuyên qua cửa sổ, ánh sáng studio mềm mại, ánh đèn neon rực rỡ, v.v.)
    3.  **Góc máy (Camera Angle):** Gợi ý góc chụp. (ví dụ: chụp cận cảnh, góc máy từ trên xuống, góc máy ngang tầm mắt, v.v.)
    4.  **Bảng màu (Color Palette):** Gợi ý các màu sắc chủ đạo trong ảnh. (ví dụ: tông màu đất ấm áp, màu pastel nhẹ nhàng, màu tương phản mạnh, v.v.)
    5.  **Chi tiết bổ sung:** Các vật thể phụ, kết cấu, không khí chung của bức ảnh.
    
    Chỉ trả về duy nhất đoạn mô tả bối cảnh đó, không thêm bất kỳ lời chào hỏi hay giải thích nào khác.`
    : `You are a creative assistant for a product photographer. Based on the product category "${category}" and the user's initial idea "${initialPrompt}", write a very detailed, vivid, and professional scene description (prompt) to generate a beautiful product photo.
    
    Focus on the following elements:
    1.  **Setting:** Describe the space around the product (e.g., on a mossy rock in a forest, on an oak coffee table, floating among clouds, etc.).
    2.  **Lighting:** Describe the light source and quality (e.g., soft morning sunlight through a window, soft studio lighting, vibrant neon lights, etc.).
    3.  **Camera Angle:** Suggest a camera angle (e.g., close-up, top-down, eye-level, etc.).
    4.  **Color Palette:** Suggest the main colors in the photo (e.g., warm earth tones, soft pastels, high contrast colors, etc.).
    5.  **Additional Details:** Ancillary objects, textures, the overall mood of the photo.
    
    Return only the scene description, with no greetings or other explanations.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text.trim();
};