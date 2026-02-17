import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImage = async (
  base64Image: string,
  prompt: string,
  mimeType: string = 'image/jpeg'
): Promise<string | null> => {
  try {
    // Clean the base64 string if it contains headers
    const data = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    return null;

  } catch (error) {
    console.error("Error editing image with Gemini:", error);
    throw error;
  }
};

export const generateFashionAdvice = async (
  prompt: string,
  userPreferences: string = "general fashion advice"
): Promise<string> => {
  try {
    // Using systemInstruction for better control over the AI persona as per guidelines.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Context: ${userPreferences}. User Question: ${prompt}`,
      config: {
        systemInstruction: "You are a high-end fashion stylist. Give short, punchy, and helpful advice.",
      },
    });
    return response.text || "I couldn't generate advice right now.";
  } catch (error) {
    console.error("Error generating advice:", error);
    return "Our stylist is currently busy. Please try again later.";
  }
};

export const generateVirtualTryOn = async (
  userImageBase64: string,
  productImageBase64: string,
  productName: string,
  productCategory: string
): Promise<string | null> => {
  try {
    const userImgData = userImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    const productImgData = productImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: userImgData } },
          { inlineData: { mimeType: 'image/jpeg', data: productImgData } },
          { text: `Perform a virtual try-on. The first image is the user. The second image is the fashion product: ${productName} (${productCategory}).
          
          Task: Generate a photorealistic image of the user from the first image wearing the product from the second image.
          
          Requirements:
          1. Retain the user's exact pose, body shape, face, and the original background.
          2. The product must fit the user naturally, respecting body proportions, shadows, and lighting.
          3. Replace the user's current clothing with the new product, handling folds and fit realistically.
          4. Ensure high quality and photorealism.` }
        ]
      }
    });

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Virtual Try-On Error:", error);
    throw error;
  }
};