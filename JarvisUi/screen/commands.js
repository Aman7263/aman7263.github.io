/**
 * JarvisUi - Autonomous Commands Definition & Execution Engine
 * Empowers JARVIS to execute real tasks autonomously on behalf of the user:
 * - Full Web Autonomy: YouTube, Instagram, GitHub, Google, Spotify, Twitter/X,
 *   LinkedIn, Reddit, Gmail, Google Maps, Weather, and Direct Domain Navigation.
 * - System & Personal Autonomy: Live Timers/Alarms, Persistent Notes/Memos,
 *   Contact Dialing, Local Clock/Date Sync, Voice Model Switching, and Core Reset.
 */

// ==============================================================================
// 1. PREDEFINED WEB TASKS (Active in Web Automation Mode)
// ==============================================================================
export const PREDEFINED_WEB_TASKS = [
  {
    id: 'youtube',
    name: 'Open YouTube',
    icon: '▶️',
    description: 'Browse videos & search YouTube',
    triggers: ['open youtube', 'launch youtube', 'start youtube', 'youtube search', 'play on youtube', 'youtube'],
    execute: (query = '') => {
      const term = query.replace(/^(open youtube and search for|open youtube and play|search youtube for|play on youtube|play|open youtube|launch youtube|start youtube|youtube for|youtube search)/i, '').trim();
      const url = term ? `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}` : 'https://www.youtube.com';
      window.open(url, '_blank');
      return term ? `Searching YouTube for "${term}" on your behalf, sir.` : "Opening YouTube for you now, sir.";
    }
  },
  {
    id: 'instagram',
    name: 'Open Instagram',
    icon: '📸',
    description: 'Access Instagram portal & feed',
    triggers: ['open instagram', 'launch instagram', 'instagram login', 'instagram feed', 'instagram'],
    execute: () => {
      window.open('https://www.instagram.com', '_blank');
      return "Accessing Instagram on your behalf, sir. You can proceed with your login or view your feed.";
    }
  },
  {
    id: 'github',
    name: 'Open GitHub',
    icon: '💻',
    description: 'View repositories & projects',
    triggers: ['open github', 'launch github', 'github repository', 'search github', 'github'],
    execute: (query = '') => {
      const term = query.replace(/^(open github and search for|search github for|open github|launch github|github)/i, '').trim();
      const url = term ? `https://github.com/search?q=${encodeURIComponent(term)}` : 'https://github.com';
      window.open(url, '_blank');
      return term ? `Searching GitHub for repositories matching "${term}", sir.` : "Opening your GitHub repository workspace, sir.";
    }
  },
  {
    id: 'google',
    name: 'Search Google',
    icon: '🔍',
    description: 'Query Google search engine',
    triggers: ['search google', 'google search', 'search for', 'look up on google', 'find online', 'google'],
    execute: (query = '') => {
      const term = query.replace(/^(search google for|search google|google search|search for|look up on google|find online for|google)/i, '').trim() || 'JARVIS AI Neural Core';
      window.open(`https://www.google.com/search?q=${encodeURIComponent(term)}`, '_blank');
      return `Searching Google for "${term}" on your behalf, sir.`;
    }
  },
  {
    id: 'spotify',
    name: 'Open Spotify',
    icon: '🎵',
    description: 'Launch web music streaming',
    triggers: ['open spotify', 'play music', 'spotify search', 'listen to music', 'spotify'],
    execute: (query = '') => {
      const term = query.replace(/^(open spotify and play|play music by|play|search spotify for|open spotify|spotify)/i, '').trim();
      const url = term ? `https://open.spotify.com/search/${encodeURIComponent(term)}` : 'https://open.spotify.com';
      window.open(url, '_blank');
      return term ? `Searching Spotify for "${term}" on your behalf, sir.` : "Launching Spotify web music player, sir.";
    }
  },
  {
    id: 'twitter_x',
    name: 'Open Twitter / X',
    icon: '𝕏',
    description: 'View timeline & search posts',
    triggers: ['open twitter', 'open x', 'twitter search', 'search twitter', 'twitter', 'x.com'],
    execute: (query = '') => {
      const term = query.replace(/^(open twitter and search for|search twitter for|open twitter|open x|twitter)/i, '').trim();
      const url = term ? `https://twitter.com/search?q=${encodeURIComponent(term)}` : 'https://twitter.com';
      window.open(url, '_blank');
      return term ? `Searching Twitter / X for "${term}", sir.` : "Opening Twitter / X timeline on your behalf, sir.";
    }
  },
  {
    id: 'gmail',
    name: 'Open Gmail',
    icon: '✉️',
    description: 'Check inbox & compose email',
    triggers: ['open gmail', 'check email', 'compose email', 'send email', 'open mail', 'gmail'],
    execute: () => {
      window.open('https://mail.google.com', '_blank');
      return "Opening your Gmail inbox on your behalf, sir.";
    }
  },
  {
    id: 'maps',
    name: 'Google Maps',
    icon: '🗺️',
    description: 'Navigation & directions',
    triggers: ['open maps', 'directions to', 'where is', 'show map', 'google maps'],
    execute: (query = '') => {
      const place = query.replace(/^(open maps and find|directions to|where is|show map of|open maps|maps)/i, '').trim();
      const url = place ? `https://www.google.com/maps/search/${encodeURIComponent(place)}` : 'https://www.google.com/maps';
      window.open(url, '_blank');
      return place ? `Locating directions to "${place}" on Google Maps, sir.` : "Opening Google Maps on your behalf, sir.";
    }
  },
  {
    id: 'reddit',
    name: 'Open Reddit',
    icon: '👾',
    description: 'Explore community discussions',
    triggers: ['open reddit', 'search reddit', 'reddit'],
    execute: (query = '') => {
      const term = query.replace(/^(open reddit and search for|search reddit for|open reddit|reddit)/i, '').trim();
      const url = term ? `https://www.reddit.com/search/?q=${encodeURIComponent(term)}` : 'https://www.reddit.com';
      window.open(url, '_blank');
      return term ? `Searching Reddit communities for "${term}", sir.` : "Opening Reddit on your behalf, sir.";
    }
  },
  {
    id: 'weather',
    name: 'Check Weather',
    icon: '⛅',
    description: 'Real-time weather forecast',
    triggers: ['check weather', 'what is the weather', 'weather forecast', 'weather in', 'weather'],
    execute: (query = '') => {
      const loc = query.replace(/^(check weather in|what is the weather in|weather forecast for|weather in|check weather|weather)/i, '').trim();
      const term = loc ? `weather in ${loc}` : 'current weather forecast';
      window.open(`https://www.google.com/search?q=${encodeURIComponent(term)}`, '_blank');
      return loc ? `Retrieving current weather report for ${loc}, sir.` : "Retrieving your local weather forecast, sir.";
    }
  },
  {
    id: 'linkedin',
    name: 'Open LinkedIn',
    icon: '💼',
    description: 'Professional networking portal',
    triggers: ['open linkedin', 'linkedin search', 'linkedin'],
    execute: () => {
      window.open('https://www.linkedin.com', '_blank');
      return "Opening LinkedIn network on your behalf, sir.";
    }
  },
  {
    id: 'web_diagnostics',
    name: 'Speed & Diagnostics',
    icon: '⚡',
    description: 'Check web connection & latency',
    triggers: ['web diagnostics', 'network speed', 'speed test', 'test connection', 'fast.com'],
    execute: () => {
      window.open('https://fast.com', '_blank');
      return "Initiating broadband latency and speed diagnostic on your behalf, sir.";
    }
  }
];

