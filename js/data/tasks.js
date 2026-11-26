// ============================================================
//  CHAKRA CORE – tasks.js  (data layer)
//  Task pool for Stage 1: Shadow Clone Defense.
//  All reason strings use safe wording from Section 2.
// ============================================================

/** @typedef {{ id:string, label:string, icon:string, correct:'cpu'|'gpu'|'npu'|'both', reason:string }} Task */

/** @type {Task[]} */
export const TASKS = [
  {
    id:      'open_app',
    label:   'Open an app instantly',
    icon:    '⚡',
    correct: 'cpu',
    reason:  'Quick, low-delay work suits the CPU.',
  },
  {
    id:      'send_msg',
    label:   'Send a message',
    icon:    '💬',
    correct: 'cpu',
    reason:  'Everyday quick tasks go to the CPU.',
  },
  {
    id:      'render_video',
    label:   'Render a heavy video effect',
    icon:    '🎬',
    correct: 'gpu',
    reason:  'Heavy visual work suits the GPU.',
  },
  {
    id:      'edit_photo',
    label:   'Edit a photo with filters',
    icon:    '🖼️',
    correct: 'gpu',
    reason:  'Graphics-heavy tasks suit the GPU.',
  },
  {
    id:      'play_game',
    label:   'Play a fast 3D game',
    icon:    '🎮',
    correct: 'gpu',
    reason:  'Games lean on the GPU, not the NPU.',
  },
  {
    id:      'blur_bg',
    label:   'Blur your background on a long call',
    icon:    '📹',
    correct: 'npu',
    reason:  'Steady AI at low power suits the NPU.',
  },
  {
    id:      'live_captions',
    label:   'Live captions through a lecture',
    icon:    '📝',
    correct: 'npu',
    reason:  'Sustained AI tasks are built for the NPU.',
  },
  {
    id:      'noise_cancel',
    label:   'Noise-cancel your voice',
    icon:    '🎙️',
    correct: 'npu',
    reason:  'Steady AI is the NPU\'s strength.',
  },
  {
    id:      'smart_search',
    label:   'Smart photo search',
    icon:    '🔍',
    correct: 'npu',
    reason:  'AI that runs repeatedly suits the NPU.',
  },
  {
    id:      'ai_thumbnail',
    label:   'Create a thumbnail with AI',
    icon:    '🤖',
    correct: 'both',   // GPU or NPU – accept either
    reason:  'Apps decide where AI runs: GPU or NPU.',
  },
  // Extra tasks to reach at least 20 possible spawns
  {
    id:      'compress_file',
    label:   'Compress a large archive',
    icon:    '📦',
    correct: 'cpu',
    reason:  'Quick computational work suits the CPU.',
  },
  {
    id:      'scroll_web',
    label:   'Scroll a webpage',
    icon:    '🖱️',
    correct: 'cpu',
    reason:  'Simple UI tasks run on the CPU.',
  },
  {
    id:      'export_4k',
    label:   'Export a 4K video',
    icon:    '📺',
    correct: 'gpu',
    reason:  'High-resolution export is GPU-intensive.',
  },
  {
    id:      'realtime_translate',
    label:   'Real-time speech translation',
    icon:    '🌐',
    correct: 'npu',
    reason:  'Sustained AI translation suits the NPU.',
  },
  {
    id:      'style_transfer',
    label:   'Apply AI style to artwork',
    icon:    '🎨',
    correct: 'both',
    reason:  'Apps decide where AI runs: GPU or NPU.',
  },
  {
    id:      'spreadsheet',
    label:   'Calculate a large spreadsheet',
    icon:    '📊',
    correct: 'cpu',
    reason:  'Number-crunching apps use the CPU.',
  },
  {
    id:      '3d_render',
    label:   'Render a 3D scene',
    icon:    '🧊',
    correct: 'gpu',
    reason:  '3D rendering leans on the GPU.',
  },
  {
    id:      'voice_command',
    label:   'Always-listening voice command',
    icon:    '🎤',
    correct: 'npu',
    reason:  'Low-power, always-on AI suits the NPU.',
  },
  {
    id:      'email_sort',
    label:   'Sort incoming emails',
    icon:    '📧',
    correct: 'cpu',
    reason:  'General app logic runs on the CPU.',
  },
  {
    id:      'live_filter',
    label:   'Apply live face filters on video',
    icon:    '😎',
    correct: 'npu',
    reason:  'Sustained video AI suits the NPU.',
  },
];

export default TASKS;
