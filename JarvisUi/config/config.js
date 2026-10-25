/**
 * JarvisUi - Consolidated Configuration, API, Storage & Audio Engine
 * Merged single-file module for all backend communication, ports,
 * key-value localStorage persistence, and Web Audio/Speech synthesis.
 */

// ==============================================================================
// 1. PORTS & ENDPOINT DEFINITIONS
// ==============================================================================
export const PORTS_CONFIG = {
  DEFAULT_LLM_PORT: 8080,
  DEFAULT_WEB_PORT: 8085,
  DEFAULT_UI_PORT: 8090,
  DEFAULT_HOST: 'http://localhost:8080',
  ENDPOINTS: {
    HEALTH: '/health',
    MODELS: '/v1/models',
    CHAT_COMPLETIONS: '/v1/chat/completions',
    PROPS: '/props'
  }
};

export function normalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return PORTS_CONFIG.DEFAULT_HOST;
  let clean = rawUrl.trim();
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = 'http://' + clean;
  }
  // Remove trailing slashes
  clean = clean.replace(/\/+$/, '');
  // If user pasted a full endpoint like .../v1/chat/completions or .../v1 or .../health, strip it to extract the base URL
  clean = clean.replace(/\/v1\/chat\/completions\/?$/i, '');
  clean = clean.replace(/\/health\/?$/i, '');
  clean = clean.replace(/\/v1\/models\/?$/i, '');
  clean = clean.replace(/\/v1\/?$/i, '');
  return clean.replace(/\/+$/, '');
}

export function buildEndpointUrl(baseUrl, endpointPath) {
  const base = normalizeUrl(baseUrl);
  const path = endpointPath.startsWith('/') ? endpointPath : '/' + endpointPath;
  return `${base}${path}`;
}

// ==============================================================================
// 2. MODELS REGISTRY (Models Present in ./Models)
// ==============================================================================
export const AVAILABLE_MODELS = [
  {
    id: 'qwen3.gguf',
    filename: 'qwen3.gguf',
    name: 'Qwen 3 (Agent Core)',
    role: 'Autonomous Agent & General AI',
    size: '5.03 GB',
    badge: 'Core Intelligence',
    icon: '🧠',
    description: 'Autonomous reasoning, web actions, conversational mastery & complex agent workflows.',
    systemPrompt: 'You are JARVIS, an autonomous, highly capable AI assistant executing actions directly on behalf of your user. Be proactive, precise, intelligent, and concise in spoken responses.'
  },
  {
    id: 'Qwen2.5Coder.gguf',
    filename: 'Qwen2.5Coder.gguf',
    name: 'Qwen 2.5 Coder',
    role: 'Code Synthesis & Engineering',
    size: '2.22 GB',
    badge: 'Coding Specialist',
    icon: '💻',
    description: 'Expert coding, software architecture, automated script execution & debugging.',
    systemPrompt: 'You are JARVIS Coding Specialist. You write clean, high-performance, production-ready code with concise explanations. Provide code formatted cleanly for direct execution.'
  },
  {
    id: 'flux7Image.gguf',
    filename: 'flux7Image.gguf',
    name: 'Flux 7 Image',
    role: 'Visual Synthesis & Prompts',
    size: '2.72 GB',
    badge: 'Visual Engine',
    icon: '🎨',
    description: 'Creative design, image synthesis prompts, visual aesthetics & graphic generation.',
    systemPrompt: 'You are JARVIS Creative & Visual Engine. You excel at image prompt crafting, creative visualization, UI/UX aesthetics, and descriptive artistic generation.'
  }
];

// ==============================================================================
// 3. KEY-VALUE LOCAL STORAGE MANAGER
// ==============================================================================
const STORAGE_KEYS = {
  CONNECTION_URL: 'jarvis_ui_connection_url',
  CONNECTION_MODE: 'jarvis_ui_connection_mode',
  REMOTE_URL: 'jarvis_ui_remote_url',
  ACTIVE_MODEL: 'jarvis_ui_active_model',
  ENABLED_MODELS: 'jarvis_ui_enabled_models',
  VOICE_SETTINGS: 'jarvis_ui_voice_settings',
  CONVERSATIONS_PREFIX: 'jarvis_conv_',
  CONVERSATIONS_INDEX: 'jarvis_conv_index'
};

