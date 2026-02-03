
import { GoogleGenAI, Type } from "@google/genai";
import { OCRResult } from '../types';

export const ocrService = {
  /**
   * Processes the form with a timeout and optimized vision parameters.
   */
  async processForm(file: File): Promise<OCRResult | null> {
    const TIMEOUT_MS = 25000; // 25 second fail-safe
    
    // Create a timeout promise
    const timeoutPromise = new Promise<null>((_, reject) => {
      setTimeout(() => reject(new Error('OCR_TIMEOUT')), TIMEOUT_MS);
    });

    try {
      // Race the processing against the timeout
      return await Promise.race([
        this._executeOCR(file),
        timeoutPromise
      ]) as OCRResult | null;
    } catch (error: any) {
      if (error.message === 'OCR_TIMEOUT') {
        console.error('OCR Process timed out.');
      } else {
        console.error('OCR Process error:', error);
      }
      return null;
    }
  },

  async _executeOCR(file: File): Promise<OCRResult | null> {
    try {
      // 1. Efficient Resizing (Max 1200px for speed while maintaining OCR quality)
      const base64Data = await this._resizeImage(file);
      
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        throw new Error('MISSING_API_KEY');
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const imagePart = {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data,
        },
      };

      const promptPart = {
        text: `ACT AS AN HR OCR SCANNER. EXTRACT DATA FROM THIS FORM INTO JSON. 
        FIELDS: fullName, email, department, role, salary, joinDate.
        - joinDate must be YYYY-MM-DD.
        - salary must be a number string.
        - If handwriting is messy, make your best guess.`
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [imagePart, promptPart] },
        config: {
          temperature: 0.1, // Low temp for factual extraction
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fullName: { type: Type.STRING },
              email: { type: Type.STRING },
              department: { type: Type.STRING },
              role: { type: Type.STRING },
              salary: { type: Type.STRING },
              joinDate: { type: Type.STRING },
            }
          }
        }
      });

      if (!response.text) throw new Error('EMPTY_RESPONSE');
      return JSON.parse(response.text);
    } catch (err) {
      throw err;
    }
  },

  /**
   * High-performance image resizing using modern Canvas APIs
   */
  async _resizeImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('CANVAS_CONTEXT_FAIL'));

        // Use high-quality interpolation
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        
        // Export with significant compression for speed
        const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        resolve(dataUrl.split(',')[1]);
      };
      img.onerror = () => reject(new Error('IMAGE_LOAD_FAIL'));
      img.src = URL.createObjectURL(file);
    });
  }
};