// ==============================================================================
// 2. PREDEFINED VOICE TASKS (Core AI Assistant Capabilities)
// ==============================================================================
export const PREDEFINED_VOICE_TASKS = [
  {
    id: 'wake',
    name: 'Hey Jarvis',
    icon: '🎙️',
    actionLabel: 'Wake-Word',
    triggers: ['hey jarvis', 'hello jarvis', 'wake up', 'listen jarvis', 'jarvis'],
    execute: (context) => {
      if (context && context.startListening) {
        context.startListening();
      }
      return "I am online and listening for your command, sir.";
    }
  },
  {
    id: 'alarm',
    name: 'Add Alarm',
    icon: '⏰',
    actionLabel: 'Set Timer',
    triggers: ['add alarm', 'set alarm', 'set timer', 'create alarm', 'timer for', 'alarm'],
    execute: (context, query = '') => {
      const match = query.match(/\d+/);
      const minutes = match ? parseInt(match[0], 10) : 1;
      if (context && context.createAlarm) {
        context.createAlarm(minutes);
      }
      return `Countdown timer initiated for ${minutes} minute${minutes === 1 ? '' : 's'} on your behalf, sir.`;
    }
  },
  {
    id: 'notes',
    name: 'Add Notes',
    icon: '📝',
    actionLabel: 'Quick Note',
    triggers: ['add note', 'take note', 'save note', 'write note', 'note down', 'remember that', 'create note'],
    execute: (context, query = '') => {
      let content = query.replace(/^(add note|take note|save note|write note|note down|remember that|create note|note:?)/i, '').trim();
      if (!content) content = 'Quick voice memo recorded at ' + new Date().toLocaleTimeString();
      if (context && context.saveQuickNote) {
        context.saveQuickNote(content);
      }
      return `Note saved into memory: "${content}", sir.`;
    }
  },
  {
    id: 'call',
    name: 'Call Someone',
    icon: '📞',
    actionLabel: 'Initiate Call',
    triggers: ['call someone', 'make a call', 'call contact', 'phone call', 'call'],
    execute: (context, query = '') => {
      const contact = query.replace(/^(call someone|make a call|call contact|phone call|call)/i, '').trim() || 'Command Station';
      if (context && context.notifyCall) {
        context.notifyCall(contact);
      }
      return `Connecting voice line to ${contact}, sir. Dialing now.`;
    }
  },
  {
    id: 'switch_model',
    name: 'Switch Model',
    icon: '🔄',
    actionLabel: 'Model Hub',
    triggers: ['switch model', 'switch to coder', 'switch to qwen', 'switch to image', 'change model', 'use coder model'],
    execute: (context, query = '') => {
      const lower = query.toLowerCase();
      let targetId = 'qwen3.gguf';
      let name = 'Qwen 3 (Agent Core)';
      if (lower.includes('coder') || lower.includes('code') || lower.includes('programming')) {
        targetId = 'Qwen2.5Coder.gguf';
        name = 'Qwen 2.5 Coder';
      } else if (lower.includes('image') || lower.includes('flux') || lower.includes('visual')) {
        targetId = 'flux7Image.gguf';
        name = 'Flux 7 Image Synthesis';
      }

      if (context && context.switchActiveModel) {
        context.switchActiveModel(targetId);
      }
      return `Active neural model switched to ${name}, sir.`;
    }
  },
  {
    id: 'time',
    name: 'Time & Date',
    icon: '🕒',
    actionLabel: 'Clock Sync',
    triggers: ['what time is it', 'current time', 'what is the date', 'today date', 'time and date'],
    execute: () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      return `It is currently ${timeStr} on ${dateStr}, sir.`;
    }
  },
  {
    id: 'clear',
    name: 'Clear Session',
    icon: '🧹',
    actionLabel: 'Reset Core',
    triggers: ['clear conversation', 'reset session', 'clear chat', 'clear memory'],
    execute: (context) => {
      if (context && context.resetDisplay) {
        context.resetDisplay();
      }
      return "Active session transcript has been reset on your behalf, sir.";
    }
  }
];