export const StorageManager = {
  getEnabledModels() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ENABLED_MODELS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      // By default: ALL models are loaded and selected!
      return AVAILABLE_MODELS.map(m => m.id);
    } catch {
      return AVAILABLE_MODELS.map(m => m.id);
    }
  },

  setEnabledModels(modelIds) {
    try {
      localStorage.setItem(STORAGE_KEYS.ENABLED_MODELS, JSON.stringify(modelIds));
    } catch {}
  },

  toggleModelEnabled(modelId) {
    const list = this.getEnabledModels();
    let updated;
    if (list.includes(modelId)) {
      if (list.length === 1) {
        // Keep at least one enabled
        return list;
      }
      updated = list.filter(id => id !== modelId);
    } else {
      updated = [...list, modelId];
    }
    this.setEnabledModels(updated);
    if (!updated.includes(this.getActiveModel())) {
      this.setActiveModel(updated[0]);
    }
    return updated;
  },

  selectAllModels() {
    const all = AVAILABLE_MODELS.map(m => m.id);
    this.setEnabledModels(all);
    return all;
  },

  isModelEnabled(modelId) {
    return this.getEnabledModels().includes(modelId);
  },

  selectBestModelForQuery(queryText) {
    const enabled = this.getEnabledModels();
    const lower = (queryText || '').toLowerCase();

    // Check if query is programming/code related and coder is enabled
    if (enabled.includes('Qwen2.5Coder.gguf')) {
      if (/(code|programming|python|javascript|typescript|function|script|algorithm|html|css|sql|class|bug|error|syntax|compile|regex|loop|react|node|api)/i.test(lower)) {
        return 'Qwen2.5Coder.gguf';
      }
    }

    // Check if query is image/visual related and flux is enabled
    if (enabled.includes('flux7Image.gguf')) {
      if (/(image|generate image|draw|picture|photo|illustration|wallpaper|portrait|artwork|graphic|visualize)/i.test(lower)) {
        return 'flux7Image.gguf';
      }
    }

    // Default to qwen3 if enabled, or first enabled model
    if (enabled.includes('qwen3.gguf')) {
      return 'qwen3.gguf';
    }
    return enabled[0] || 'qwen3.gguf';
  },

  getActiveModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_MODEL);
      if (saved && AVAILABLE_MODELS.some(m => m.id === saved)) return saved;
      return AVAILABLE_MODELS[0].id;
    } catch {
      return AVAILABLE_MODELS[0].id;
    }
  },

  setActiveModel(modelId) {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_MODEL, modelId);
    } catch {}
  },

  getModelInfo(modelId = null) {
    const id = modelId || this.getActiveModel();
    return AVAILABLE_MODELS.find(m => m.id === id) || AVAILABLE_MODELS[0];
  },

  getConnectionMode() {
    try {
      const mode = localStorage.getItem(STORAGE_KEYS.CONNECTION_MODE);
      return mode === 'remote' ? 'remote' : 'localhost';
    } catch {
      return 'localhost';
    }
  },

  setConnectionMode(mode) {
    try {
      localStorage.setItem(STORAGE_KEYS.CONNECTION_MODE, mode === 'remote' ? 'remote' : 'localhost');
    } catch {}
  },

  getRemoteUrl(fallback = 'https://view-olympic-thus-exciting.trycloudflare.com/v1/chat/completions') {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REMOTE_URL);
      return saved ? saved.trim() : fallback;
    } catch {
      return fallback;
    }
  },

  setRemoteUrl(url) {
    try {
      localStorage.setItem(STORAGE_KEYS.REMOTE_URL, url.trim());
    } catch {}
  },

  getConnectionUrl(fallbackDefault = PORTS_CONFIG.DEFAULT_HOST) {
    try {
      const mode = this.getConnectionMode();
      if (mode === 'remote') {
        const remote = this.getRemoteUrl();
        if (remote) return remote;
      } else {
        const saved = localStorage.getItem(STORAGE_KEYS.CONNECTION_URL);
        if (saved && !saved.includes('trycloudflare.com')) return saved.trim();
        return PORTS_CONFIG.DEFAULT_HOST;
      }
      const saved = localStorage.getItem(STORAGE_KEYS.CONNECTION_URL);
      return saved ? saved.trim() : fallbackDefault;
    } catch {
      return fallbackDefault;
    }
  },

  setConnectionUrl(url) {
    try {
      localStorage.setItem(STORAGE_KEYS.CONNECTION_URL, url.trim());
    } catch (err) {
      console.error('LocalStorage write error:', err);
    }
  },

  getVoiceSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VOICE_SETTINGS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return { rate: 1.0, pitch: 1.0, volume: 1.0, voiceURI: '' };
  },

  setVoiceSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.VOICE_SETTINGS, JSON.stringify(settings));
    } catch {}
  },

  /**
   * Saves conversation record in key-value format: jarvis_conv_<id>
   */
  saveConversation({ userAudioQuery, jarvisVoiceResponse, durationMs = 0, model = 'JARVIS' }) {
    try {
      const now = new Date();
      const id = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const entry = {
        id,
        timestamp: now.getTime(),
        dateStr: now.toLocaleDateString(undefined, {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        timeStr: now.toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        userAudioQuery: userAudioQuery || '',
        jarvisVoiceResponse: jarvisVoiceResponse || '',
        durationMs,
        model
      };

      localStorage.setItem(`${STORAGE_KEYS.CONVERSATIONS_PREFIX}${id}`, JSON.stringify(entry));

      const index = this._getIndex();
      if (!index.includes(id)) {
        index.unshift(id);
        localStorage.setItem(STORAGE_KEYS.CONVERSATIONS_INDEX, JSON.stringify(index));
      }
      return entry;
    } catch (err) {
      console.error('Failed to save conversation:', err);
      return null;
    }
  },

  _getIndex() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS_INDEX);
      if (raw) return JSON.parse(raw);
    } catch {}
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEYS.CONVERSATIONS_PREFIX)) {
        list.push(key.replace(STORAGE_KEYS.CONVERSATIONS_PREFIX, ''));
      }
    }
    return list;
  },

  getAllConversations() {
    const list = [];
    const index = this._getIndex();
    for (const id of index) {
      try {
        const item = localStorage.getItem(`${STORAGE_KEYS.CONVERSATIONS_PREFIX}${id}`);
        if (item) list.push(JSON.parse(item));
      } catch {}
    }
    return list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  },

  deleteConversation(id) {
    try {
      localStorage.removeItem(`${STORAGE_KEYS.CONVERSATIONS_PREFIX}${id}`);
      const index = this._getIndex().filter(existingId => existingId !== id);
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS_INDEX, JSON.stringify(index));
      return true;
    } catch {
      return false;
    }
  },

  clearAllConversations() {
    try {
      const index = this._getIndex();
      for (const id of index) {
        localStorage.removeItem(`${STORAGE_KEYS.CONVERSATIONS_PREFIX}${id}`);
      }
      localStorage.removeItem(STORAGE_KEYS.CONVERSATIONS_INDEX);
      return true;
    } catch {
      return false;
    }
  }
};

