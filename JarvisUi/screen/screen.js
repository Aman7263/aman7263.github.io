/**
 * JarvisUi - Consolidated Screens Module
 * Coordinates Voice Home Screen (Side-by-Side Cockpit), Web Automation,
 * Predefined Web Tasks, Predefined Voice Tasks, and History Archive.
 */

import {
  connectionManager,
  CONNECTION_STATUS,
  ApiClient,
  CALL_STATUS,
  audioManager,
  StorageManager,
  AVAILABLE_MODELS
} from '../config/config.js';

import {
  PREDEFINED_WEB_TASKS,
  PREDEFINED_VOICE_TASKS,
  executeAutonomousAction,
  findMatchingWebTask,
  findMatchingVoiceTask
} from './commands.js';

// ==============================================================================
// 1. HOME SCREEN (VOICE COCKPIT WITH WEB & VOICE PRESETS)
// ==============================================================================
export function renderHomeScreen(container) {
  container.innerHTML = `
    <div class="screen-view home-screen-view">
      
      <!-- Collapsible Connection Status Bar (Closed by default) -->
      <section class="connection-hud-card" id="connectionHudCard">
        <div class="hud-header" id="hudHeaderToggle">
          <div class="hud-status-group">
            <span class="status-indicator-dot" id="serverStatusDot"></span>
            <span class="hud-title" id="serverStatusText">Docker / Server Offline</span>
            <span class="hud-badge latency-badge" id="latencyBadge">Offline</span>
          </div>

          <div class="hud-actions">
            <!-- Interactive Model Dropdown Pill -->
            <div class="hud-model-dropdown-wrapper" id="modelDropdownWrapper">
              <button class="hud-model-pill-btn" id="modelDropdownTriggerBtn" type="button" title="Click to view and switch models">
                <span class="model-pill-icon" id="modelPillIcon">🧠</span>
                <span class="hud-model-pill-text" id="activeModelPill">Models: All 3 Loaded (Active)</span>
                <span class="dropdown-chevron" id="dropdownChevron">▼</span>
              </button>

              <div class="hud-model-dropdown-menu" id="modelDropdownMenu" style="display: none;">
                <div class="model-dropdown-header">
                  <span>MODELS IN ./Models</span>
                  <div style="display: flex; align-items: center; gap: 0.4rem;">
                    <button class="btn-select-all-models" id="selectAllModelsBtn" type="button" title="Load & select all models">Select All (3)</button>
                    <span class="model-dropdown-count" id="modelLoadedCountBadge">3 Loaded</span>
                  </div>
                </div>
                <div class="model-dropdown-list" id="modelDropdownList">
                  <!-- Rendered dynamically from AVAILABLE_MODELS -->
                </div>
              </div>
            </div>

            <button class="hud-toggle-btn" id="toggleConfigBtn" title="Expand Connection Details">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <span id="configBtnText">Configure URL ▼</span>
            </button>
          </div>
        </div>

        <!-- Connection Mode & URL Drawer (Closed by default; expands on click) -->
        <div class="hud-url-drawer" id="hudUrlDrawer">
          
          <div class="conn-methods-title">SELECT CONNECTION METHOD:</div>
          <div class="conn-methods-nav">
            <button class="conn-method-btn active" id="tabMethodLocalhost" type="button">
              <span class="method-btn-icon">💻</span>
              <span class="method-btn-text">Method 1: Localhost (127.0.0.1:8080)</span>
            </button>
            <button class="conn-method-btn" id="tabMethodRemote" type="button">
              <span class="method-btn-icon">🌐</span>
              <span class="method-btn-text">Method 2: Cloudflare Tunnel / Remote URL</span>
            </button>
          </div>

          <!-- Method 1: Localhost Pane -->
          <div class="conn-method-section" id="sectionMethodLocalhost">
            <div class="hud-drawer-notice">
              Connect to your local Mac Docker LLM server running on <code>http://localhost:8080</code>:
            </div>
            <div class="method-action-row">
              <code class="meta-url">http://localhost:8080</code>
              <button class="btn btn-primary" id="btnConnectLocalhost" type="button">
                <span>Connect to Localhost</span>
              </button>
            </div>
          </div>

          <!-- Method 2: Cloudflare Tunnel / Custom URL Pane -->
          <div class="conn-method-section" id="sectionMethodRemote" style="display: none;">
            <div class="hud-drawer-notice">
              Provide your Cloudflare Tunnel public endpoint (or remote server URL) to call the neural backend:
            </div>
            <div class="url-input-form">
              <div class="url-input-wrapper">
                <span class="url-protocol-icon">🔗</span>
                <input 
                  type="text" 
                  id="connectionUrlInput" 
                  class="connection-url-input" 
                  placeholder="https://view-olympic-thus-exciting.trycloudflare.com/v1/chat/completions"
                  value="https://view-olympic-thus-exciting.trycloudflare.com/v1/chat/completions"
                  autocomplete="off"
                  spellcheck="false"
                />
              </div>
              <button class="btn btn-primary" id="saveAndTestUrlBtn" type="button">
                <span>Connect & Probe Tunnel</span>
              </button>
            </div>
          </div>

          <div class="hud-connection-meta">
            <span>Target Endpoint:</span>
            <code class="meta-url" id="activeUrlDisplay">--</code>
          </div>
        </div>

        <!-- Call Status Telemetry Strip -->
        <div class="call-telemetry-strip">
          <div class="call-status-badge" id="callStatusBadge">
            <span class="pulse-ring"></span>
            <span class="status-label" id="callStatusLabel">SYSTEM IDLE</span>
          </div>
          <div class="telemetry-details" id="callStatusDetails">Ready for audio query</div>
        </div>
      </section>

      <!-- Active Timer & Call Notification Toast Strip -->
      <div class="active-toast-strip" id="activeToastStrip" style="display: none;">
        <span class="toast-icon" id="toastIcon">⏰</span>
        <span class="toast-message" id="toastMessage"></span>
        <button class="btn-toast-dismiss" id="dismissToastBtn">✕</button>
      </div>

      <!-- Side-by-Side Cockpit: Mic (Left) | Predefined Tasks & Transcripts (Right) -->
      <div class="voice-cockpit-layout">
        
        <!-- Left Pane: Microphone Core, Concentric Rings & Waveform -->
        <div class="cockpit-left-pane">
          <div class="waveform-container">
            <canvas id="waveformCanvas" width="280" height="65"></canvas>
          </div>

          <div class="voice-orb-wrapper">
            <div class="orb-pulse-ring ring-3"></div>
            <div class="orb-pulse-ring ring-2"></div>
            <div class="orb-pulse-ring ring-1"></div>
            
            <button class="voice-orb-button" id="micTriggerBtn" aria-label="Microphone" title="Click to Speak to JARVIS">
              <div class="orb-core">
                <svg class="mic-icon" id="micIcon" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                  <line x1="12" y1="19" x2="12" y2="23"></line>
                  <line x1="8" y1="23" x2="16" y2="23"></line>
                </svg>
                <div class="speaking-waves" id="speakingWaves" style="display: none;">
                  <span></span><span></span><span></span><span></span><span></span>
                </div>
              </div>
            </button>
          </div>

          <div class="voice-action-prompt" id="voicePromptText">
            Click the core or say "Hey Jarvis"
          </div>

          <div class="voice-mode-controls">
            <button class="btn-continuous-toggle" id="toggleContinuousBtn" type="button" title="Toggle Hands-Free Continuous Conversation Loop">
              <span class="continuous-dot" id="continuousDot"></span>
              <span id="continuousText">Continuous Voice: OFF</span>
            </button>
            <button class="btn-voice-indicator" id="voiceIndicatorBtn" type="button" title="Soft & Relaxing Female Voice (Google)">
              <span>🌸</span>
              <span id="activeVoiceLabel">Soft Voice: Google Female</span>
            </button>
          </div>
        </div>

        <!-- Right Pane: Distinct Web & Voice Tasks, Transcripts -->
        <div class="cockpit-right-pane">
          
          <!-- Web Automation Controller Banner (Deactivated by default) -->
          <div class="web-automation-card" id="webAutomationCard">
            <div class="web-auto-header">
              <div class="web-auto-status-group">
                <span class="web-auto-dot" id="webAutoDot"></span>
                <span class="web-auto-title">WEB AUTOMATION PROTOCOL</span>
                <span class="web-auto-badge" id="webAutoBadge">DEACTIVATED</span>
              </div>
              <button class="btn-micro" id="toggleWebAutoBtn" title="Toggle Web Mode">
                <span id="toggleWebAutoText">Activate</span>
              </button>
            </div>
            <div class="web-auto-desc">
              <span class="cmd-label">Voice Control:</span> Say <code class="voice-cmd">"enable web mode"</code> or click Activate to unlock browser tasks.
            </div>
          </div>

          <!-- SECTION 1: PREDEFINED WEB TASKS (Active ONLY when Web Mode is Enabled) -->
          <div class="tasks-category-card web-mode-disabled" id="webTasksCard">
            <div class="tasks-category-header">
              <span class="category-icon">🌐</span>
              <span class="category-title">PREDEFINED WEB TASKS</span>
              <span class="category-badge disabled" id="webTasksStateBadge">DEACTIVATED (LOCKED 🔒)</span>
            </div>
            <div class="tasks-grid" id="webTasksGrid">
              <!-- Rendered from PREDEFINED_WEB_TASKS in commands.js -->
            </div>
          </div>

          <!-- SECTION 2: PREDEFINED VOICE TASKS (Core AI Assistant: Wake, Alarm, Notes, Call) -->
          <div class="tasks-category-card voice-tasks-card">
            <div class="tasks-category-header">
              <span class="category-icon">🎙️</span>
              <span class="category-title">PREDEFINED VOICE TASKS</span>
              <span class="category-badge always-active">ALWAYS READY</span>
            </div>
            <div class="tasks-grid" id="voiceTasksGrid">
              <!-- Rendered from PREDEFINED_VOICE_TASKS in commands.js -->
            </div>
          </div>

          <!-- Audio Interaction Streams (YOU and JARVIS) -->
          <div class="audio-stream-card">
            <div class="speech-box user-speech-box" id="userSpeechBox" style="display: none;">
              <div class="speech-header">
                <span class="speaker-tag">YOU (AUDIO INPUT)</span>
                <span class="speech-time" id="userSpeechTime"></span>
              </div>
              <p class="speech-transcript" id="userTranscriptText">Listening...</p>
            </div>

            <div class="speech-box jarvis-speech-box" id="jarvisSpeechBox" style="display: none;">
              <div class="speech-header">
                <span class="speaker-tag">JARVIS (AUDIO OUTPUT)</span>
                <div class="audio-output-controls">
                  <button class="audio-action-btn" id="replayAudioBtn" title="Replay" style="display: none;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    <span>Replay Voice</span>
                  </button>
                  <button class="audio-action-btn stop-btn" id="stopAudioBtn" title="Stop" style="display: none;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="6" y="6" width="12" height="12"></rect>
                    </svg>
                    <span>Stop</span>
                  </button>
                </div>
              </div>
              <p class="speech-transcript jarvis-response-text" id="jarvisTranscriptText"></p>
            </div>
          </div>

        </div>

      </div>

    </div>
  `;

  // Bindings
  const serverStatusDot = container.querySelector('#serverStatusDot');
  const serverStatusText = container.querySelector('#serverStatusText');
  const latencyBadge = container.querySelector('#latencyBadge');
  const activeModelPill = container.querySelector('#activeModelPill');
  const toggleConfigBtn = container.querySelector('#toggleConfigBtn');
  const configBtnText = container.querySelector('#configBtnText');
  const hudUrlDrawer = container.querySelector('#hudUrlDrawer');
  const tabMethodLocalhost = container.querySelector('#tabMethodLocalhost');
  const tabMethodRemote = container.querySelector('#tabMethodRemote');
  const sectionMethodLocalhost = container.querySelector('#sectionMethodLocalhost');
  const sectionMethodRemote = container.querySelector('#sectionMethodRemote');
  const btnConnectLocalhost = container.querySelector('#btnConnectLocalhost');
  const connectionUrlInput = container.querySelector('#connectionUrlInput');
  const saveAndTestUrlBtn = container.querySelector('#saveAndTestUrlBtn');
  const activeUrlDisplay = container.querySelector('#activeUrlDisplay');
  const callStatusBadge = container.querySelector('#callStatusBadge');
  const callStatusLabel = container.querySelector('#callStatusLabel');
  const callStatusDetails = container.querySelector('#callStatusDetails');

  const micTriggerBtn = container.querySelector('#micTriggerBtn');
  const micIcon = container.querySelector('#micIcon');
  const speakingWaves = container.querySelector('#speakingWaves');
  const voicePromptText = container.querySelector('#voicePromptText');
  const userSpeechBox = container.querySelector('#userSpeechBox');
  const userSpeechTime = container.querySelector('#userSpeechTime');
  const userTranscriptText = container.querySelector('#userTranscriptText');
  const jarvisSpeechBox = container.querySelector('#jarvisSpeechBox');
  const jarvisTranscriptText = container.querySelector('#jarvisTranscriptText');
  const replayAudioBtn = container.querySelector('#replayAudioBtn');
  const stopAudioBtn = container.querySelector('#stopAudioBtn');
  const waveformCanvas = container.querySelector('#waveformCanvas');

  // Web & Voice Task Elements
  const webAutoDot = container.querySelector('#webAutoDot');
  const webAutoBadge = container.querySelector('#webAutoBadge');
  const toggleWebAutoBtn = container.querySelector('#toggleWebAutoBtn');
  const toggleWebAutoText = container.querySelector('#toggleWebAutoText');
  const webTasksStateBadge = container.querySelector('#webTasksStateBadge');
  const webTasksGrid = container.querySelector('#webTasksGrid');
  const voiceTasksGrid = container.querySelector('#voiceTasksGrid');
  const webTasksCard = container.querySelector('#webTasksCard');
  const modelDropdownWrapper = container.querySelector('#modelDropdownWrapper');
  const modelDropdownTriggerBtn = container.querySelector('#modelDropdownTriggerBtn');
  const modelDropdownMenu = container.querySelector('#modelDropdownMenu');
  const modelDropdownList = container.querySelector('#modelDropdownList');
  const modelPillIcon = container.querySelector('#modelPillIcon');

  // Toast Strip
  const activeToastStrip = container.querySelector('#activeToastStrip');
  const toastIcon = container.querySelector('#toastIcon');
  const toastMessage = container.querySelector('#toastMessage');
  const dismissToastBtn = container.querySelector('#dismissToastBtn');

  let currentQuery = '';
  let currentResponse = '';
  let animId = null;
  let isWebModeEnabled = false;
  let alarmTimerId = null;

  // Continuous Voice Loop & Female Voice Controls
  const toggleContinuousBtn = container.querySelector('#toggleContinuousBtn');
  const continuousDot = container.querySelector('#continuousDot');
  const continuousText = container.querySelector('#continuousText');
  const voiceIndicatorBtn = container.querySelector('#voiceIndicatorBtn');
  const activeVoiceLabel = container.querySelector('#activeVoiceLabel');
  let isContinuousModeEnabled = false;

  function updateVoiceIndicatorLabel() {
    if (activeVoiceLabel) {
      activeVoiceLabel.textContent = `Soft Voice: ${audioManager.getSelectedVoiceName()}`;
    }
  }
  audioManager.selectFemaleVoice();
  updateVoiceIndicatorLabel();

  if (window.speechSynthesis) {
    const prevVoicesChanged = window.speechSynthesis.onvoiceschanged;
    window.speechSynthesis.onvoiceschanged = (e) => {
      if (prevVoicesChanged) prevVoicesChanged(e);
      audioManager.loadVoices();
      audioManager.selectFemaleVoice();
      updateVoiceIndicatorLabel();
    };
  }

  if (voiceIndicatorBtn) {
    voiceIndicatorBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.selectFemaleVoice();
      updateVoiceIndicatorLabel();
      showToast('🌸', `Soft Voice Active: ${audioManager.getSelectedVoiceName()}`);
      audioManager.speakText(`Hello sir. I am your soft and relaxing assistant, ready to assist you peacefully.`);
    });
  }

  function setContinuousMode(enable) {
    isContinuousModeEnabled = enable;
    if (isContinuousModeEnabled) {
      if (toggleContinuousBtn) toggleContinuousBtn.classList.add('active');
      if (continuousDot) continuousDot.classList.add('active');
      if (continuousText) continuousText.textContent = 'Continuous Loop: ON';
      showToast('🔄', 'Continuous voice loop enabled. Listening automatically after each reply.');
      if (!audioManager.isSpeakingActive && !audioManager.isListeningActive) {
        triggerVoiceListening();
      }
    } else {
      if (toggleContinuousBtn) toggleContinuousBtn.classList.remove('active');
      if (continuousDot) continuousDot.classList.remove('active');
      if (continuousText) continuousText.textContent = 'Continuous Loop: OFF';
      showToast('⏸️', 'Continuous mode paused.');
    }
  }

  if (toggleContinuousBtn) {
    toggleContinuousBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setContinuousMode(!isContinuousModeEnabled);
    });
  }

  function handlePostSpeechLoop() {
    if (!isContinuousModeEnabled) return;
    setTimeout(() => {
      if (isContinuousModeEnabled && !audioManager.isSpeakingActive && !audioManager.isListeningActive) {
        triggerVoiceListening();
      }
    }, 600);
  }

  // Initialize: Guarantee all models are loaded by default per user specification
  if (!localStorage.getItem('jarvis_models_all_init_v2')) {
    StorageManager.selectAllModels();
    localStorage.setItem('jarvis_models_all_init_v2', 'true');
  }

  // Render Model Dropdown with Multi-Model Selection
  function renderModelDropdown() {
    const enabledIds = StorageManager.getEnabledModels();
    const countBadge = container.querySelector('#modelLoadedCountBadge');
    if (countBadge) {
      countBadge.textContent = `${enabledIds.length} Active`;
    }

    // Update Top Pill Text & Icon
    if (enabledIds.length === AVAILABLE_MODELS.length) {
      activeModelPill.textContent = 'Models: All 3 Loaded (Active)';
      if (modelPillIcon) modelPillIcon.textContent = '🧠';
    } else if (enabledIds.length > 1) {
      activeModelPill.textContent = `Models: ${enabledIds.length} Active`;
      if (modelPillIcon) modelPillIcon.textContent = '⚡';
    } else if (enabledIds.length === 1) {
      const single = StorageManager.getModelInfo(enabledIds[0]);
      activeModelPill.textContent = `Model: ${single.name}`;
      if (modelPillIcon) modelPillIcon.textContent = single.icon;
    } else {
      activeModelPill.textContent = 'Models: None Selected';
    }

    modelDropdownList.innerHTML = AVAILABLE_MODELS.map(model => {
      const isEnabled = enabledIds.includes(model.id);
      return `
        <button class="model-dropdown-item ${isEnabled ? 'active' : 'disabled'}" type="button" data-model-id="${model.id}" title="${isEnabled ? 'Click to deselect model' : 'Click to load & enable model'}">
          <span class="model-dd-checkbox ${isEnabled ? 'checked' : ''}">${isEnabled ? '✓' : ''}</span>
          <span class="model-dd-icon">${model.icon}</span>
          <div class="model-dd-info">
            <span class="model-dd-name">${model.name}</span>
            <span class="model-dd-role">${model.role}</span>
          </div>
          <div class="model-dd-meta">
            <span class="model-dd-size">${model.size}</span>
            <span class="model-dd-status-badge ${isEnabled ? 'active' : ''}">${isEnabled ? '✓ Active' : 'Enable'}</span>
          </div>
        </button>
      `;
    }).join('');

    modelDropdownList.querySelectorAll('.model-dropdown-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetId = btn.getAttribute('data-model-id');
        const targetModel = StorageManager.getModelInfo(targetId);
        const wasEnabled = StorageManager.isModelEnabled(targetId);

        if (wasEnabled && StorageManager.getEnabledModels().length === 1) {
          showToast('⚠️', 'At least one model must remain active.');
          return;
        }

        const updated = StorageManager.toggleModelEnabled(targetId);
        const isNowEnabled = updated.includes(targetId);
        renderModelDropdown();

        if (isNowEnabled) {
          showToast('✓', `${targetModel.name} loaded and active.`);
          audioManager.speakText(`${targetModel.name} enabled, sir.`);
        } else {
          showToast('✕', `${targetModel.name} deselected.`);
        }
      });
    });
  }

  // Hook up Select All (3) button
  const selectAllModelsBtn = container.querySelector('#selectAllModelsBtn');
  if (selectAllModelsBtn) {
    selectAllModelsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      StorageManager.selectAllModels();
      renderModelDropdown();
      showToast('⚡', 'All 3 models loaded and active.');
      audioManager.speakText('All neural models loaded and active, sir.');
    });
  }

  function toggleModelDropdown() {
    const isClosed = modelDropdownMenu.style.display === 'none';
    if (isClosed) {
      modelDropdownMenu.style.display = 'block';
      modelDropdownTriggerBtn.classList.add('open');
      const chevron = container.querySelector('#dropdownChevron');
      if (chevron) chevron.textContent = '▲';
    } else {
      closeModelDropdown();
    }
  }

  function closeModelDropdown() {
    modelDropdownMenu.style.display = 'none';
    modelDropdownTriggerBtn.classList.remove('open');
    const chevron = container.querySelector('#dropdownChevron');
    if (chevron) chevron.textContent = '▼';
  }

  modelDropdownTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleModelDropdown();
  });

  const onDocClick = (e) => {
    if (!modelDropdownWrapper.contains(e.target)) {
      closeModelDropdown();
    }
  };
  document.addEventListener('click', onDocClick);

  // Render Predefined Web Tasks from commands.js
  function renderWebTasks() {
    webTasksGrid.innerHTML = PREDEFINED_WEB_TASKS.map(task => `
      <button class="task-action-btn web-task-item ${isWebModeEnabled ? '' : 'locked'}" data-task-id="${task.id}" title="${task.description}">
        <span class="task-icon">${task.icon}</span>
        <span class="task-name">${task.name}</span>
        ${!isWebModeEnabled ? '<span class="lock-indicator">🔒</span>' : ''}
      </button>
    `).join('');

    webTasksGrid.querySelectorAll('.web-task-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-task-id');
        const task = PREDEFINED_WEB_TASKS.find(t => t.id === taskId);
        if (!task) return;

        if (!isWebModeEnabled) {
          const msg = "Web mode is currently disabled, sir. Say 'enable web mode' to unlock web actions.";
          speakAndRecord(task.name, msg);
          return;
        }

        userSpeechBox.style.display = 'block';
        userSpeechTime.textContent = new Date().toLocaleTimeString();
        userTranscriptText.textContent = task.name;
        const reply = task.execute('');
        speakAndRecord(task.name, reply);
      });
    });
  }

  // Render Predefined Voice Tasks from commands.js
  function renderVoiceTasks() {
    voiceTasksGrid.innerHTML = PREDEFINED_VOICE_TASKS.map(task => `
      <button class="task-action-btn voice-task-item" data-task-id="${task.id}" title="${task.name}">
        <span class="task-icon">${task.icon}</span>
        <span class="task-name">${task.name}</span>
        <span class="task-action-pill">${task.actionLabel}</span>
      </button>
    `).join('');

    voiceTasksGrid.querySelectorAll('.voice-task-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-task-id');
        const task = PREDEFINED_VOICE_TASKS.find(t => t.id === taskId);
        if (!task) return;

        userSpeechBox.style.display = 'block';
        userSpeechTime.textContent = new Date().toLocaleTimeString();
        userTranscriptText.textContent = task.name;
        const reply = task.execute(getVoiceContext(), task.name);
        speakAndRecord(task.name, reply);
      });
    });
  }

  // Context provider for Voice Tasks (Wake, Alarm, Notes, Call, Reset, Switch Model)
  function getVoiceContext() {
    return {
      startListening: () => {
        if (!audioManager.isListeningActive) {
          micTriggerBtn.click();
        }
      },
      createAlarm: (minutes = 1) => {
        showToast('⏰', `Alarm set for ${minutes} minute(s).`);
        if (alarmTimerId) clearTimeout(alarmTimerId);
        alarmTimerId = setTimeout(() => {
          showToast('🔔', 'ALARM ALERT! Timer duration reached.');
          audioManager.speakText('Alarm alert! Sir, your timer has completed.');
        }, minutes * 60 * 1000);
      },
      saveQuickNote: (noteText) => {
        try {
          const notes = JSON.parse(localStorage.getItem('jarvis_quick_notes') || '[]');
          notes.unshift({ text: noteText, time: new Date().toLocaleTimeString() });
          localStorage.setItem('jarvis_quick_notes', JSON.stringify(notes));
          showToast('📝', `Note saved: "${noteText}"`);
        } catch { }
      },
      notifyCall: (contact) => {
        showToast('📞', `Calling ${contact}... Voice connection established.`);
      },
      switchActiveModel: (targetId) => {
        switchModelHandler(targetId);
      },
      resetDisplay: () => {
        userSpeechBox.style.display = 'none';
        jarvisSpeechBox.style.display = 'none';
        setCallStatus(CALL_STATUS.IDLE, 'Session reset');
      }
    };
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderFormattedResponse(container, text) {
    if (!text) {
      container.innerHTML = '';
      return;
    }

    // Check if response contains markdown code fences
    if (text.includes('```')) {
      const parts = text.split(/(```[\s\S]*?```)/g);
      container.innerHTML = '';
      parts.forEach(part => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const cleanBlock = part.slice(3, -3);
          const firstLineEnd = cleanBlock.indexOf('\n');
          let lang = 'code';
          let codeContent = cleanBlock;
          if (firstLineEnd !== -1) {
            lang = cleanBlock.substring(0, firstLineEnd).trim() || 'code';
            codeContent = cleanBlock.substring(firstLineEnd + 1);
          }

          const blockWrapper = document.createElement('div');
          blockWrapper.className = 'response-code-container';
          blockWrapper.innerHTML = `
            <div class="code-header-bar">
              <span class="code-lang-label">${lang.toUpperCase()}</span>
              <button class="btn-copy-code" type="button">📋 Copy Code</button>
            </div>
            <pre class="code-pre-box"><code>${escapeHtml(codeContent)}</code></pre>
          `;

          const copyBtn = blockWrapper.querySelector('.btn-copy-code');
          copyBtn.addEventListener('click', async () => {
            await navigator.clipboard.writeText(codeContent);
            copyBtn.textContent = '✓ Copied!';
            setTimeout(() => { copyBtn.textContent = '📋 Copy Code'; }, 2000);
          });

          container.appendChild(blockWrapper);
        } else {
          const textSpan = document.createElement('div');
          textSpan.className = 'response-text-segment';
          textSpan.textContent = part;
          container.appendChild(textSpan);
        }
      });
    } else {
      container.textContent = text;
    }
  }

  function showToast(icon, message) {
    toastIcon.textContent = icon;
    toastMessage.textContent = message;
    activeToastStrip.style.display = 'flex';
  }

  dismissToastBtn.addEventListener('click', () => {
    activeToastStrip.style.display = 'none';
  });

  // Toggle Connection Drawer
  toggleConfigBtn.addEventListener('click', () => {
    const isOpen = hudUrlDrawer.classList.toggle('open');
    configBtnText.textContent = isOpen ? 'Hide Details ▲' : 'Configure URL ▼';
  });

  // Connection Mode Tabs Switching (Localhost vs Remote Cloudflare Tunnel)
  let connMode = StorageManager.getConnectionMode();
  const remoteSavedUrl = StorageManager.getRemoteUrl();
  connectionUrlInput.value = remoteSavedUrl;

  function switchConnectionModeUI(mode) {
    if (mode === 'remote') {
      tabMethodRemote.classList.add('active');
      tabMethodLocalhost.classList.remove('active');
      sectionMethodRemote.style.display = 'block';
      sectionMethodLocalhost.style.display = 'none';
      StorageManager.setConnectionMode('remote');
    } else {
      tabMethodLocalhost.classList.add('active');
      tabMethodRemote.classList.remove('active');
      sectionMethodLocalhost.style.display = 'block';
      sectionMethodRemote.style.display = 'none';
      StorageManager.setConnectionMode('localhost');
    }
  }

  tabMethodLocalhost.addEventListener('click', () => {
    switchConnectionModeUI('localhost');
  });

  tabMethodRemote.addEventListener('click', () => {
    switchConnectionModeUI('remote');
  });

  switchConnectionModeUI(connMode);

  // Method 1: Connect to Localhost
  btnConnectLocalhost.addEventListener('click', async () => {
    setCallStatus(CALL_STATUS.CONTACTING_SERVER, 'Connecting to local Docker (8080)...');
    btnConnectLocalhost.disabled = true;
    try {
      StorageManager.setConnectionMode('localhost');
      const res = await connectionManager.setUrl('http://localhost:8080');
      if (res.isReady) {
        hudUrlDrawer.classList.remove('open');
        configBtnText.textContent = 'Configure URL ▼';
        setCallStatus(CALL_STATUS.IDLE, 'Connected to Localhost Docker server');
      } else {
        setCallStatus(CALL_STATUS.ERROR, res.lastError || 'Cannot connect to localhost:8080');
      }
    } finally {
      btnConnectLocalhost.disabled = false;
    }
  });

  // Method 2: Connect to Cloudflare Tunnel / Custom URL
  saveAndTestUrlBtn.addEventListener('click', async () => {
    const val = connectionUrlInput.value.trim();
    if (!val) return;
    StorageManager.setConnectionMode('remote');
    StorageManager.setRemoteUrl(val);
    setCallStatus(CALL_STATUS.CONTACTING_SERVER, 'Probing Cloudflare tunnel endpoint...');
    saveAndTestUrlBtn.disabled = true;
    try {
      const res = await connectionManager.setUrl(val);
      if (res.isReady) {
        hudUrlDrawer.classList.remove('open');
        configBtnText.textContent = 'Configure URL ▼';
        setCallStatus(CALL_STATUS.IDLE, 'Connected to Cloudflare tunnel server');
      } else {
        setCallStatus(CALL_STATUS.ERROR, res.lastError || 'Tunnel connection failed');
      }
    } finally {
      saveAndTestUrlBtn.disabled = false;
    }
  });

  // Connection State Subscriber (Drawer stays closed by default)
  const unsubConn = connectionManager.subscribe((state) => {
    activeUrlDisplay.textContent = state.url;
    if (StorageManager.getConnectionMode() === 'remote' && state.url !== 'http://localhost:8080') {
      connectionUrlInput.value = state.url;
    }

    if (state.status === CONNECTION_STATUS.READY) {
      serverStatusDot.className = 'status-indicator-dot online';
      serverStatusText.textContent = 'Server & Docker Ready';
      latencyBadge.textContent = `${state.latencyMs || 0} ms`;
      latencyBadge.className = 'hud-badge latency-badge ready';
    } else if (state.status === CONNECTION_STATUS.CHECKING) {
      serverStatusDot.className = 'status-indicator-dot checking';
      serverStatusText.textContent = 'Checking server...';
      latencyBadge.textContent = 'Probing...';
      latencyBadge.className = 'hud-badge latency-badge';
    } else {
      serverStatusDot.className = 'status-indicator-dot offline';
      serverStatusText.textContent = 'Docker / Server Offline';
      latencyBadge.textContent = 'Offline';
      latencyBadge.className = 'hud-badge latency-badge offline';
      setCallStatus(CALL_STATUS.ERROR, state.lastError || 'Server offline. Click "Configure URL" to expand details.');
    }
  });

  // Web Automation Protocol Mode Toggle
  function updateWebModeState() {
    if (isWebModeEnabled) {
      webAutoDot.className = 'web-auto-dot active';
      webAutoBadge.textContent = 'ACTIVE';
      webAutoBadge.className = 'web-auto-badge active';
      toggleWebAutoText.textContent = 'Deactivate';
      webTasksStateBadge.textContent = 'WEB MODE ON';
      webTasksStateBadge.className = 'category-badge active';
      webTasksCard.classList.remove('web-mode-disabled');
    } else {
      webAutoDot.className = 'web-auto-dot';
      webAutoBadge.textContent = 'DEACTIVATED';
      webAutoBadge.className = 'web-auto-badge';
      toggleWebAutoText.textContent = 'Activate';
      webTasksStateBadge.textContent = 'DEACTIVATED (LOCKED 🔒)';
      webTasksStateBadge.className = 'category-badge disabled';
      webTasksCard.classList.add('web-mode-disabled');
    }
    renderWebTasks();
  }

  toggleWebAutoBtn.addEventListener('click', () => {
    isWebModeEnabled = !isWebModeEnabled;
    updateWebModeState();
    const vocalText = isWebModeEnabled
      ? 'Web automation protocols active, sir. Web tasks unlocked.'
      : 'Web automation protocols suspended, sir. Web tasks locked.';
    audioManager.speakText(vocalText);
  });

  // Audio Waveform Visualizer
  function startWaveVisualizer() {
    if (!waveformCanvas) return;
    const ctx = waveformCanvas.getContext('2d');
    const width = waveformCanvas.width;
    const height = waveformCanvas.height;

    function render() {
      ctx.clearRect(0, 0, width, height);
      const isListening = audioManager.isListeningActive;
      const isSpeaking = audioManager.isSpeakingActive;

      if (!isListening && !isSpeaking) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        animId = requestAnimationFrame(render);
        return;
      }

      const freq = audioManager.getFrequencyData();
      const bars = 28;
      const bWidth = width / bars;

      for (let i = 0; i < bars; i++) {
        let bHeight = 4;
        if (freq && freq.length > 0) {
          const idx = Math.floor((i / bars) * freq.length);
          bHeight = Math.max(4, (freq[idx] / 255) * (height - 10));
        } else {
          bHeight = Math.sin(performance.now() * 0.008 + i * 0.4) * 16 + 20;
        }

        const x = i * bWidth;
        const y = (height - bHeight) / 2;
        const grad = ctx.createLinearGradient(0, y, 0, y + bHeight);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, '#666666');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y, bWidth - 4, bHeight);
      }
      animId = requestAnimationFrame(render);
    }
    render();
  }
  startWaveVisualizer();

  function setCallStatus(status, detail) {
    callStatusLabel.textContent = status;
    callStatusDetails.textContent = detail;
    callStatusBadge.className = 'call-status-badge';

    if (status === CALL_STATUS.LISTENING) {
      callStatusBadge.classList.add('status-listening');
      voicePromptText.textContent = 'Listening... Speak your command';
      micTriggerBtn.className = 'voice-orb-button listening';
      micIcon.style.display = 'block';
      speakingWaves.style.display = 'none';
    } else if (status === CALL_STATUS.CONTACTING_SERVER || status === CALL_STATUS.STREAMING) {
      callStatusBadge.classList.add('status-processing');
      voicePromptText.textContent = 'JARVIS is analyzing & executing...';
      micTriggerBtn.className = 'voice-orb-button processing';
      micIcon.style.display = 'none';
      speakingWaves.style.display = 'flex';
    } else if (status === CALL_STATUS.SPEAKING) {
      callStatusBadge.classList.add('status-speaking');
      voicePromptText.textContent = 'JARVIS is speaking';
      micTriggerBtn.className = 'voice-orb-button speaking';
      micIcon.style.display = 'none';
      speakingWaves.style.display = 'flex';
    } else if (status === CALL_STATUS.ERROR) {
      callStatusBadge.classList.add('status-error');
      voicePromptText.textContent = 'Notice. Expand Configure URL for details.';
      micTriggerBtn.className = 'voice-orb-button';
      micIcon.style.display = 'block';
      speakingWaves.style.display = 'none';
    } else {
      callStatusBadge.classList.add('status-idle');
      voicePromptText.textContent = 'Click the core or say "Hey Jarvis"';
      micTriggerBtn.className = 'voice-orb-button';
      micIcon.style.display = 'block';
      speakingWaves.style.display = 'none';
    }
  }

  async function triggerVoiceListening() {
    if (audioManager.isSpeakingActive) {
      audioManager.stopSpeaking();
    }
    if (audioManager.isListeningActive) {
      return;
    }

    currentQuery = '';
    currentResponse = '';
    userTranscriptText.textContent = 'Listening...';
    userSpeechBox.style.display = 'block';
    userSpeechTime.textContent = new Date().toLocaleTimeString();
    jarvisSpeechBox.style.display = 'none';
    replayAudioBtn.style.display = 'none';
    stopAudioBtn.style.display = 'none';

    await audioManager.startListening({
      onStart: () => setCallStatus(CALL_STATUS.LISTENING, isContinuousModeEnabled ? 'Continuous audio active' : 'Audio input active'),
      onResult: ({ transcript, isFinal }) => {
        currentQuery = transcript;
        userTranscriptText.textContent = transcript || 'Listening...';
        if (isFinal && transcript.trim()) {
          audioManager.stopListening();
          executeVoiceQuery(transcript.trim());
        }
      },
      onEnd: () => {
        if (!currentQuery.trim()) {
          setCallStatus(CALL_STATUS.IDLE, 'No speech detected');
          if (isContinuousModeEnabled) {
            setTimeout(() => {
              if (isContinuousModeEnabled && !audioManager.isSpeakingActive && !audioManager.isListeningActive) {
                triggerVoiceListening();
              }
            }, 1000);
          }
        }
      },
      onError: (err) => setCallStatus(CALL_STATUS.ERROR, err)
    });
  }

  micTriggerBtn.addEventListener('click', async () => {
    if (audioManager.isSpeakingActive) {
      audioManager.stopSpeaking();
      setCallStatus(CALL_STATUS.IDLE, 'Speech paused');
      return;
    }
    if (audioManager.isListeningActive) {
      audioManager.stopListening();
      return;
    }
    await triggerVoiceListening();
  });

  // Query Dispatcher: Protocol Toggle ➔ Voice Tasks ➔ Web Tasks (If Enabled) ➔ LLM Server
  async function executeVoiceQuery(queryText) {
    jarvisSpeechBox.style.display = 'block';
    jarvisTranscriptText.textContent = '...';
    currentResponse = '';

    const lower = queryText.toLowerCase().trim();

    // 1. Toggle Web Automation Protocols Command
    if (/^(enable|activate|turn on) web (mode|assistant|command)/i.test(lower)) {
      isWebModeEnabled = true;
      updateWebModeState();
      speakAndRecord(queryText, "Web automation protocols active, sir. Ready to execute browser tasks.");
      return;
    }

    if (/^(disable|deactivate|turn off) web (mode|assistant|command)/i.test(lower)) {
      isWebModeEnabled = false;
      updateWebModeState();
      speakAndRecord(queryText, "Web automation protocols suspended, sir. Web tasks are now locked.");
      return;
    }

    // Toggle Continuous Voice Mode via Speech
    if (/^(enable|activate|turn on|start) continuous (mode|voice|loop)/i.test(lower)) {
      setContinuousMode(true);
      speakAndRecord(queryText, "Continuous voice loop active, sir. I will automatically listen after every reply.");
      return;
    }

    if (/^(disable|deactivate|turn off|stop) continuous (mode|voice|loop)/i.test(lower)) {
      setContinuousMode(false);
      speakAndRecord(queryText, "Continuous voice loop deactivated, sir.");
      return;
    }

    if (/^(switch to |change to |set )?(soft|relaxing|calm|female) voice/i.test(lower)) {
      audioManager.selectFemaleVoice();
      updateVoiceIndicatorLabel();
      speakAndRecord(queryText, `Soft and relaxing female voice active. Selected ${audioManager.getSelectedVoiceName()}, sir.`);
      return;
    }

    // 2. Full Autonomous Action Dispatcher (Executes real tasks on user's behalf)
    const autonomousResult = executeAutonomousAction(queryText, getVoiceContext(), isWebModeEnabled);
    if (autonomousResult && autonomousResult.handled) {
      speakAndRecord(queryText, autonomousResult.reply);
      return;
    }

    // 3. Conversational / Coding / Visual Query ➔ Multi-Model Neural Engine with Zero-Lag Streaming Audio
    try {
      const activeModelId = StorageManager.selectBestModelForQuery(queryText);
      const chosenModel = StorageManager.getModelInfo(activeModelId);

      let lastChunkLength = 0;
      audioManager.startStream({
        onStart: () => {
          setCallStatus(CALL_STATUS.SPEAKING, `[${chosenModel.name}] Vocalizing...`);
          stopAudioBtn.style.display = 'inline-flex';
        },
        onEnd: () => {
          setCallStatus(CALL_STATUS.IDLE, 'Completed');
          stopAudioBtn.style.display = 'none';
          handlePostSpeechLoop();
        },
        onError: () => {
          setCallStatus(CALL_STATUS.IDLE, 'Response completed');
          stopAudioBtn.style.display = 'none';
          handlePostSpeechLoop();
        }
      });

      const result = await ApiClient.sendQuery(queryText, {
        modelId: activeModelId,
        onStatusChange: (status, detail) => setCallStatus(status, `[${chosenModel.name}] ${detail}`),
        onChunk: (_, full) => {
          currentResponse = full;
          renderFormattedResponse(jarvisTranscriptText, full);
          const chunk = full.slice(lastChunkLength);
          lastChunkLength = full.length;
          audioManager.feedStreamChunk(chunk);
        }
      });

      currentResponse = result.text;
      renderFormattedResponse(jarvisTranscriptText, result.text);
      replayAudioBtn.style.display = 'inline-flex';
      audioManager.endStream();

      StorageManager.saveConversation({
        userAudioQuery: queryText,
        jarvisVoiceResponse: result.text,
        durationMs: result.durationMs,
        model: result.model
      });

    } catch (err) {
      audioManager.stopSpeaking();
      setCallStatus(CALL_STATUS.ERROR, err.message || 'Server error');
      jarvisTranscriptText.textContent = `Notice: ${err.message || 'Server is not reachable. You can use Voice Tasks or expand Configure URL above.'}`;
    }
  }

  function speakAndRecord(userQuery, botReply) {
    currentResponse = botReply;
    jarvisTranscriptText.textContent = botReply;
    replayAudioBtn.style.display = 'inline-flex';
    stopAudioBtn.style.display = 'inline-flex';

    setCallStatus(CALL_STATUS.SPEAKING, 'Executing...');
    audioManager.speakText(botReply, {
      onEnd: () => {
        setCallStatus(CALL_STATUS.IDLE, 'Task completed');
        stopAudioBtn.style.display = 'none';
        handlePostSpeechLoop();
      }
    });

    StorageManager.saveConversation({
      userAudioQuery: userQuery,
      jarvisVoiceResponse: botReply,
      durationMs: 40,
      model: 'JARVIS Core Task'
    });
  }

  replayAudioBtn.addEventListener('click', () => {
    if (!currentResponse) return;
    setCallStatus(CALL_STATUS.SPEAKING, 'Replaying response...');
    stopAudioBtn.style.display = 'inline-flex';
    audioManager.speakText(currentResponse, {
      onEnd: () => {
        setCallStatus(CALL_STATUS.IDLE, 'Replay completed');
        stopAudioBtn.style.display = 'none';
      }
    });
  });

  stopAudioBtn.addEventListener('click', () => {
    audioManager.stopSpeaking();
    stopAudioBtn.style.display = 'none';
    setCallStatus(CALL_STATUS.IDLE, 'Audio stopped');
  });

  // Initial populate of models and tasks
  renderModelDropdown();
  renderWebTasks();
  renderVoiceTasks();
  updateWebModeState();

  return () => {
    document.removeEventListener('click', onDocClick);
    if (unsubConn) unsubConn();
    if (animId) cancelAnimationFrame(animId);
    if (alarmTimerId) clearTimeout(alarmTimerId);
    audioManager.stopListening();
    audioManager.stopSpeaking();
  };
}

