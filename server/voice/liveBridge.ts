import type { Server as HttpServer, IncomingMessage } from 'http';
import type { Duplex } from 'stream';
import {
  Behavior,
  FunctionResponseScheduling,
  GoogleGenAI,
  InteractionStatus,
  Modality,
  ThinkingLevel,
  Type,
  type FunctionDeclaration,
  type LiveServerMessage,
} from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import type { AnswerLanguage, JurisdictionId } from '../../src/types/legal';
import { processAssistantQuery } from '../assistantEngine';
import { SERVER_CONFIG } from '../config';
import { matchAuthoritiesApi } from '../authorityStore';
import { sanitizeUserText } from '../security';
import type { VoiceName } from './types';

const LEGAL_SEARCH_TOOL: FunctionDeclaration = {
  name: 'searchPakistaniLegalKnowledge',
  description:
    'Searches verified Pakistani federal and provincial statutes, citizen rights, and official complaint authorities (such as NCCIA 1799, Wafaqi Mohtasib 1055, Police 15, FOSPAH, Consumer Courts, Labour Courts). MUST be called before answering any Pakistani legal or complaint question.',
  behavior: Behavior.NON_BLOCKING,
  parameters: {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: 'Clear summary of the citizen legal question or complaint.',
      },
      jurisdiction: {
        type: Type.STRING,
        enum: ['federal', 'punjab', 'sindh', 'kp', 'balochistan', 'ict', 'gb', 'ajk'],
        description: 'Pakistani province or territory if known; otherwise federal.',
      },
      answerLanguage: {
        type: Type.STRING,
        enum: ['en', 'ur', 'roman_ur', 'sd', 'ps', 'pa'],
        description: 'Language requested by the citizen for the spoken explanation.',
      },
    },
    required: ['question'],
  },
};