// ==============================================================================
// 3. SERVER & DOCKER CONNECTION MANAGER
// ==============================================================================
export const CONNECTION_STATUS = {
  CHECKING: 'checking',
  READY: 'ready',
  NOT_READY: 'not_ready',
  OFFLINE: 'offline',
  ERROR: 'error'
};

class ConnectionManager {
  constructor() {
    this.currentUrl = StorageManager.getConnectionUrl(PORTS_CONFIG.DEFAULT_HOST);
    this.status = CONNECTION_STATUS.CHECKING;
    this.latencyMs = null;
    this.activeModel = 'Unknown';
    this.lastError = null;
    this.listeners = new Set();
    this.pollInterval = null;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.getState());
    return () => this.listeners.delete(callback);
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach(cb => {
      try { cb(state); } catch (e) { console.error(e); }
    });
  }

  getState() {
    return {
      url: this.currentUrl,
      status: this.status,
      isReady: this.status === CONNECTION_STATUS.READY,
      latencyMs: this.latencyMs,
      activeModel: this.activeModel,
      lastError: this.lastError
    };
  }

  setUrl(newUrl) {
    const normalized = normalizeUrl(newUrl);
    this.currentUrl = normalized;
    StorageManager.setConnectionUrl(normalized);
    return this.checkConnection(normalized);
  }

  async checkConnection(targetUrl = null) {
    const url = normalizeUrl(targetUrl || this.currentUrl);
    this.currentUrl = url;
    this.status = CONNECTION_STATUS.CHECKING;
    this.lastError = null;
    this.notify();

    const startTime = performance.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      // Probe /health
      const healthUrl = buildEndpointUrl(url, PORTS_CONFIG.ENDPOINTS.HEALTH);
      let isOk = false;
      try {
        const res = await fetch(healthUrl, { method: 'GET', signal: controller.signal });
        if (res.ok) isOk = true;
      } catch {}

      // Probe /v1/models
      const modelsUrl = buildEndpointUrl(url, PORTS_CONFIG.ENDPOINTS.MODELS);
      const modelRes = await fetch(modelsUrl, { method: 'GET', signal: controller.signal });
      clearTimeout(timeoutId);

      if (modelRes.ok) {
        const data = await modelRes.json();
        this.latencyMs = Math.round(performance.now() - startTime);
        this.status = CONNECTION_STATUS.READY;
        this.lastError = null;
        if (data.data && Array.isArray(data.data) && data.data.length > 0) {
          this.activeModel = data.data[0].id || 'Local GGUF';
        } else {
          this.activeModel = 'LLM Server';
        }
        StorageManager.setConnectionUrl(url);
      } else if (isOk) {
        this.latencyMs = Math.round(performance.now() - startTime);
        this.status = CONNECTION_STATUS.READY;
        this.activeModel = 'Jarvis Core';
        StorageManager.setConnectionUrl(url);
      } else {
        // Fallback for Cloudflare Tunnels where only /v1/chat/completions is routed
        let tunnelOk = false;
        try {
          const chatUrl = buildEndpointUrl(url, PORTS_CONFIG.ENDPOINTS.CHAT_COMPLETIONS);
          const probeRes = await fetch(chatUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: [{ role: 'user', content: 'ping' }],
              max_tokens: 1
            }),
            signal: controller.signal
          });
          if (probeRes.ok || probeRes.status === 400 || probeRes.status === 422) {
            tunnelOk = true;
          }
        } catch {}

        if (tunnelOk) {
          this.latencyMs = Math.round(performance.now() - startTime);
          this.status = CONNECTION_STATUS.READY;
          this.activeModel = 'Cloudflare Tunnel LLM';
          StorageManager.setConnectionUrl(url);
        } else {
          throw new Error(`HTTP ${modelRes.status}`);
        }
      }
    } catch (err) {
      clearTimeout(timeoutId);
      this.latencyMs = null;
      this.status = CONNECTION_STATUS.OFFLINE;
      this.lastError = err.name === 'AbortError' 
        ? 'Connection timed out. Server or Cloudflare tunnel may be loading.' 
        : 'Cannot reach host. Docker container or Cloudflare tunnel is offline.';
    }

    this.notify();
    return this.getState();
  }

  startHealthMonitor(intervalMs = 15000) {
    if (this.pollInterval) clearInterval(this.pollInterval);
    this.pollInterval = setInterval(async () => {
      try {
        const startTime = performance.now();
        const healthUrl = buildEndpointUrl(this.currentUrl, PORTS_CONFIG.ENDPOINTS.HEALTH);
        const modelsUrl = buildEndpointUrl(this.currentUrl, PORTS_CONFIG.ENDPOINTS.MODELS);
        let ok = false;

        try {
          const res = await fetch(healthUrl, { method: 'GET', cache: 'no-cache' });
          if (res.ok) ok = true;
        } catch {}

        if (!ok) {
          try {
            const mRes = await fetch(modelsUrl, { method: 'GET', cache: 'no-cache' });
            if (mRes.ok) ok = true;
          } catch {}
        }

        if (!ok && this.currentUrl.includes('trycloudflare.com')) {
          try {
            const chatUrl = buildEndpointUrl(this.currentUrl, PORTS_CONFIG.ENDPOINTS.CHAT_COMPLETIONS);
            const probeRes = await fetch(chatUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ messages: [{ role: 'user', content: 'ping' }], max_tokens: 1 })
            });
            if (probeRes.ok || probeRes.status === 400 || probeRes.status === 422) {
              ok = true;
            }
          } catch {}
        }

        if (ok) {
          this.latencyMs = Math.round(performance.now() - startTime);
          if (this.status !== CONNECTION_STATUS.READY) {
            this.status = CONNECTION_STATUS.READY;
            this.lastError = null;
            this.notify();
          }
        } else {
          if (this.status === CONNECTION_STATUS.READY) {
            this.status = CONNECTION_STATUS.OFFLINE;
            this.lastError = 'Server connection lost.';
            this.notify();
          }
        }
      } catch {
        if (this.status === CONNECTION_STATUS.READY) {
          this.status = CONNECTION_STATUS.OFFLINE;
          this.lastError = 'Server connection lost.';
          this.notify();
        }
      }
    }, intervalMs);
  }
}

