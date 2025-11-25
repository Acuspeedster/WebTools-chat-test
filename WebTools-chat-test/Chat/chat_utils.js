// Chat Utilities Module
// Provides conversation persistence, voice features, and UI helpers

// ============= Conversation Persistence =============

export function save_conversation() {
    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    const messages = Array.from(chatBox.children).map(div => ({
        role: div.className.includes('assistant') ? 'assistant' : 'user',
        content: div.textContent.replace(/\d{1,2}:\d{2}(:\d{2})?\s?(AM|PM)?$/i, '').trim(),
        timestamp: new Date().toISOString()
    }));
    
    try {
        localStorage.setItem('chat_history', JSON.stringify(messages));
        localStorage.setItem('chat_history_date', new Date().toISOString());
        return true;
    } catch (error) {
        console.error('Failed to save conversation:', error);
        return false;
    }
}

export function load_conversation() {
    try {
        const history = JSON.parse(localStorage.getItem('chat_history') || '[]');
        const chatBox = document.getElementById("chatBox");
        
        if (!chatBox || history.length === 0) return false;

        // Clear existing messages
        chatBox.innerHTML = '';

        // Add back saved messages
        history.forEach(msg => {
            add_text_to_chat_with_timestamp(msg.content, msg.role);
        });

        return true;
    } catch (error) {
        console.error('Failed to load conversation:', error);
        return false;
    }
}

export function clear_conversation() {
    const chatBox = document.getElementById("chatBox");
    if (chatBox) {
        chatBox.innerHTML = '';
    }
    
    try {
        localStorage.removeItem('chat_history');
        localStorage.removeItem('chat_history_date');
    } catch (error) {
        console.error('Failed to clear conversation:', error);
    }
}

export function export_conversation(format = 'txt') {
    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    const messages = Array.from(chatBox.children).map(div => {
        const role = div.className.includes('assistant') ? 'Assistant' : 'User';
        const content = div.textContent;
        return `${role}: ${content}`;
    });

    const content = messages.join('\n\n');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    if (format === 'txt') {
        const blob = new Blob([content], { type: 'text/plain' });
        download_blob(blob, `chat_${timestamp}.txt`);
    } else if (format === 'json') {
        const json_messages = Array.from(chatBox.children).map(div => ({
            role: div.className.includes('assistant') ? 'assistant' : 'user',
            content: div.textContent,
            timestamp: new Date().toISOString()
        }));
        const blob = new Blob([JSON.stringify(json_messages, null, 2)], { type: 'application/json' });
        download_blob(blob, `chat_${timestamp}.json`);
    }
}

function download_blob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ============= Voice Features =============

let recognition = null;
let synthesis = window.speechSynthesis;
let isListening = false;

export function init_voice_input() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const userInput = document.getElementById('userInput');
            if (userInput) {
                userInput.value = transcript;
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            stop_voice_input();
        };

        recognition.onend = () => {
            stop_voice_input();
        };

        return true;
    }
    return false;
}

export function start_voice_input() {
    if (recognition && !isListening) {
        try {
            recognition.start();
            isListening = true;
            
            // Update button appearance
            const recButton = document.getElementById('sendButton');
            if (recButton) {
                recButton.classList.add('recording');
                recButton.textContent = '🔴 Rec';
            }
            
            return true;
        } catch (error) {
            console.error('Failed to start voice input:', error);
            return false;
        }
    }
    return false;
}

export function stop_voice_input() {
    if (recognition && isListening) {
        try {
            recognition.stop();
            isListening = false;
            
            // Update button appearance
            const recButton = document.getElementById('sendButton');
            if (recButton) {
                recButton.classList.remove('recording');
                recButton.textContent = 'Rec';
            }
        } catch (error) {
            console.error('Failed to stop voice input:', error);
        }
    }
}

export function toggle_voice_input() {
    if (isListening) {
        stop_voice_input();
    } else {
        start_voice_input();
    }
}

