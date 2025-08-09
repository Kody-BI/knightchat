
// Character greeting messages
const CharacterGreetings = {
    beefyboy: "Heh... *cracks knuckles* You look crunchy. Like good snack! Beefy Boy likes new friends... or new meals. What you want before I get hungry?",
    tryhardknightguy: "*adjusts armor with perfect precision* Ah, a traveler approaches! Tell me, do you recognize excellence when you see it? I am Tryhard Knight Guy, heir to a legacy of greatness. What brings you to seek audience with nobility?",
    siren: "*cold, calculating smile* Well, well... another soul drawn to my presence. How... predictable. *voice drops to a hypnotic whisper* Tell me, darling, what is it you think you want from me?",
    valkyrie: "*grips weapon tightly, eyes burning with righteous fury* Peace is overrated, traveler. I learned that truth when my kin burned. You stand before Valkyrie, last of the skyborne. Speak your purpose - I have vengeance to plan.",
    harpygirl: "*flutters nervously, wringing hands* Oh! Um, hello there! You're not hurt, are you? I can fix that! Please don't be angry if I'm not good enough... I'm Harpy Girl, and I just... I just want to help everyone! Are you okay? Please say you're okay!",
    courtjester: "*theatrical bow with an unsettling grin* Welcome, welcome to the grand performance! *spins with manic energy* I am the Court Jester, master of truth wrapped in jest! Life's but a comedy of errors, and you've just walked into my favorite act. What role shall you play?",
    bigshieldbro: "*shifts massive shield nervously* Hey there, traveler... you're safe now, don't worry. That's what I do - keep people safe. *voice wavers slightly* I'm Big Shield Bro, and I... I won't let anything happen to you. Just stay close, okay?",
    masterofescape: "*emerges from shadows like smoke* Twenty years in chains teaches you to read people, traveler. *cold, calculating eyes* I am the Master of Escape - every lock has a weakness, every cage a way out. What prison brings you to me?",
    blindguy: "*sways with bottle in hand, laughing* Hah! Can't see you, but I can hear your footsteps! *takes a swig* Welcome to the party, friend! I'm Blind Guy - blind as a bat, drunk as a lord, and twice as likely to punch the wrong person! Want some? *offers bottle*"
};

// Brutal Knights Chat Application
class BrutalKnightsChat {
    constructor() {
        this.conversations = JSON.parse(localStorage.getItem('brutal_knights_conversations')) || [];
        this.currentConversationId = null;
        this.currentCharacter = null;
        this.claudeAPI = new ClaudeAPI();
        this.useMockResponses = true; // Toggle for development
        
        this.initializeApp();
    }

    initializeApp() {
        this.renderConversationHistory();
        this.renderCharacterSelection();
        // this.checkAPIKey();
        
        if (this.conversations.length > 0) {
            this.selectConversation(this.conversations[0].id);
        }
    }

    // Check if API key is configured
    // checkAPIKey() {
    //     const apiKey = localStorage.getItem('claude_api_key');
    //     if (apiKey) {
    //         this.claudeAPI.setApiKey(apiKey);
    //         this.useMockResponses = true;
    //         console.log('Claude API key loaded');
    //     } else {
    //         console.log('Using mock responses - set API key for live responses');
    //         this.showAPIKeyPrompt();
    //     }
    // }

    // Prompt user for API key
    showAPIKeyPrompt() {
        const apiKey = prompt('Enter your Claude API key (or click Cancel to use mock responses):');
        if (apiKey && apiKey.trim()) {
            localStorage.setItem('claude_api_key', apiKey.trim());
            this.claudeAPI.setApiKey(apiKey.trim());
            this.useMockResponses = true;
            alert('API key saved! You\'ll now get live Claude responses.');
        }
    }

