document.addEventListener('DOMContentLoaded', function() {
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const newChatBtn = document.querySelector('.new-chat-btn');
    
    // Initial greeting from the AI
    addMessage('assistant', "Hello! I'm your AI Event Planning Assistant. I can help you with:\n\n- Venue selection and booking\n- Theme and decoration ideas\n- Catering and menu planning\n- Guest list management\n- Budgeting and cost estimation\n- Timeline creation\n- Vendor recommendations\n\nWhat type of event are you planning today?");

    // New Event button functionality
    newChatBtn.addEventListener('click', function() {
        // Clear the chat messages
        chatMessages.innerHTML = '';
        // Restart with a fresh greeting
        addMessage('assistant', "Hello again! I'm your AI Event Planning Assistant. What new event would you like to plan today?");
        // Focus the input field
        userInput.focus();
    });

    // Send message when button is clicked
    sendBtn.addEventListener('click', sendMessage);
    
    // Send message when Enter is pressed
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    function sendMessage() {
        const message = userInput.value.trim();
        if (message === '') return;
        
        // Add user message to chat
        addMessage('user', message);
        userInput.value = '';
        
        // Show typing indicator
        showTypingIndicator();
        
        // Send message to server
        fetch('/send_message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Remove typing indicator
            removeTypingIndicator();
            
            if (data.error) {
                addMessage('assistant', `Sorry, I encountered an error: ${data.error}`);
            } else {
                addMessage('assistant', data.response);
            }
        })
        .catch(error => {
            removeTypingIndicator();
            addMessage('assistant', "Sorry, I'm having trouble connecting to the server. Please check your connection and try again.");
            console.error('Fetch error:', error);
        });
    }
    
    function addMessage(role, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${role}`;
        
        const roleDiv = document.createElement('div');
        roleDiv.className = 'message-role';
        roleDiv.textContent = role === 'user' ? 'You' : 'AI';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        textDiv.textContent = content;
        
        contentDiv.appendChild(textDiv);
        messageDiv.appendChild(roleDiv);
        messageDiv.appendChild(contentDiv);
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message message-ai';
        typingDiv.id = 'typing-indicator';
        
        const roleDiv = document.createElement('div');
        roleDiv.className = 'message-role';
        roleDiv.textContent = 'AI';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const typingContainer = document.createElement('div');
        typingContainer.className = 'typing-indicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingContainer.appendChild(dot);
        }
        
        contentDiv.appendChild(typingContainer);
        typingDiv.appendChild(roleDiv);
        typingDiv.appendChild(contentDiv);
        
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    function removeTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    // Focus the input field when the page loads
    userInput.focus();
});