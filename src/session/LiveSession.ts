import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { AudioStreamer } from "../audio/AudioStreamer";
import { ToolExecutor, toolDefinitions } from "../tools/ToolExecutor";
import { NIRJA_SYSTEM_INSTRUCTION } from "../constants";

export type SessionState = 'disconnected' | 'connecting' | 'listening' | 'speaking' | 'error';

export class LiveSession {
  private ai: any;
  private session: any;
  private streamer: AudioStreamer;
  private toolExecutor: ToolExecutor;
  private state: SessionState = 'disconnected';
  private onStateChange: (state: SessionState) => void;
  private onError: (message: string) => void;

  constructor(
    onStateChange: (state: SessionState) => void,
    onError: (message: string) => void
  ) {
    this.onStateChange = onStateChange;
    this.onError = onError;
    this.streamer = new AudioStreamer((data) => this.sendAudio(data));
    this.toolExecutor = new ToolExecutor();
  }

  private setState(state: SessionState) {
    this.state = state;
    this.onStateChange(state);
  }

  async connect() {
    this.setState('connecting');
    try {
      // In published/shared apps, the key might be in different places
      const apiKey = (window as any).API_KEY || process.env.API_KEY || process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        throw new Error("API Key missing. Please select a paid key in the settings.");
      }

      // Create a fresh instance to ensure we use the latest key
      this.ai = new GoogleGenAI({ apiKey });
      
      this.session = await this.ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: NIRJA_SYSTEM_INSTRUCTION,
          tools: [{ functionDeclarations: toolDefinitions }],
        },
        callbacks: {
          onopen: () => {
            console.log("NIRJA: Session connected");
            this.setState('listening');
            this.streamer.start().catch(err => {
              console.error("Mic error:", err);
              this.setState('error');
              this.onError("Microphone access denied. Please allow mic access.");
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn) {
              this.setState('speaking');
              const parts = message.serverContent.modelTurn.parts;
              for (const part of parts) {
                if (part.inlineData?.data) {
                  this.streamer.enqueueAudio(part.inlineData.data);
                }
              }
            }

            if (message.serverContent?.interrupted) {
              this.streamer.cancelPlayback();
              this.setState('listening');
            }

            if (message.serverContent?.turnComplete) {
              this.setState('listening');
            }

            if (message.toolCall) {
              const responses = await Promise.all(
                message.toolCall.functionCalls.map(async (call: any) => ({
                  name: call.name,
                  response: await this.toolExecutor.execute(call.name, call.args),
                  id: call.id,
                }))
              );
              this.session.sendToolResponse({ functionResponses: responses });
            }
          },
          onclose: () => {
            console.log("NIRJA: Session closed");
            this.disconnect();
          },
          onerror: (err: any) => {
            console.error("Gemini Live Error:", err);
            this.setState('error');
            const message = err?.message || "Connection lost";
            
            if (message.includes("Requested entity was not found") || message.includes("API_KEY_INVALID")) {
              this.onError("Invalid API Key. Please select a paid key with billing enabled.");
            } else if (message.includes("quota")) {
              this.onError("API Quota exceeded. Please try again later.");
            } else {
              this.onError(message);
            }
          }
        }
      });
    } catch (error: any) {
      console.error("Connection failed:", error);
      this.setState('error');
      this.onError(error.message || "Failed to connect");
    }
  }

  private sendAudio(data: string) {
    if (this.session && this.state !== 'disconnected' && this.state !== 'error') {
      this.session.sendRealtimeInput({
        audio: { data, mimeType: 'audio/pcm;rate=16000' }
      });
    }
  }

  disconnect() {
    this.streamer.stop();
    this.session?.close();
    this.setState('disconnected');
  }

  getAmplitude() {
    return this.streamer.getAmplitude();
  }
}