// ==============================================================================
// 3. AUTONOMOUS AGENT ACTION DISPATCHER
// Parses spoken or typed queries and executes real actions on user's behalf.
// ==============================================================================
export function executeAutonomousAction(rawQuery, context, isWebModeEnabled) {
  if (!rawQuery || typeof rawQuery !== 'string') return null;

  const query = rawQuery.trim();
  const lower = query.toLowerCase()
    .replace(/^(hey jarvis|hello jarvis|ok jarvis|jarvis[,:\s]*)/i, '')
    .trim();

  // 1. Direct Web Domain Navigation (e.g., "open netflix.com", "go to amazon.com")
  const domainMatch = lower.match(/^(?:open|go to|launch|visit)\s+([a-zA-Z0-9-]+\.[a-zA-Z]{2,})(.*)/i);
  if (domainMatch && isWebModeEnabled) {
    const domain = domainMatch[1];
    const path = domainMatch[2] ? domainMatch[2].trim() : '';
    const targetUrl = `https://${domain}${path}`;
    window.open(targetUrl, '_blank');
    return {
      handled: true,
      action: 'url_navigation',
      reply: `Opening ${domain} on your behalf, sir.`
    };
  }

  // 2. Dynamic YouTube Search / Play
  if ((lower.startsWith('open youtube') || lower.startsWith('search youtube') || lower.startsWith('play on youtube') || lower.startsWith('play ') && lower.includes('youtube')) && isWebModeEnabled) {
    const task = PREDEFINED_WEB_TASKS.find(t => t.id === 'youtube');
    return {
      handled: true,
      action: 'youtube',
      reply: task.execute(lower)
    };
  }

  // 3. Dynamic Google Search / Look up
  if ((lower.startsWith('search google') || lower.startsWith('google search') || lower.startsWith('search for ') || lower.startsWith('look up ') || lower.startsWith('find out ')) && isWebModeEnabled) {
    const task = PREDEFINED_WEB_TASKS.find(t => t.id === 'google');
    return {
      handled: true,
      action: 'google',
      reply: task.execute(lower)
    };
  }

  // 4. Dynamic Spotify Search / Play
  if ((lower.startsWith('open spotify') || lower.startsWith('play ') && lower.includes('spotify') || lower.startsWith('listen to ') && lower.includes('spotify')) && isWebModeEnabled) {
    const task = PREDEFINED_WEB_TASKS.find(t => t.id === 'spotify');
    return {
      handled: true,
      action: 'spotify',
      reply: task.execute(lower)
    };
  }

  // 5. Dynamic GitHub Search
  if ((lower.startsWith('open github') || lower.startsWith('search github') || lower.startsWith('find repo')) && isWebModeEnabled) {
    const task = PREDEFINED_WEB_TASKS.find(t => t.id === 'github');
    return {
      handled: true,
      action: 'github',
      reply: task.execute(lower)
    };
  }

  // 6. Dynamic Maps / Directions
  if ((lower.startsWith('open maps') || lower.startsWith('directions to') || lower.startsWith('where is ') || lower.startsWith('show map')) && isWebModeEnabled) {
    const task = PREDEFINED_WEB_TASKS.find(t => t.id === 'maps');
    return {
      handled: true,
      action: 'maps',
      reply: task.execute(lower)
    };
  }

  // 7. Dynamic Weather Search
  if ((lower.startsWith('check weather') || lower.startsWith('what is the weather') || lower.startsWith('weather in ')) && isWebModeEnabled) {
    const task = PREDEFINED_WEB_TASKS.find(t => t.id === 'weather');
    return {
      handled: true,
      action: 'weather',
      reply: task.execute(lower)
    };
  }

  // 8. Dynamic Timer / Alarm
  if (lower.startsWith('set a timer') || lower.startsWith('set timer') || lower.startsWith('add alarm') || lower.startsWith('alarm for')) {
    const task = PREDEFINED_VOICE_TASKS.find(t => t.id === 'alarm');
    return {
      handled: true,
      action: 'alarm',
      reply: task.execute(context, lower)
    };
  }

  // 9. Dynamic Notes
  if (lower.startsWith('add note') || lower.startsWith('take a note') || lower.startsWith('take note') || lower.startsWith('save note') || lower.startsWith('remember that')) {
    const task = PREDEFINED_VOICE_TASKS.find(t => t.id === 'notes');
    return {
      handled: true,
      action: 'notes',
      reply: task.execute(context, lower)
    };
  }

  // 10. Dynamic Phone Calls
  if (lower.startsWith('call ') || lower.startsWith('make a call to') || lower.startsWith('phone call to')) {
    const task = PREDEFINED_VOICE_TASKS.find(t => t.id === 'call');
    return {
      handled: true,
      action: 'call',
      reply: task.execute(context, lower)
    };
  }

  // 11. Dynamic Model Switching
  if (lower.startsWith('switch model') || lower.startsWith('switch to ') || lower.startsWith('use coder') || lower.startsWith('use qwen') || lower.startsWith('use image model')) {
    const task = PREDEFINED_VOICE_TASKS.find(t => t.id === 'switch_model');
    return {
      handled: true,
      action: 'switch_model',
      reply: task.execute(context, lower)
    };
  }

  // 12. Standard Match with predefined tasks
  const matchedVoice = findMatchingVoiceTask(lower);
  if (matchedVoice) {
    return {
      handled: true,
      action: matchedVoice.id,
      reply: matchedVoice.execute(context, lower)
    };
  }

  const matchedWeb = findMatchingWebTask(lower);
  if (matchedWeb) {
    if (isWebModeEnabled) {
      return {
        handled: true,
        action: matchedWeb.id,
        reply: matchedWeb.execute(lower)
      };
    } else {
      return {
        handled: true,
        action: 'web_locked',
        reply: "Web automation mode is currently disabled, sir. Say 'enable web mode' to unlock browser actions."
      };
    }
  }

  return null;
}

export function findMatchingWebTask(queryText) {
  const lower = queryText.toLowerCase().trim();
  return PREDEFINED_WEB_TASKS.find(task =>
    task.triggers.some(trigger => lower.includes(trigger))
  );
}

export function findMatchingVoiceTask(queryText) {
  const lower = queryText.toLowerCase().trim();
  return PREDEFINED_VOICE_TASKS.find(task =>
    task.triggers.some(trigger => lower.includes(trigger) || lower === trigger)
  );
}
