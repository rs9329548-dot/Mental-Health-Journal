// --- J O U R N A L   L O G I C ---

const journalForm = document.getElementById('journal-form');
const entriesDisplay = document.getElementById('entries-display');
const entryDateInput = document.getElementById('entry-date');

// Set today's date as default
entryDateInput.value = new Date().toISOString().substring(0, 10);

// Load entries from localStorage when the page loads
document.addEventListener('DOMContentLoaded', loadEntries);

journalForm.addEventListener('submit', function(e) {
    e.preventDefault(); // Stop page refresh

    const date = entryDateInput.value;
    const text = document.getElementById('entry-text').value;

    if (text.trim() === "") return; // Don't save empty entries

    const newEntry = { date, text };

    saveEntry(newEntry);
    displayEntry(newEntry);

    // Clear the form
    document.getElementById('entry-text').value = '';
});

function saveEntry(entry) {
    // Get existing entries or initialize an empty array
    let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];

    // Add the new entry
    entries.push(entry);

    // Save back to localStorage
    localStorage.setItem('journalEntries', JSON.stringify(entries));
}

function loadEntries() {
    let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];

    // Clear placeholder
    entriesDisplay.innerHTML = '';

    if (entries.length === 0) {
        entriesDisplay.innerHTML = '<p class="placeholder">No entries yet. Start writing!</p>';
    } else {
        // Display entries, most recent first
        entries.slice().reverse().forEach(displayEntry);
    }
}

function displayEntry(entry) {
    const entryDiv = document.createElement('div');
    entryDiv.classList.add('entry-item');
    
    // Convert date format for display
    const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    entryDiv.innerHTML = `
        <h4>${formattedDate}</h4>
        <p>${entry.text}</p>
    `;

    // Add entry to the top of the display area
    entriesDisplay.prepend(entryDiv);
}


// --- C H A T B O T   L O G I C ---

const chatForm = document.getElementById('chat-form');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');

// Simple set of rules for the bot to follow
const BOT_RESPONSES = {
    // Keywords are normalized to lowercase
    "hello": "Hello! I'm glad you reached out. How has your day been?",
    "hi": "Hello! I'm glad you reached out. How has your day been?",
    "bad": "I hear you. It's okay to have a bad day. Can you tell me one small thing that made it hard?",
    "sad": "I hear you. It's okay to have a bad day. Can you tell me one small thing that made it hard?",
    "stressed": "That sounds tough. Remember to take a deep breath. What's one thing you can do right now to relax?",
    "thank you": "You're very welcome! I'm here anytime you need to talk.",
    "thanks": "You're very welcome! I'm here anytime you need to talk.",
    "default": "I'm sorry, I don't quite understand that yet. Can you tell me a little more about how you feel?",
    "sleep": "Getting enough sleep is so important. Try to wind down 30 minutes before bed with a book or gentle music.",
};

chatForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const userText = userInput.value.trim();
    if (userText === "") return;

    appendMessage(userText, 'user-message');
    userInput.value = '';

    // Generate and append bot response after a short delay
    setTimeout(() => {
        const botResponse = generateBotResponse(userText);
        appendMessage(botResponse, 'bot-message');
    }, 1000); // 1 second delay to simulate thinking
});

function appendMessage(text, className) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', className);
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    
    // Automatically scroll to the bottom of the chat
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateBotResponse(userText) {
    const lowerText = userText.toLowerCase();

    // Check if any keyword matches
    for (const keyword in BOT_RESPONSES) {
        if (lowerText.includes(keyword)) {
            return BOT_RESPONSES[keyword];
        }
    }

    // Return the default response if no keywords are found
    return BOT_RESPONSES["default"];
}

journalForm.addEventListener('submit', function(e) {
    e.preventDefault(); 

    const date = entryDateInput.value;
    const text = document.getElementById('entry-text').value;
    // --- NEW LINE: Capture the selected mood ---
    const mood = document.querySelector('input[name="mood"]:checked')?.value || 'N/A'; 
    // ------------------------------------------

    if (text.trim() === "") return; 

    // --- NEW LINE: Include mood in the saved entry object ---
    const newEntry = { date, mood, text };
    // --------------------------------------------------------

    saveEntry(newEntry);
    displayEntry(newEntry);

    // Clear the form (and uncheck mood)
    document.getElementById('entry-text').value = '';
    document.querySelector('input[name="mood"]:checked').checked = false;
});

function displayEntry(entry) {
    // ... (existing code for creating entryDiv) ...

    const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    entryDiv.innerHTML = `
        <h4>
            <span>${formattedDate}</span>
            <span class="entry-mood">${entry.mood}</span> 
        </h4>
        <p>${entry.text}</p>
    `;

    // ... (existing code for prepending entryDiv) ...
}

// Quick Reply Suggestions keyed to the last bot response.
const QUICK_REPLIES = {
    "Hello! I'm glad you reached out. How has your day been?": ["Good", "Bad", "Stressed"],
    "I hear you. It's okay to have a bad day. Can you tell me one small thing that made it hard?": ["Work stress", "Family issues", "Don't know"],
    "That sounds tough. Remember to take a deep breath. What's one thing you can do right now to relax?": ["Listen to music", "Go for a walk", "Write it down"],
    "default": ["Tell me a joke", "Talk about sleep", "What is mindfulness?"],
};

// Function to add quick reply buttons
function appendQuickReplies(botResponse) {
    // Check if we have suggested replies for this bot response
    const replies = QUICK_REPLIES[botResponse] || QUICK_REPLIES["default"];
    
    const replyDiv = document.createElement('div');
    replyDiv.classList.add('quick-replies');

    replies.forEach(reply => {
        const button = document.createElement('button');
        button.textContent = reply;
        button.addEventListener('click', () => {
            // When button is clicked, simulate a user sending that message
            userInput.value = reply;
            chatForm.dispatchEvent(new Event('submit'));
        });
        replyDiv.appendChild(button);
    });

    chatMessages.appendChild(replyDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ... (inside the form submit handler, after the bot response is generated) ...

    // Generate and append bot response after a short delay
    setTimeout(() => {
        const botResponse = generateBotResponse(userText);
        appendMessage(botResponse, 'bot-message');
        
        // --- NEW LINE: Append Quick Replies ---
        appendQuickReplies(botResponse);
        // ------------------------------------
        
    }, 1000); 
});