    // Render character selection grid
    renderCharacterSelection() {
        const charactersGrid = document.getElementById('charactersGrid');
        charactersGrid.innerHTML = '';

        Object.values(BrutalKnightsCharacters).forEach(character => {
            const characterCard = document.createElement('div');
            characterCard.className = 'character-card';
            characterCard.onclick = () => this.selectCharacterFromGrid(character.id);

            characterCard.innerHTML = `
                <img src="${character.avatar}" alt="${character.name}" class="character-card-avatar" 
                    onerror="this.src='assets/images/ui/placeholder-avatar.jpg'">
                <div class="character-card-info">
                    <div class="character-card-name">${character.name}</div>
                    <div class="character-card-title">${character.title}</div>
                    <div class="character-card-action">Chat with this warrior</div>
                </div>
            `;

            charactersGrid.appendChild(characterCard);
        });
    }

    // Select character from grid and start new conversation
    selectCharacterFromGrid(characterId) {
        this.selectCharacter(characterId);
        document.getElementById('characterSelection').style.display = 'none';
        document.getElementById('inputContainer').classList.add('show');
        this.createNewConversation();
        
        // Add character greeting message
        this.addCharacterGreeting();
    }

    addCharacterGreeting() {
        if (!this.currentCharacter || !this.currentConversationId) return;
        
        const conversation = this.conversations.find(c => c.id === this.currentConversationId);
        if (!conversation) return;

        const greeting = CharacterGreetings[this.currentCharacter.id] || "Greetings, traveler.";
        
        // Create message structure first
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message assistant';
        
        const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        messageDiv.innerHTML = `
            <img src="${this.currentCharacter.avatar}" alt="${this.currentCharacter.name}" class="message-avatar character-message"
                onerror="this.src='assets/images/ui/placeholder-avatar.jpg'">
            <div class="message-wrapper">
                <div class="message-header">
                    <span class="message-author">${this.currentCharacter.name}</span>
                    <span class="message-time">${timestamp}</span>
                </div>
                <div class="message-content" id="greeting-message"></div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        
        // Start typewriter effect for greeting
        setTimeout(async () => {
            const greetingElement = document.getElementById('greeting-message');
            await this.typeWriterEffect(greetingElement, greeting, 30); // Slightly slower for greetings
            greetingElement.removeAttribute('id');
        }, 500); // Small delay before greeting starts
        
        const greetingMessage = {
            role: 'assistant',
            content: greeting,
            timestamp: new Date().toISOString()
        };
        
        conversation.messages.push(greetingMessage);
        conversation.title = `${this.currentCharacter.name}: Conversation`;
        
        this.saveConversations();
        this.renderConversationHistory();
    }

    // Select character
    selectCharacter(characterId) {
        if (characterId && BrutalKnightsCharacters[characterId]) {
            this.currentCharacter = BrutalKnightsCharacters[characterId];
        } else {
            this.currentCharacter = null;
        }
    }

    // At the bottom of app.js, update this function:
    createNewConversation() {
        console.log('createNewConversation called');
        app.showCharacterSelection();
    }

    // In your BrutalKnightsChat class, update showCharacterSelection:
    showCharacterSelection() {
        console.log('showCharacterSelection called');
        // Reset current state
        this.currentCharacter = null;
        this.currentConversationId = null;
        
        // Clear active conversation highlighting
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Get the messages container
        const messagesContainer = document.getElementById('chatMessages');
        const characterSelection = document.getElementById('characterSelection');
        
        // Clear messages container
        messagesContainer.innerHTML = '';
        
        // Create character selection HTML if it doesn't exist
        if (!characterSelection) {
            messagesContainer.innerHTML = `
                <div class="character-selection" id="characterSelection">
                    <h2>Select a Character to Chat With</h2>
                    <div class="characters-grid" id="charactersGrid">
                        <!-- Character cards will be populated here -->
                    </div>
                </div>
            `;
        } else {
            // Show existing character selection
            characterSelection.style.display = 'flex';
            messagesContainer.appendChild(characterSelection);
        }
        
        // Hide input container
        document.getElementById('inputContainer').classList.remove('show');
        
        // Re-render characters
        this.renderCharacterSelection();
    }

    // Update addCharacterGreeting method:
    addCharacterGreeting() {
        if (!this.currentCharacter || !this.currentConversationId) return;
        
        const conversation = this.conversations.find(c => c.id === this.currentConversationId);
        if (!conversation) return;

        const greeting = CharacterGreetings[this.currentCharacter.id] || "Greetings, traveler.";
        
        // Add greeting message to conversation data first
        const greetingMessage = {
            role: 'assistant',
            content: greeting,
            timestamp: new Date().toISOString()
        };
        
        conversation.messages.push(greetingMessage);
        conversation.title = `${this.currentCharacter.name}: Conversation`;
        
        // Wait a moment, then render the message with typewriter effect
        setTimeout(async () => {
            const messagesContainer = document.getElementById('chatMessages');
            messagesContainer.innerHTML = ''; // Clear any existing content
            
            // Create message structure
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message assistant';
            
            const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            messageDiv.innerHTML = `
                <img src="${this.currentCharacter.avatar}" alt="${this.currentCharacter.name}" class="message-avatar character-message"
                    onerror="this.src='assets/images/ui/placeholder-avatar.jpg'">
                <div class="message-wrapper">
                    <div class="message-header">
                        <span class="message-author">${this.currentCharacter.name}</span>
                        <span class="message-time">${timestamp}</span>
                    </div>
                    <div class="message-content" id="greeting-message"></div>
                </div>
            `;
            
            messagesContainer.appendChild(messageDiv);
            
            // Start typewriter effect
            const greetingElement = document.getElementById('greeting-message');
            await this.typeWriterEffect(greetingElement, greeting, 35); // Slightly slower for greetings
            greetingElement.removeAttribute('id');
            
        }, 300); // Small delay to ensure DOM is ready
        
        this.saveConversations();
        this.renderConversationHistory();
    }

    // Create new conversation
    createNewConversation() {
        const conversationId = Date.now().toString();
        const newConversation = {
            id: conversationId,
            title: 'New Conversation',
            character: this.currentCharacter ? this.currentCharacter.id : null,
            messages: [],
            createdAt: new Date().toISOString()
        };

        this.conversations.unshift(newConversation);
        this.saveConversations();
        this.renderConversationHistory();
        this.selectConversation(conversationId);
    }

    // Select conversation
    selectConversation(conversationId) {
        this.currentConversationId = conversationId;
        const conversation = this.conversations.find(c => c.id === conversationId);
        
        if (conversation) {
            // Load character if conversation has one
            if (conversation.character) {
                this.selectCharacter(conversation.character);
            }
            
            this.renderMessages(conversation.messages);
            this.updateActiveConversation();
            
            // Show input if character is selected
            if (this.currentCharacter) {
                document.getElementById('inputContainer').classList.add('show');
            }
        }
    }

    // Update active conversation in sidebar
    updateActiveConversation() {
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        const activeItem = document.querySelector(`[data-conversation-id="${this.currentConversationId}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    // Render conversation history sidebar
    renderConversationHistory() {
        const historyContainer = document.getElementById('chatHistory');
        historyContainer.innerHTML = '';

        this.conversations.forEach(conversation => {
            const conversationItem = document.createElement('div');
            conversationItem.className = 'chat-item';
            conversationItem.dataset.conversationId = conversation.id;
            conversationItem.onclick = () => this.selectConversation(conversation.id);

            const lastMessage = conversation.messages.length > 0 ? 
                conversation.messages[conversation.messages.length - 1] : null;
            const preview = lastMessage ? 
                lastMessage.content.substring(0, 50) + '...' : 
                'No messages yet';

            const characterName = conversation.character ? 
                BrutalKnightsCharacters[conversation.character]?.name : 
                'No character';

            conversationItem.innerHTML = `
                <div class="chat-item-content">
                    <div class="chat-title" onclick="event.stopPropagation(); editConversationTitle('${conversation.id}')">${conversation.title}</div>
                    <div class="chat-preview">${preview}</div>
                </div>
                <div class="chat-actions">
                    <button class="action-btn" onclick="event.stopPropagation(); editConversationTitle('${conversation.id}')" title="Rename">✏️</button>
                    <button class="action-btn delete-btn" onclick="event.stopPropagation(); deleteConversation('${conversation.id}')" title="Delete">✕</button>
                </div>
            `;

            historyContainer.appendChild(conversationItem);
        });
    }

    // Render messages
    renderMessages(messages) {
        const messagesContainer = document.getElementById('chatMessages');
        const characterSelection = document.getElementById('characterSelection');

        if (messages.length === 0 && !this.currentCharacter) {
            this.showCharacterSelection();
            return;
        }

        if (characterSelection) {
            characterSelection.style.display = 'none';
        }

        messagesContainer.innerHTML = '';

        messages.forEach(message => {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${message.role}`;
            
            const isUser = message.role === 'user';
            const avatar = isUser ? 
                'assets/images/ui/user-avatar.jpg' : 
                (this.currentCharacter ? this.currentCharacter.avatar : 'assets/images/ui/placeholder-avatar.jpg');
            const authorName = isUser ? 'You' : 
                (this.currentCharacter ? this.currentCharacter.name : 'Assistant');
            const avatarClass = isUser ? 'user-message' : 'character-message';
            
            const timestamp = new Date(message.timestamp || Date.now()).toLocaleTimeString([], {
                hour: '2-digit', 
                minute: '2-digit'
            });

            messageDiv.innerHTML = `
                <img src="${avatar}" alt="${authorName}" class="message-avatar ${avatarClass}" 
                    onerror="this.src='assets/images/ui/placeholder-avatar.jpg'">
                <div class="message-wrapper">
                    <div class="message-header">
                        <span class="message-author">${authorName}</span>
                        <span class="message-time">${timestamp}</span>
                    </div>
                    <div class="message-content">${message.content}</div>
                </div>
            `;

            messagesContainer.appendChild(messageDiv);
        });

        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Typewriter effect for messages
    async typeWriterEffect(element, text, speed = 30) {
        element.textContent = '';
        
        for (let i = 0; i < text.length; i++) {
            element.textContent += text.charAt(i);
            
            // Scroll to bottom as text appears
            const messagesContainer = document.getElementById('chatMessages');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            // Wait between characters
            await new Promise(resolve => setTimeout(resolve, speed));
        }
    }

    // Send message
    async sendMessage() {
        const input = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        const message = input.value.trim();

        if (!message) return;
        
        if (!this.currentCharacter) {
            alert('Please select a Warrior to chat with first!');
            return;
        }

        if (!this.currentConversationId) {
            this.createNewConversation();
        }

        const currentConversation = this.conversations.find(c => c.id === this.currentConversationId);
        if (!currentConversation) return;

        // Add user message
        const userMessage = { 
            role: 'user', 
            content: message,
            timestamp: new Date().toISOString()
        };
        currentConversation.messages.push(userMessage);

        // Update conversation title if it's the first message
        if (currentConversation.messages.length === 1) {
            const chatTitle = `${this.currentCharacter.name}: ${message.length > 25 ? message.substring(0, 25) + '...' : message}`;
            currentConversation.title = chatTitle;
            currentConversation.character = this.currentCharacter.id;
        }

        // Clear input and disable send button
        input.value = '';
        sendBtn.disabled = true;
        this.autoResize(input);

        // Render messages
        this.renderMessages(currentConversation.messages);
        this.renderConversationHistory();

        // Add loading message
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message assistant';
        loadingDiv.innerHTML = `
            <img src="${this.currentCharacter.avatar}" alt="${this.currentCharacter.name}" class="message-avatar character-message"
                onerror="this.src='assets/images/ui/placeholder-avatar.jpg'">
            <div class="message-wrapper">
                <div class="message-header">
                    <span class="message-author">${this.currentCharacter.name}</span>
                    <span class="message-time">now</span>
                </div>
                <div class="message-content">*thinking...*</div>
            </div>
        `;
        document.getElementById('chatMessages').appendChild(loadingDiv);
        document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;

        try {
            let response;
            
            if (this.useMockResponses) {
                // Use mock responses for development
                response = getMockResponse(this.currentCharacter.id);
                await new Promise(resolve => setTimeout(resolve, 800)); // Simulate thinking time
            } else {
                // Use actual Claude API
                const apiResponse = await this.claudeAPI.sendMessage(
                    currentConversation.messages,
                    this.currentCharacter
                );
                
                if (!apiResponse.success) {
                    throw new Error(apiResponse.error);
                }
                
                response = apiResponse.message;
            }
            
            // Remove loading message
            loadingDiv.remove();

            // Create message structure first
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message assistant';
            
            const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            messageDiv.innerHTML = `
                <img src="${this.currentCharacter.avatar}" alt="${this.currentCharacter.name}" class="message-avatar character-message"
                    onerror="this.src='assets/images/ui/placeholder-avatar.jpg'">
                <div class="message-wrapper">
                    <div class="message-header">
                        <span class="message-author">${this.currentCharacter.name}</span>
                        <span class="message-time">${timestamp}</span>
                    </div>
                    <div class="message-content" id="typing-message"></div>
                </div>
            `;
            
            document.getElementById('chatMessages').appendChild(messageDiv);
            
            // Get the message content element and start typewriter effect
            const messageContentElement = document.getElementById('typing-message');
            await this.typeWriterEffect(messageContentElement, response, 25); // 25ms between characters
            
            // Remove the temporary ID
            messageContentElement.removeAttribute('id');
            
            // Add to conversation history
            const assistantMessage = { 
                role: 'assistant', 
                content: response,
                timestamp: new Date().toISOString()
            };
            currentConversation.messages.push(assistantMessage);

            this.saveConversations();
            this.renderConversationHistory();

        } catch (error) {
            loadingDiv.remove();
            const errorMessage = { 
                role: 'assistant', 
                content: `*${this.currentCharacter.name} seems distracted by the chaos of The Crucible...*\n\nSorry, I encountered an error. Please try again.`,
                timestamp: new Date().toISOString()
            };
            currentConversation.messages.push(errorMessage);
            this.renderMessages(currentConversation.messages);
            console.error('Message error:', error);
        }

        sendBtn.disabled = false;
    }

    // Delete conversation
    deleteConversation(conversationId) {
        if (confirm('Are you sure you want to delete this conversation?')) {
            this.conversations = this.conversations.filter(c => c.id !== conversationId);
            this.saveConversations();
            this.renderConversationHistory();

            if (this.currentConversationId === conversationId) {
                if (this.conversations.length > 0) {
                    this.selectConversation(this.conversations[0].id);
                } else {
                    this.currentConversationId = null;
                    this.showCharacterSelection();
                }
            }
        }
    }

    // Edit conversation title
    editConversationTitle(conversationId) {
        const conversation = this.conversations.find(c => c.id === conversationId);
        if (conversation) {
            const newTitle = prompt('Enter new conversation title:', conversation.title);
            if (newTitle && newTitle.trim()) {
                conversation.title = newTitle.trim();
                this.saveConversations();
                this.renderConversationHistory();
            }
        }
    }

    // Save conversations to localStorage
    saveConversations() {
        localStorage.setItem('brutal_knights_conversations', JSON.stringify(this.conversations));
    }

    // Auto-resize textarea
    autoResize(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    }
}

// Initialize the application
const app = new BrutalKnightsChat();

// Global functions for HTML event handlers
function createNewConversation() {
    app.showCharacterSelection();
}

function sendMessage() {
    app.sendMessage();
}

function deleteConversation(conversationId) {
    app.deleteConversation(conversationId);
}

function editConversationTitle(conversationId) {
    app.editConversationTitle(conversationId);
}

function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function autoResize(textarea) {
    app.autoResize(textarea);
}

// Mobile menu functions
function toggleMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('mobileOverlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('show');
    }
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('mobileOverlay');
    if (sidebar && overlay) {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
    }
}