export const connectionManager = new ConnectionManager();

// ==============================================================================
// 4. API CLIENT (CHAT COMPLETIONS & STREAMING)
// ==============================================================================
export const CALL_STATUS = {
  IDLE: 'IDLE',
  LISTENING: 'LISTENING',
  CONTACTING_SERVER: 'CONTACTING_SERVER',
  STREAMING: 'STREAMING',
  SPEAKING: 'SPEAKING',
  COMPLETED: 'COMPLETED',
  ERROR: 'ERROR'
};

export const ApiClient = {
  async sendQuery(promptText, { onChunk, onStatusChange, modelId = null } = {}) {
    const notifyStatus = (status, details = '') => {
      if (onStatusChange) onStatusChange(status, details);
    };

    const targetModelId = modelId || StorageManager.getActiveModel();
    const modelInfo = StorageManager.getModelInfo(targetModelId);

    notifyStatus(CALL_STATUS.CONTACTING_SERVER, `Contacting ${modelInfo.name}...`);
    const startTime = performance.now();
    const baseUrl = connectionManager.getState().url;
    const chatUrl = buildEndpointUrl(baseUrl, PORTS_CONFIG.ENDPOINTS.CHAT_COMPLETIONS);

    const payload = {
      model: targetModelId,
      messages: [
        {
          role: 'system',
          content: (modelInfo.systemPrompt || 'You are JARVIS.') +
            ' Speak in a soft, calm, gentle, and relaxing female voice. Respond directly in 1 to 2 soothing, clear sentences. Never use emojis, markdown tables, asterisks, or unpronounceable code syntax so your voice is peaceful, soft, and relaxing.'
        },
        { role: 'user', content: promptText }
      ],
      temperature: targetModelId === 'Qwen2.5Coder.gguf' ? 0.2 : 0.6,
      max_tokens: 300,
      stream: true
    };

    let fullText = '';
    let modelName = modelInfo.name || connectionManager.getState().activeModel || 'JARVIS Core';

    try {
      const response = await fetch(chatUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream, application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error HTTP ${response.status}: ${errorText || response.statusText}`);
      }

      notifyStatus(CALL_STATUS.STREAMING, 'Generating response...');

      if (response.body && response.body.getReader) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let done = false;
        let buffer = '';

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || trimmed.startsWith(':')) continue;
              if (trimmed === 'data: [DONE]') { done = true; break; }
              if (trimmed.startsWith('data: ')) {
                try {
                  const parsed = JSON.parse(trimmed.slice(6));
                  if (parsed.model) modelName = parsed.model;
                  const delta = parsed.choices?.[0]?.delta?.content || '';
                  if (delta) {
                    fullText += delta;
                    if (onChunk) onChunk(delta, fullText);
                  }
                } catch {}
              }
            }
          }
        }
      } else {
        const data = await response.json();
        fullText = data.choices?.[0]?.message?.content || '';
        if (data.model) modelName = data.model;
        if (onChunk) onChunk(fullText, fullText);
      }

      const durationMs = Math.round(performance.now() - startTime);
      notifyStatus(CALL_STATUS.COMPLETED, `Response in ${durationMs}ms`);

      return { text: fullText.trim(), durationMs, model: modelName };
    } catch (err) {
      console.error('API Query error:', err);
      notifyStatus(CALL_STATUS.ERROR, err.message || 'Call failed');
      throw err;
    }
  }
};

// ==============================================================================
// 5. AUDIO ENGINE (STT INPUT, TTS OUTPUT & VISUALIZER)
// ==============================================================================
class AudioManager {
  constructor() {
    this.recognition = null;
    this.isListeningActive = false;
    this.isSpeakingActive = false;
    this.audioContext = null;
    this.analyser = null;
    this.microphoneStream = null;
    this.voices = [];
    this.selectedVoice = null;

    // Zero-lag streaming audio queue
    this.speechQueue = [];
    this.streamBuffer = '';
    this.isStreamActive = false;
    this.hasStreamVocalized = false;
    this.onStreamStart = null;
    this.onStreamEnd = null;
    this.onStreamError = null;

    this.initRecognition();
    this.loadVoices();
  }

  initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';
  }

  loadVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      localStorage.removeItem('jarvis_ui_selected_voice');
    } catch {}
    const populate = () => {
      this.voices = window.speechSynthesis.getVoices();
      if (this.voices.length > 0) {
        this.selectFemaleVoice();
      }
    };
    populate();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = populate;
    }
  }

  selectFemaleVoice() {
    if (!this.voices || this.voices.length === 0) return null;

    const NOVELTY_MALE_FILTER = /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|junior|ralph|kathy|fred|bruce|alex|tom|daniel|george|male|jester/i;

    // Strict dedicated single soft & relaxing female voice:
    // 1. Google US English (smooth, natural Google female voice)
    // 2. Google UK English Female (gentle British female)
    // 3. Samantha (macOS natural warm female)
    // 4. Victoria / Ava / Serena / Karen
    const chosen = 
      this.voices.find(v => v.name === 'Google US English') ||
      this.voices.find(v => v.name === 'Google UK English Female') ||
      this.voices.find(v => v.name.toLowerCase().includes('google') && v.lang.startsWith('en') && !NOVELTY_MALE_FILTER.test(v.name)) ||
      this.voices.find(v => v.name === 'Samantha') ||
      this.voices.find(v => v.name === 'Victoria') ||
      this.voices.find(v => v.name === 'Ava') ||
      this.voices.find(v => v.name === 'Serena') ||
      this.voices.find(v => v.name === 'Karen') ||
      this.voices.find(v => v.lang.startsWith('en') && !NOVELTY_MALE_FILTER.test(v.name));

    this.selectedVoice = chosen || this.voices[0];
    return this.selectedVoice;
  }

  setVoiceByName(name) {
    if (!this.voices || this.voices.length === 0) return false;
    const found = this.voices.find(v => v.name === name);
    if (found) {
      this.selectedVoice = found;
      return true;
    }
    return false;
  }

  getAvailableVoices() {
    return this.voices.filter(v => v.lang.startsWith('en'));
  }

  getSelectedVoiceName() {
    return this.selectedVoice ? this.selectedVoice.name : 'Google US English';
  }

  getSelectedVoiceLabel() {
    const name = this.selectedVoice ? this.selectedVoice.name : 'Google US English';
    return `Soft Voice: ${name}`;
  }

  // Clean text thoroughly for speech: strips emojis, image tags, code, formatting, and read-only text
  cleanTextForSpeech(raw) {
    if (!raw) return '';
    return raw
      // 1. Strip all code blocks completely
      .replace(/```[\s\S]*?```/g, ' ')
      // 2. Strip inline code backticks keeping inner text
      .replace(/`([^`]+)`/g, '$1')
      // 3. Strip markdown image tags: ![alt](url)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      // 4. Strip markdown links: [text](url) -> text
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      // 5. Strip raw URLs
      .replace(/https?:\/\/\S+/g, ' ')
      // 6. Strip HTML tags: <tag>...</tag>
      .replace(/<[^>]+>/g, ' ')
      // 7. Strip all emojis completely (comprehensive Unicode range)
      .replace(/[\u{1F300}-\u{1F9FF}\u{1FA00}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2300}-\u{23FF}\u{2B50}\u{200D}\u{FE0F}]/gu, '')
      // 8. Strip markdown formatting: bold (** or __), italic (* or _), strikethrough (~~)
      .replace(/(\*\*|__)(.*?)\1/g, '$2')
      .replace(/(\*|_)(.*?)\1/g, '$2')
      .replace(/~~(.*?)~~/g, '$1')
      // 9. Strip headers (#, ##, ###) and blockquotes (>) at start of lines
      .replace(/^[#>]+\s*/gm, '')
      // 10. Strip bullet characters (*, -, +, •) at start of lines
      .replace(/^[\s]*[-*+•]\s+/gm, '')
      // 11. Strip numbered list markers like "1. " at start of lines
      .replace(/^[\s]*\d+\.\s+/gm, '')
      // 12. Strip horizontal rules and table pipes
      .replace(/[-=_]{3,}/g, ' ')
      .replace(/\|/g, ' ')
      // 13. Strip bracketed status notices like [Qwen 3], [DONE], (5.03 GB)
      .replace(/\[[^\]]+\]/g, ' ')
      // 14. Strip stray technical symbols
      .replace(/[~`^\\{}[\]<>]/g, ' ')
      // 15. Normalize extra spaces and whitespace
      .replace(/\s+/g, ' ')
      .trim();
  }

  // --- Real-time Streaming Speech Engine (Zero Lag, Fast & Smooth) ---
  startStream({ onStart, onEnd, onError } = {}) {
    this.stopSpeaking();
    this.speechQueue = [];
    this.streamBuffer = '';
    this.isStreamActive = true;
    this.hasStreamVocalized = false;
    this.onStreamStart = onStart;
    this.onStreamEnd = onEnd;
    this.onStreamError = onError;
  }

  feedStreamChunk(chunk) {
    if (!chunk || !this.isStreamActive) return;
    this.streamBuffer += chunk;

    // Fast boundary detection: breaks on clause boundaries (., !, ?, \n, or comma/colon/dash after 24 chars)
    // Allows audio to start immediately within ~150ms without waiting for an entire long sentence!
    const boundaryRegex = /([.!?]+(?:\s+|\n+)|(?:\n\n+)|(?<=.{24,})([,;:]\s+|\s+[-–—]\s+))/;
    let match;

    while ((match = boundaryRegex.exec(this.streamBuffer)) !== null) {
      const splitIdx = match.index + match[0].length;
      const rawPiece = this.streamBuffer.slice(0, splitIdx);
      this.streamBuffer = this.streamBuffer.slice(splitIdx);

      this._enqueueSentence(rawPiece);
    }
  }

  endStream() {
    if (!this.isStreamActive) return;
    this.isStreamActive = false;

    if (this.streamBuffer && this.streamBuffer.trim().length > 0) {
      this._enqueueSentence(this.streamBuffer.trim());
      this.streamBuffer = '';
    }

    if (this.speechQueue.length === 0 && !this.isSpeakingActive) {
      if (this.onStreamEnd) this.onStreamEnd();
    }
  }

  _enqueueSentence(text) {
    const cleaned = this.cleanTextForSpeech(text);
    if (!cleaned || cleaned.length === 0) return;
    this.speechQueue.push(cleaned);
    this._processNextInQueue();
  }

  _processNextInQueue() {
    if (this.isSpeakingActive || this.speechQueue.length === 0) return;

    const sentence = this.speechQueue.shift();
    if (!sentence || !sentence.trim()) {
      if (this.speechQueue.length > 0) this._processNextInQueue();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(sentence);
    if (this.selectedVoice) utterance.voice = this.selectedVoice;
    utterance.rate = 1.08; // Soft, relaxed, soothing pace
    utterance.pitch = 0.99; // Warm, gentle female pitch
    utterance.volume = 0.92; // Comforting, gentle acoustic volume

    utterance.onstart = () => {
      this.isSpeakingActive = true;
      if (!this.hasStreamVocalized) {
        this.hasStreamVocalized = true;
        if (this.onStreamStart) this.onStreamStart();
      }
    };

    utterance.onend = () => {
      this.isSpeakingActive = false;
      if (this.speechQueue.length > 0) {
        this._processNextInQueue();
      } else {
        if (!this.isStreamActive) {
          if (this.onStreamEnd) this.onStreamEnd();
        }
      }
    };

    utterance.onerror = (e) => {
      this.isSpeakingActive = false;
      if (this.speechQueue.length > 0) {
        this._processNextInQueue();
      } else {
        if (!this.isStreamActive && this.onStreamEnd) this.onStreamEnd();
      }
    };

    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch {
      this.isSpeakingActive = false;
    }
  }

  async startListening({ onResult, onStart, onEnd, onError }) {
    if (!this.recognition) this.initRecognition();
    if (!this.recognition) {
      if (onError) onError('Speech Recognition is not supported on this browser.');
      return;
    }

    this.stopSpeaking();

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!this.audioContext) this.audioContext = new AudioCtx();
        if (this.audioContext.state === 'suspended') this.audioContext.resume();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        const source = this.audioContext.createMediaStreamSource(this.microphoneStream);
        source.connect(this.analyser);
      }
    } catch {}

    this.recognition.onstart = () => {
      this.isListeningActive = true;
      if (onStart) onStart();
    };

    this.recognition.onresult = (event) => {
      let interim = '', final = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += text;
        else interim += text;
      }
      if (onResult) onResult({ transcript: final || interim, isFinal: Boolean(final) });
    };

    this.recognition.onerror = (event) => {
      this.isListeningActive = false;
      this._teardownMic();
      if (onError) onError(event.error === 'not-allowed' ? 'Microphone permission denied.' : (event.error || 'Speech error'));
    };

    this.recognition.onend = () => {
      this.isListeningActive = false;
      this._teardownMic();
      if (onEnd) onEnd();
    };

    try {
      this.recognition.start();
    } catch (e) {
      this.isListeningActive = false;
      if (onError) onError(e.message || 'Microphone start failed');
    }
  }

  stopListening() {
    if (this.recognition && this.isListeningActive) {
      try { this.recognition.stop(); } catch {}
    }
    this.isListeningActive = false;
    this._teardownMic();
  }

  speakText(text, { onStart, onEnd, onError } = {}) {
    if (!('speechSynthesis' in window)) {
      if (onError) onError('Speech Synthesis not supported.');
      return;
    }

    this.stopSpeaking();
    if (!text || !text.trim()) { if (onEnd) onEnd(); return; }

    const cleaned = this.cleanTextForSpeech(text);
    if (!cleaned || !cleaned.trim()) { if (onEnd) onEnd(); return; }

    const utterance = new SpeechSynthesisUtterance(cleaned);
    if (this.selectedVoice) utterance.voice = this.selectedVoice;
    utterance.rate = 1.08; // Soft, relaxed, soothing pace
    utterance.pitch = 0.99; // Warm, gentle female pitch
    utterance.volume = 0.92; // Comforting, gentle acoustic volume

    utterance.onstart = () => {
      this.isSpeakingActive = true;
      if (onStart) onStart();
    };

    utterance.onend = () => {
      this.isSpeakingActive = false;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      this.isSpeakingActive = false;
      if (onError) onError(e.error || 'Speech output error');
    };

    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch {
      this.isSpeakingActive = false;
    }
  }

  stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    this.speechQueue = [];
    this.streamBuffer = '';
    this.isStreamActive = false;
    this.isSpeakingActive = false;
  }

  _teardownMic() {
    if (this.microphoneStream) {
      try { this.microphoneStream.getTracks().forEach(t => t.stop()); } catch {}
      this.microphoneStream = null;
    }
  }

  getFrequencyData() {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }
}

export const audioManager = new AudioManager();
