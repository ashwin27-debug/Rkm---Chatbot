
/* ==========================================
   RKM'S HOME - GEMINI AI CHATBOT
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================
       1. DOM ELEMENTS
    ========================================== */

    const chatLauncher = document.getElementById("chatLauncher");
    const chatWidget = document.getElementById("chatWidget");
    const closeWidget = document.getElementById("closeWidget");

    const userInput = document.getElementById("userInput");
    const sendBtn = document.getElementById("sendBtn");

    const messages = document.getElementById("messages");
    const welcome = document.getElementById("welcome");

    const newChat = document.getElementById("newChat");

    const heroChatButton = document.getElementById("heroChatButton");
    const chatArea = document.getElementById("chatArea");


    /* ==========================================
       2. CHECK HTML ELEMENTS
    ========================================== */

    if (
        !chatLauncher ||
        !chatWidget ||
        !closeWidget ||
        !userInput ||
        !sendBtn ||
        !messages ||
        !newChat
    ) {
        console.error("Chatbot error: Missing required HTML elements.");
        return;
    }


    /* ==========================================
       3. GEMINI API CONFIGURATION
    ========================================== */

    // Add your NEW Gemini API key here.
    const API_KEY = "AQ.Ab8RN6IKB1ama3tvTJs1wu-VFSd5yRxd4KjeYOBzop2FhG_6Mg";

    // Select a model available to your API key.
    const MODEL = "gemini-3.5-flash-lite";

    const API_URL =
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;


    /* ==========================================
       4. CHAT VARIABLES
    ========================================== */

    let conversation = [];
    let isLoading = false;


    /* ==========================================
       5. OPEN CHATBOT
    ========================================== */

    function openChatbot() {

        chatWidget.classList.add("active");

        chatLauncher.style.display = "none";

        setTimeout(function () {
            userInput.focus();
        }, 300);

    }


    /* ==========================================
       6. CLOSE CHATBOT
    ========================================== */

    function closeChatbot() {

        chatWidget.classList.remove("active");

        chatLauncher.style.display = "flex";

    }


    /* ==========================================
       7. BUTTON EVENTS
    ========================================== */

    chatLauncher.addEventListener("click", openChatbot);

    closeWidget.addEventListener("click", closeChatbot);

    // Hero button is optional.
    if (heroChatButton) {
        heroChatButton.addEventListener("click", openChatbot);
    }


    /* ==========================================
       8. SCROLL TO BOTTOM
    ========================================== */

    function scrollToBottom() {

        const container = chatArea || messages;

        container.scrollTop = container.scrollHeight;

    }


    /* ==========================================
       9. DISPLAY MESSAGE
    ========================================== */

    function addMessage(text, sender) {

        const message = document.createElement("div");

        message.className = `message ${sender}`;

        const avatar = document.createElement("div");

        avatar.className = "avatar";

        avatar.textContent = sender === "user" ? "U" : "R";

        const content = document.createElement("div");

        content.className = "message-content";

        content.textContent = text;

        message.appendChild(avatar);

        message.appendChild(content);

        messages.appendChild(message);

        scrollToBottom();

        return message;

    }


    /* ==========================================
       10. TYPING INDICATOR
    ========================================== */

    function showTyping() {

        const typing = document.createElement("div");

        typing.className = "message bot typing";

        typing.id = "typingIndicator";

        const avatar = document.createElement("div");

        avatar.className = "avatar";

        avatar.textContent = "R";

        const content = document.createElement("div");

        content.className = "message-content";

        content.textContent = "Thinking...";

        typing.appendChild(avatar);

        typing.appendChild(content);

        messages.appendChild(typing);

        scrollToBottom();

        return typing;

    }


    /* ==========================================
       11. SEND MESSAGE TO GEMINI
    ========================================== */

    async function sendMessage(text = null) {

        const message = (text ?? userInput.value).trim();

        if (!message || isLoading) {
            return;
        }

        // Check API key
        if (
            !API_KEY ||
            API_KEY === "YOUR_NEW_GEMINI_API_KEY"
        ) {

            addMessage(
                "Please configure your Gemini API key in script.js.",
                "bot"
            );

            return;

        }

        // Hide welcome screen
        if (welcome) {
            welcome.style.display = "none";
        }

        // Display user message
        addMessage(message, "user");

        // Clear input
        userInput.value = "";
        userInput.style.height = "auto";

        // Save user message
        conversation.push({
            role: "user",
            parts: [{ text: message }]
        });

        isLoading = true;

        sendBtn.disabled = true;
        newChat.disabled = true;

        const typing = showTyping();

        try {

            // Gemini API request
            const response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": API_KEY
                },

                body: JSON.stringify({

                    systemInstruction: {

                        parts: [{
                            text: `
You are RKM's Home AI Assistant.

You are a friendly, professional and helpful general-purpose AI assistant.

Your responsibilities:

1. Answer questions accurately.
2. Explain difficult concepts in simple language.
3. Help with programming and technology.
4. Help with education and general knowledge.
5. Assist with writing and communication.
6. Give examples when useful.
7. Organize longer answers using headings and lists.
8. Be polite and professional.
9. Admit when you are uncertain.

Your goal is to provide a helpful
and pleasant experience to every user.
                            `
                        }]

                    },

                    contents: conversation,

                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1000
                    }

                })

            });


            // Read API response
            const data = await response.json();


            // Check errors
            if (!response.ok) {

                throw new Error(
                    data.error?.message ||
                    `Gemini API error: ${response.status}`
                );

            }


            // Extract AI response
            const reply = data.candidates?.[0]?.content?.parts
                ?.map(part => part.text || "")
                .join("")
                .trim();


            if (!reply) {

                throw new Error(
                    "Gemini returned an empty response."
                );

            }


            // Remove typing indicator
            typing.remove();

            // Display AI response
            addMessage(reply, "bot");

            // Save AI response
            conversation.push({
                role: "model",
                parts: [{ text: reply }]
            });


        } catch (error) {

            // Remove typing indicator
            typing.remove();

            console.error("Gemini API Error:", error);

            // Remove failed user message from history
            conversation.pop();

            addMessage(
                "Sorry! " + error.message,
                "bot"
            );

        } finally {

            isLoading = false;

            sendBtn.disabled = false;
            newChat.disabled = false;

            userInput.focus();

        }

    }


    /* ==========================================
       12. SEND BUTTON
    ========================================== */

    sendBtn.addEventListener("click", function (event) {

        event.preventDefault();

        sendMessage();

    });


    /* ==========================================
       13. ENTER KEY TO SEND
    ========================================== */

    userInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            sendMessage();

        }

    });


    /* ==========================================
       14. AUTO RESIZE INPUT
    ========================================== */

    userInput.addEventListener("input", function () {

        userInput.style.height = "auto";

        userInput.style.height =
            Math.min(userInput.scrollHeight, 100) + "px";

    });


    /* ==========================================
       15. SUGGESTED QUESTIONS
    ========================================== */

    function attachSuggestionEvents() {

        document.querySelectorAll(".suggestion").forEach(function (button) {

            button.addEventListener("click", function () {

                const question =
                    button.dataset.question || button.textContent.trim();

                sendMessage(question);

            });

        });

    }

    attachSuggestionEvents();


    /* ==========================================
       16. NEW CHAT
    ========================================== */

    newChat.addEventListener("click", function () {

        if (isLoading) {
            return;
        }

        // Clear conversation history
        conversation = [];

        // Clear messages
        messages.innerHTML = "";

        // Restore welcome message
        if (welcome) {
            welcome.style.display = "block";

            // Restore welcome if it was originally inside messages
            messages.appendChild(welcome);
        }

        // Reset input
        userInput.value = "";
        userInput.style.height = "auto";

        scrollToBottom();

    });


    /* ==========================================
       17. INITIALIZATION
    ========================================== */

    console.log("------------------------------------");
    console.log("RKM'S HOME AI CHATBOT");
    console.log("Gemini Model:", MODEL);
    console.log("Chatbot initialized successfully");
    console.log("------------------------------------");

});
