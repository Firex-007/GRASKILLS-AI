
import { Roadmap, QuizQuestion, ChatMessage } from "./types";
import { GoogleGenAI } from "@google/genai";

const API_PORT = 3000;
const IS_LOCALHOST = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_BASE = IS_LOCALHOST ? `http://localhost:${API_PORT}/api` : '/api';

async function handleRequest(endpoint: string, options: RequestInit = {}, timeoutMs: number = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    let data;
    const contentType = response.headers.get("content-type");
    try {
        if (contentType && contentType.includes("application/json")) {
            data = await response.json();
        } else {
            data = { error: await response.text() };
        }
    } catch (e) {
        data = { error: "Invalid response" };
    }

    if (!response.ok) {
      throw new Error(data.error || `Error: ${response.status}`);
    }

    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') throw new Error(`Timeout`);
    throw error;
  }
}

// --- AUTHENTICATION ---

export async function loginUser(email: string, password: string) {
  return handleRequest(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  }, 5000);
}

export async function registerUser(name: string, email: string, password: string) {
  return handleRequest(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  }, 5000);
}

export async function loginWithGoogleMock(name: string, email: string) {
  try {
    return await handleRequest(`${API_BASE}/auth/google-mock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, photoUrl: '' })
    }, 3000);
  } catch (e) {
    // Client-side fallback for demo
    const randomId = Math.random().toString(36).substr(2, 9);
    return {
      token: 'mock-token',
      user: { id: `local_${randomId}`, name, email, isGuest: true }
    };
  }
}

// --- CORE FEATURES ---

export async function generateRoadmap(skill: string, userId: string = 'guest'): Promise<Roadmap> {
  // 20s timeout on service layer (UI handles the race at 15s)
  return handleRequest(`${API_BASE}/ai/generate-roadmap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skill, userId })
  }, 20000); 
}

export async function generateQuiz(skill: string, taskTitle: string, taskDescription: string): Promise<QuizQuestion[]> {
  return handleRequest(`${API_BASE}/ai/generate-quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skill, taskTitle, taskDescription })
  }, 20000);
}

export async function completeTaskOnServer(userId: string, roadmapId: string, taskId: string, hours: number) {
  try {
    return await handleRequest(`${API_BASE}/user/task/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, roadmapId, taskId, hours })
    }, 5000);
  } catch (e) {
    return { success: true, newStats: null };
  }
}

export async function getDashboardData(userId: string) {
  return handleRequest(`${API_BASE}/user/dashboard/${userId}`, {}, 5000);
}

// --- REAL-TIME TUTOR ---

const apiKey = process.env.API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function getTutorResponse(
  skill: string, 
  currentWeek: number, 
  currentTask: string, 
  history: ChatMessage[], 
  userInput: string
): Promise<string> {
  if (!ai) return "API Key missing. Cannot connect to Tutor.";
  
  try {
    const recentHistory = history.slice(-6).map(msg => 
       `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.text}`
    ).join('\n');

    const prompt = `
      Act as a Tutor for "${skill}".
      Current Task: "${currentTask}" (Week ${currentWeek}).
      
      History:
      ${recentHistory}
      
      Student: "${userInput}"
      
      Keep answer under 3 sentences. Be helpful.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });

    return response.text || "I'm thinking...";
  } catch (e: any) {
    return "I'm having trouble connecting. Try again.";
  }
}