export function speak_response(text, rate = 0.9) {
    if (synthesis && text) {
        // Cancel any ongoing speech
        synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Get a natural-sounding voice if available
        const voices = synthesis.getVoices();
        const preferredVoice = voices.find(voice => 
            voice.lang.startsWith('en') && voice.name.includes('Google')
        ) || voices[0];
        
        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        synthesis.speak(utterance);
    }
}

export function stop_speech() {
    if (synthesis) {
        synthesis.cancel();
    }
}

// ============= UI Helpers =============

export function add_text_to_chat_with_timestamp(text, role = "assistant") {
    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    let div_class = role === "assistant" ? "assistant-text" : "user-text";

    // Try to find the last message with the same role
    if (role === "assistant") {
        let last_message = chatBox.querySelector(`.${div_class}:last-of-type`);
        if (last_message && !last_message.querySelector('.message-timestamp')) {
            last_message.textContent += text;
            chatBox.scrollTop = chatBox.scrollHeight;
            return;
        }
    }

    // Create new message div
    let message_div = document.createElement("div");
    message_div.className = div_class;
    message_div.textContent = text;

    // Add timestamp
    const timestamp = document.createElement("span");
    timestamp.className = "message-timestamp";
    timestamp.textContent = new Date().toLocaleTimeString();
    message_div.appendChild(timestamp);

    chatBox.appendChild(message_div);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Auto-save conversation
    save_conversation();
}

export function show_typing_indicator(show = true) {
    const indicator = document.querySelector('.typing-indicator');
    if (indicator) {
        indicator.style.display = show ? 'block' : 'none';
    }
}

export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============= Quick Commands =============

const QUICK_COMMANDS = [
    { label: 'Status', text: 'Get current vehicle status' },
    { label: 'Altitude', text: 'What is my current altitude?' },
    { label: 'Location', text: 'What is my current location?' },
    { label: 'Battery', text: 'What is the battery level?' },
    { label: 'Arm', text: 'Arm the vehicle', critical: true },
    { label: 'Disarm', text: 'Disarm the vehicle', critical: true },
    { label: 'RTL', text: 'Return to launch', critical: true },
    { label: 'Mode', text: 'What flight mode am I in?' }
];

export function get_quick_commands() {
    return QUICK_COMMANDS;
}

export function execute_quick_command(command_text) {
    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.value = command_text;
        // Trigger send - this would need to call the send_message function
        const sendEvent = new CustomEvent('quickCommand', { detail: command_text });
        document.dispatchEvent(sendEvent);
    }
}

// ============= Safety Checks =============

const CRITICAL_KEYWORDS = [
    'arm', 'disarm', 'takeoff', 'take off', 'land', 'rtl', 'return to launch',
    'guided', 'auto', 'loiter', 'altitude', 'throttle', 'emergency'
];

export function is_critical_command(text) {
    const lowerText = text.toLowerCase();
    return CRITICAL_KEYWORDS.some(keyword => lowerText.includes(keyword));
}

export function show_critical_command_warning(command, callback) {
    const confirmed = confirm(
        `⚠️ CRITICAL COMMAND WARNING\n\n` +
        `You are about to execute:\n"${command}"\n\n` +
        `This command may affect vehicle safety.\n\n` +
        `Are you absolutely sure you want to proceed?`
    );
    
    if (confirmed && callback) {
        callback();
    }
    
    return confirmed;
}

// ============= Connection Status =============

export function update_connection_status(connected, details = '') {
    // This could update a status indicator in the UI
    console.log(`Connection ${connected ? 'established' : 'lost'}${details ? ': ' + details : ''}`);
}

export default {
    save_conversation,
    load_conversation,
    clear_conversation,
    export_conversation,
    init_voice_input,
    start_voice_input,
    stop_voice_input,
    toggle_voice_input,
    speak_response,
    stop_speech,
    add_text_to_chat_with_timestamp,
    show_typing_indicator,
    debounce,
    get_quick_commands,
    execute_quick_command,
    is_critical_command,
    show_critical_command_warning,
    update_connection_status
};