function safeSend(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export function attachVoiceLiveWebSocket(httpServer: HttpServer): void {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });

  httpServer.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    const reqUrl = request.url || '';
    const pathname = reqUrl.split('?')[0];
    if (pathname !== '/api/v1/voice/live') {
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  });

  wss.on('connection', async (clientWs: WebSocket, request: IncomingMessage) => {
    if (
      !SERVER_CONFIG.voice.enabled ||
      !SERVER_CONFIG.aiEnabled ||
      !SERVER_CONFIG.geminiApiKey
    ) {
      safeSend(clientWs, {
        type: 'error',
        code: 'live_unavailable',
        message:
          'Continuous Live voice requires an active server Gemini API key. Use Push-to-Talk or text assistant mode.',
      });
      clientWs.close(1008, 'Live voice unavailable');
      return;
    }

    const baseProto = request.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const baseHost = request.headers.host || 'localhost';
    const urlObj = new URL(request.url || '/api/v1/voice/live', `${baseProto}://${baseHost}`);
    const rawLang = (urlObj.searchParams.get('answerLanguage') || 'en') as AnswerLanguage;
    const rawJur = (urlObj.searchParams.get('jurisdiction') || 'federal') as JurisdictionId;
    const rawVoice = (urlObj.searchParams.get('voiceName') || SERVER_CONFIG.voice.defaultVoice) as VoiceName;
    const voiceName: VoiceName = SERVER_CONFIG.voice.allowedVoices.includes(rawVoice)
      ? rawVoice
      : 'Kore';

    const ai = new GoogleGenAI({
      apiKey: SERVER_CONFIG.geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const sessionTimeoutTimer = setTimeout(() => {
      safeSend(clientWs, {
        type: 'error',
        code: 'session_timeout',
        message: 'Live voice session reached its safety duration limit.',
      });
      clientWs.close(1000, 'Session timeout');
    }, Math.min(SERVER_CONFIG.voice.sessionTimeoutSeconds, 600) * 1000);

    let liveSession: Awaited<ReturnType<typeof ai.live.connect>> | null = null;
    let closed = false;

    const cleanup = () => {
      if (closed) return;
      closed = true;
      clearTimeout(sessionTimeoutTimer);
      try {
        liveSession?.close();
      } catch {
        // ignore close errors
      }
      liveSession = null;
    };

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);

    try {
      const systemInstruction = [
        'You are Haqooq Pakistan AI Voice Assistant ("Speak Freely. Understand Your Rights.").',
        'Speak naturally, calmly, and respectfully in plain language. Avoid reading URLs or technical IDs aloud.',
        `Preferred output language is "${rawLang}" and starting jurisdiction context is "${rawJur}".`,
        'CRITICAL LEGAL GROUNDING RULE: Before giving legal guidance, statutory sections, rights, or complaint authorities on ANY Pakistani issue, you MUST call `searchPakistaniLegalKnowledge` and rely strictly on its verified sources and authority matches.',
        'If the user has not mentioned their province for a provincial matter (tenancy, labour, consumer protection, police, provincial ombudsman), ask briefly which province they are in.',
        'Always note that this is civic legal information, not formal advocate-client representation.',
      ].join(' ');

      liveSession = await ai.live.connect({
        model: SERVER_CONFIG.voice.liveModel,
        config: {
          responseModalities: [Modality.AUDIO],
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ functionDeclarations: [LEGAL_SEARCH_TOOL] }],
          systemInstruction,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (closed) return;
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              safeSend(clientWs, {
                type: 'input_transcript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              safeSend(clientWs, {
                type: 'output_transcript',
                text: content.outputTranscription.text,
              });
            }
            if (content?.interrupted) {
              safeSend(clientWs, { type: 'interrupted' });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend(clientWs, {
                  type: 'audio',
                  data: part.inlineData.data,
                  mimeType: part.inlineData.mimeType || 'audio/pcm;rate=24000',
                });
              }
            }

            if (content?.interactionStatus === InteractionStatus.IN_PROGRESS) {
              safeSend(clientWs, { type: 'status', status: 'in_progress' });
            } else if (content?.interactionStatus === InteractionStatus.IDLE) {
              safeSend(clientWs, { type: 'status', status: 'idle' });
            }

            // Execute non-blocking RAG + Official Authority lookup when requested
            const calls = message.toolCall?.functionCalls ?? [];
            for (const call of calls) {
              if (call.name !== 'searchPakistaniLegalKnowledge') continue;
              const args = (call.args || {}) as {
                question?: string;
                jurisdiction?: JurisdictionId;
                answerLanguage?: AnswerLanguage;
              };
              const qText = sanitizeUserText(String(args.question || ''), 1200);
              const qJur = (args.jurisdiction || rawJur) as JurisdictionId;
              const qLang = (args.answerLanguage || rawLang) as AnswerLanguage;

              void (async () => {
                try {
                  const rag = await processAssistantQuery({
                    text: qText,
                    interfaceLocale: 'en',
                    inputLanguage: 'auto',
                    answerLanguage: qLang,
                    jurisdiction: qJur,
                    mode: 'simple',
                  });
                  const authMatch = matchAuthoritiesApi({
                    problemText: qText,
                    jurisdiction: qJur,
                    category: 'all',
                  });

                  safeSend(clientWs, {
                    type: 'legal_grounding',
                    sources: rag.response.sources,
                    authorities: authMatch.results.slice(0, 2).map((r) => ({
                      id: r.authority.id,
                      name: r.authority.name,
                      helpline: r.authority.helpline,
                      complaintPortal: r.authority.complaintPortal,
                    })),
                    emergency: rag.response.requiresEmergencyBanner,
                  });

                  liveSession?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          detectedTopic: rag.response.detectedTopic,
                          understandingSituation: rag.response.understandingSituation,
                          possibleRights: rag.response.possibleRights,
                          relevantLawSummary: rag.response.relevantLawSummary,
                          whatYouCanDoNext: rag.response.whatYouCanDoNext,
                          possibleComplaintChannels: rag.response.possibleComplaintChannels,
                          documentsToPreserve: rag.response.documentsToPreserve,
                          verifiedSourcesCount: rag.response.sources.length,
                          emergency: rag.response.requiresEmergencyBanner,
                        },
                        scheduling: FunctionResponseScheduling.WHEN_IDLE,
                      },
                    ],
                  });
                } catch {
                  liveSession?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          error: 'Unable to retrieve legal sources right now.',
                        },
                        scheduling: FunctionResponseScheduling.WHEN_IDLE,
                      },
                    ],
                  });
                }
              })();
            }
          },
          onerror: () => {
            safeSend(clientWs, {
              type: 'error',
              code: 'live_stream_error',
              message: 'Live voice connection encountered an error. You can continue with Push-to-Talk.',
            });
            cleanup();
          },
          onclose: () => {
            cleanup();
          },
        },
      });

      safeSend(clientWs, {
        type: 'ready',
        model: SERVER_CONFIG.voice.liveModel,
        voiceName,
      });

      clientWs.on('message', (rawData) => {
        if (closed || !liveSession) return;
        try {
          const msg = JSON.parse(rawData.toString()) as {
            type?: string;
            audio?: string;
            text?: string;
          };
          if (msg.type === 'audio' && typeof msg.audio === 'string' && msg.audio.length > 0) {
            liveSession.sendRealtimeInput({
              audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
            });
          } else if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim()) {
            liveSession.sendRealtimeInput({
              text: sanitizeUserText(msg.text, 1000),
            });
          }
        } catch {
          // ignore malformed frames
        }
      });
    } catch {
      safeSend(clientWs, {
        type: 'error',
        code: 'live_connect_failed',
        message: 'Could not start Continuous Live Voice. Please use Push-to-Talk voice mode.',
      });
      cleanup();
    }
  });
}