// ==============================================================================
// 2. HISTORY SCREEN (DATE & TIME KEY-VALUE LOCALSTORAGE ARCHIVE)
// ==============================================================================
export function renderHistoryScreen(container) {
  container.innerHTML = `
    <div class="screen-view history-screen-view">
      <div class="history-header-bar">
        <div class="history-title-group">
          <h2 class="history-title">Neural Conversation Archive</h2>
          <span class="history-counter-pill" id="historyCountPill">0 Recorded Sessions</span>
        </div>

        <div class="history-header-actions">
          <div class="search-input-wrapper">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="historySearchInput" placeholder="Filter conversations..." />
          </div>

          <button class="btn btn-danger-outline" id="clearAllHistoryBtn" title="Clear All History">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            <span>Clear All</span>
          </button>
        </div>
      </div>

      <div class="history-list-container" id="historyListContainer"></div>
    </div>
  `;

  const historyListContainer = container.querySelector('#historyListContainer');
  const historyCountPill = container.querySelector('#historyCountPill');
  const historySearchInput = container.querySelector('#historySearchInput');
  const clearAllHistoryBtn = container.querySelector('#clearAllHistoryBtn');

  function renderList(filterTerm = '') {
    const conversations = StorageManager.getAllConversations();
    historyCountPill.textContent = `${conversations.length} Session${conversations.length === 1 ? '' : 's'}`;

    const filtered = filterTerm.trim()
      ? conversations.filter(c =>
        c.userAudioQuery.toLowerCase().includes(filterTerm.toLowerCase()) ||
        c.jarvisVoiceResponse.toLowerCase().includes(filterTerm.toLowerCase()) ||
        c.dateStr.toLowerCase().includes(filterTerm.toLowerCase())
      )
      : conversations;

    if (filtered.length === 0) {
      historyListContainer.innerHTML = `
        <div class="empty-history-state">
          <div class="empty-icon-shield">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
              <path d="M12 6v6l4 2"></path>
            </svg>
          </div>
          <h3>${filterTerm ? 'No matching interactions found' : 'Archive Memory Is Empty'}</h3>
          <p>${filterTerm ? 'Try adjusting your search criteria.' : 'Interact with JARVIS on the Voice Core screen via audio to record sessions.'}</p>
        </div>
      `;
      return;
    }

    const grouped = {};
    for (const conv of filtered) {
      const key = conv.dateStr || 'Recent';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(conv);
    }

    let html = '';
    for (const [dateGroup, items] of Object.entries(grouped)) {
      html += `
        <div class="date-group-section">
          <div class="date-group-header">
            <span class="date-calendar-icon">📅</span>
            <span class="date-group-title">${escapeHtml(dateGroup)}</span>
            <span class="date-group-badge">${items.length} interaction${items.length === 1 ? '' : 's'}</span>
          </div>
          <div class="date-group-items">
      `;

      for (const item of items) {
        html += `
          <article class="history-item-card" data-id="${item.id}">
            <div class="history-item-top">
              <div class="time-meta-badge">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>${escapeHtml(item.timeStr || '--:--')}</span>
              </div>
              <div class="history-item-meta">
                <span class="item-model-tag">${escapeHtml(item.model || 'JARVIS')}</span>
                ${item.durationMs ? `<span class="item-latency-tag">${item.durationMs}ms</span>` : ''}
              </div>
            </div>

            <div class="history-row user-row">
              <div class="row-speaker-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                </svg>
                <span>Audio Query:</span>
              </div>
              <div class="row-content user-query-content">
                ${escapeHtml(item.userAudioQuery || '(No speech transcript recorded)')}
              </div>
            </div>

            <div class="history-row jarvis-row">
              <div class="row-speaker-badge">
                <span>🤖</span>
                <span>Vocal Response:</span>
              </div>
              <div class="row-content jarvis-response-content">
                ${escapeHtml(item.jarvisVoiceResponse || '(No response recorded)')}
              </div>
            </div>

            <div class="history-card-footer">
              <div class="footer-left">
                <button class="card-btn play-audio-btn" data-id="${item.id}" title="Listen aloud">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                  </svg>
                  <span>Listen to Response</span>
                </button>
                <button class="card-btn copy-text-btn" data-id="${item.id}" title="Copy">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
              </div>
              <div class="footer-right">
                <button class="card-btn delete-btn" data-id="${item.id}" title="Delete">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </article>
        `;
      }
      html += `</div></div>`;
    }

    historyListContainer.innerHTML = html;

    historyListContainer.querySelectorAll('.play-audio-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = conversations.find(c => c.id === id);
        if (item && item.jarvisVoiceResponse) {
          audioManager.speakText(item.jarvisVoiceResponse);
        }
      });
    });

    historyListContainer.querySelectorAll('.copy-text-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const item = conversations.find(c => c.id === id);
        if (item) {
          await navigator.clipboard.writeText(item.jarvisVoiceResponse);
          const orig = btn.innerHTML;
          btn.innerHTML = `<span>Copied!</span>`;
          setTimeout(() => { btn.innerHTML = orig; }, 1400);
        }
      });
    });

    historyListContainer.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Delete this recorded interaction?')) {
          StorageManager.deleteConversation(id);
          renderList(historySearchInput.value);
        }
      });
    });
  }

  historySearchInput.addEventListener('input', (e) => renderList(e.target.value));

  clearAllHistoryBtn.addEventListener('click', () => {
    const list = StorageManager.getAllConversations();
    if (list.length === 0) return;
    if (confirm(`Clear all ${list.length} stored conversations?`)) {
      StorageManager.clearAllConversations();
      renderList();
    }
  });

  renderList();

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  return () => audioManager.stopSpeaking();
}

// ==============================================================================
// 3. APPLICATION ORCHESTRATOR & ROUTER
// ==============================================================================
class App {
  constructor() {
    this.viewport = document.getElementById('appViewport');
    this.tabHome = document.getElementById('tabHome');
    this.tabHistory = document.getElementById('tabHistory');
    this.brandLogoHome = document.getElementById('brandLogoHome');
    this.cleanup = null;
    this.init();
  }

  init() {
    this.tabHome.addEventListener('click', () => this.navigate('home'));
    this.tabHistory.addEventListener('click', () => this.navigate('history'));
    this.brandLogoHome.addEventListener('click', () => this.navigate('home'));

    this.navigate('home');
    connectionManager.checkConnection();
    connectionManager.startHealthMonitor(15000);
  }

  navigate(screenName) {
    if (this.cleanup) {
      try { this.cleanup(); } catch { }
      this.cleanup = null;
    }

    if (screenName === 'home') {
      this.tabHome.classList.add('active');
      this.tabHistory.classList.remove('active');
      this.cleanup = renderHomeScreen(this.viewport);
    } else {
      this.tabHistory.classList.add('active');
      this.tabHome.classList.remove('active');
      this.cleanup = renderHistoryScreen(this.viewport);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.jarvisApp = new App();
});
