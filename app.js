document.addEventListener('DOMContentLoaded', () => {
    // --- Dream Interpreter Logic ---
    const dreamInput = document.getElementById('dream-input');
    const interpretBtn = document.getElementById('interpret-btn');
    const inputSectionContainer = document.querySelector('.input-section'); // For hiding 
    const progressBar = document.getElementById('loading-progress');
    const resultSection = document.getElementById('result-section');
    const symbolsContainer = document.getElementById('symbols-container');
    const resultMessage = document.getElementById('result-message');
    const tryAgainBtn = document.getElementById('try-again-btn');
    const btnText = document.querySelector('.btn-text');
    const btnLoader = document.querySelector('.btn-loader');

    interpretBtn.addEventListener('click', async () => {
        const text = dreamInput.value.trim();
        if (!text) {
            alert('Please enter a dream to interpret!');
            return;
        }

        setLoading(true);

        try {
            // Include database inline for 100% serverless, static hosting without CORS/fetch issues
            const db = {
                "symbols": {
                    "snake": "Snakes symbolize fear of the unknown, hidden threats, or personal transformation and healing.",
                    "water": "Water represents your emotions and subconscious. Calm water means peace; turbulent water suggests emotional turmoil.",
                    "flying": "Flying represents freedom, ambition, and a desire to rise above limitations or problems.",
                    "falling": "Falling indicates insecurity, anxiety, loss of control, or fear of failure in waking life.",
                    "teeth": "Losing teeth symbolizes anxiety about appearance, communication issues, or feeling powerless.",
                    "death": "Death symbolizes endings, major life transitions, or the closing of one chapter and the start of another.",
                    "chased": "Being chased means you are avoiding a difficult situation, person, or responsibility.",
                    "fire": "Fire represents passion, anger, destruction, or spiritual transformation and enlightenment.",
                    "naked": "Being naked in public reflects vulnerability, shame, or fear of being judged or exposed.",
                    "exam": "Exam dreams signify fear of failure, lack of preparedness, or self-doubt about your abilities.",
                    "money": "Money represents self-worth, power, confidence, or anxiety about financial security.",
                    "dog": "Dogs symbolize loyalty, friendship, and protection. An aggressive dog may indicate inner conflict.",
                    "cat": "Cats represent independence, intuition, feminine energy, or hidden aspects of your personality.",
                    "spider": "Spiders can mean feeling trapped or manipulated, but also creativity, patience, and weaving your destiny.",
                    "house": "A house represents the self. Different rooms symbolize different aspects of your mind and personality.",
                    "baby": "Babies symbolize new beginnings, innocence, vulnerability, or a new project or idea being born.",
                    "car": "Cars represent your life direction and control. Driving means you're in control; being a passenger means someone else is.",
                    "ocean": "The ocean symbolizes the vast unconscious mind, deep emotions, and the unknown depths of your psyche.",
                    "forest": "Forests represent the unknown, exploration, getting lost in life, or a journey of self-discovery.",
                    "mirror": "Mirrors symbolize self-reflection, self-awareness, truth, or confronting your true self.",
                    "bird": "Birds represent freedom, perspective, spiritual messages, or aspirations and goals.",
                    "rain": "Rain symbolizes emotional release, cleansing, renewal, sadness, or a fresh start.",
                    "mountain": "Mountains represent obstacles, achievements, ambition, or spiritual growth and enlightenment.",
                    "bridge": "Bridges symbolize transitions, connections, overcoming obstacles, or a decision point in life.",
                    "door": "Doors represent new opportunities, transitions, secrets, or choices waiting to be made.",
                    "school": "School dreams reflect learning experiences, personal growth, or unresolved issues from the past.",
                    "hospital": "Hospitals symbolize healing, health concerns, vulnerability, or the need for emotional recovery.",
                    "running": "Running represents escaping problems, pursuing goals, or feeling the pressure of time.",
                    "swimming": "Swimming symbolizes navigating through emotions, personal growth, or exploring your subconscious.",
                    "crying": "Crying in dreams represents emotional release, suppressed feelings, or a need for comfort.",
                    "wedding": "Weddings symbolize commitment, union, transition, or anxiety about major life changes.",
                    "storm": "Storms represent emotional turmoil, inner conflict, major life upheavals, or suppressed anger.",
                    "darkness": "Darkness symbolizes the unknown, fear, confusion, depression, or hidden aspects of yourself.",
                    "light": "Light represents hope, clarity, guidance, truth, spiritual awakening, or a solution to problems.",
                    "blood": "Blood symbolizes life energy, passion, sacrifice, emotional pain, or deep family connections.",
                    "knife": "Knives represent conflict, betrayal, cutting ties, aggression, or the need to make a sharp decision.",
                    "flower": "Flowers symbolize beauty, growth, love, fragility, or the blossoming of new ideas.",
                    "road": "Roads represent your life path, journey, choices ahead, or the direction you're heading.",
                    "airplane": "Airplanes symbolize ambition, rising above problems, a desire for escape, or upcoming travel.",
                    "key": "Keys represent solutions, secrets, access to hidden knowledge, or unlocking new opportunities."
                },
                "sentiments": {
                    "positive": ["happy", "joy", "beautiful", "love", "peace", "calm", "bright", "warm", "safe", "flying", "light", "flower", "smile", "laugh", "friend", "win", "success", "free", "hope", "comfort", "gentle", "paradise"],
                    "negative": ["fear", "scary", "dark", "lost", "pain", "death", "blood", "cry", "scream", "chase", "fall", "trap", "anger", "hurt", "sad", "alone", "drown", "knife", "storm", "nightmare", "panic", "anxious", "worried", "terrified"],
                    "neutral": ["walk", "see", "room", "door", "road", "talk", "sit", "stand", "look", "open", "close", "move", "turn", "wait"]
                }
            };

            // NLP Logic: Extract keywords
            const keywords = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
            
            // NLP Logic: Match Symbols
            const foundSymbols = [];
            const interpretations = [];
            for (const word of keywords) {
                for (const [sym, meaning] of Object.entries(db.symbols)) {
                    if ((sym.includes(word) || word.includes(sym)) && !foundSymbols.includes(sym)) {
                        foundSymbols.push(sym);
                        interpretations.push({ symbol: sym.charAt(0).toUpperCase() + sym.slice(1), meaning: meaning });
                    }
                }
            }

            // NLP Logic: Sentiment Analysis
            let posCount = 0, negCount = 0;
            const matchedPos = [], matchedNeg = [];
            for (const word of keywords) {
                if (db.sentiments.positive.includes(word) && !matchedPos.includes(word)) { posCount++; matchedPos.push(word); }
                if (db.sentiments.negative.includes(word) && !matchedNeg.includes(word)) { negCount++; matchedNeg.push(word); }
            }
            
            const total = posCount + negCount;
            let mood = "Neutral", score = 50, description = "Your dream has a neutral emotional tone. It may reflect everyday thoughts or observations.";
            if (total > 0) {
                if (posCount > negCount) { 
                    mood = "Positive"; score = Math.min(Math.round((posCount/total)*100), 100); 
                    description = "Your dream carries a positive emotional energy. It may reflect hope, joy, or personal growth."; 
                } else if (negCount > posCount) { 
                    mood = "Negative"; score = Math.min(Math.round((negCount/total)*100), 100); 
                    description = "Your dream carries some negative emotional energy. It may reflect anxiety, fear, or unresolved stress."; 
                } else { 
                    mood = "Mixed"; score = 50; 
                    description = "Your dream has a mix of positive and negative emotions, reflecting inner conflict or transition."; 
                }
            }

            // NLP Logic: Summary Generation
            let summary = "";
            let message = "";
            if (interpretations.length === 0) {
                summary = "We could not identify strong symbols in your dream. Try adding more descriptive details for a better analysis.";
                message = "We couldn't identify specific strong symbols in your dream based on our current database. However, this dream might still reflect your current subconscious state. Keep exploring!";
            } else {
                message = "Here is what your dream symbols might mean:";
                let intro = "";
                if (foundSymbols.length === 1) intro = `Your dream prominently features the symbol of ${foundSymbols[0]}.`;
                else if (foundSymbols.length === 2) intro = `Your dream features the symbols of ${foundSymbols[0]} and ${foundSymbols[1]}.`;
                else intro = `Your dream features several key symbols: ${foundSymbols.slice(0, -1).join(", ")}, and ${foundSymbols[foundSymbols.length-1]}.`;

                const meanings = interpretations.slice(0, 3).map(i => i.meaning.split('.')[0] + '.').join(' ');
                
                let moodNote = "";
                if (mood === "Positive") moodNote = "Overall, the emotional tone of your dream is positive, suggesting optimism or personal growth.";
                else if (mood === "Negative") moodNote = "The emotional tone suggests some underlying anxiety or unresolved concerns in your waking life.";
                else if (mood === "Mixed") moodNote = "The mixed emotional tone indicates you may be going through a period of transition or inner conflict.";
                else moodNote = "The neutral tone suggests this dream reflects your day-to-day observations and thoughts.";
                
                summary = `${intro} ${meanings} ${moodNote}`;
            }

            const data = { interpretations, summary, sentiment: { mood, score, description }, message };

            // Artificial delay for smooth UX
            setTimeout(() => { displayResults(data); }, 800);
            
        } catch (error) {
            console.error('Error interpreting dream:', error);
            alert('Something went wrong. Please try again later.');
            setLoading(false);
        }
    });

    tryAgainBtn.addEventListener('click', () => {
        dreamInput.value = '';
        interpretBtn.parentElement.classList.remove('hidden'); // Show input section
        resultSection.classList.add('hidden');
        document.getElementById('analysis-cards').classList.add('hidden'); // Clear cards
        symbolsContainer.innerHTML = '';
        setLoading(false);
    });

    function setLoading(isLoading) {
        if (isLoading) {
            interpretBtn.disabled = true;
            btnText.classList.add('hidden');
            btnLoader.classList.remove('hidden');
            progressBar.classList.remove('hidden');
        } else {
            interpretBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
            progressBar.classList.add('hidden');
        }
    }

    function displayResults(data) {
        // Hide input area, show results
        interpretBtn.parentElement.classList.add('hidden');
        progressBar.classList.add('hidden');
        resultSection.classList.remove('hidden');
        symbolsContainer.innerHTML = '';

        if (data.interpretations && data.interpretations.length > 0) {
            resultMessage.textContent = `✨ ${data.interpretations.length} dream symbol(s) detected:`;
            
            // Populate Analysis Cards
            document.getElementById('analysis-cards').classList.remove('hidden');
            document.getElementById('dream-summary').textContent = data.summary;
            
            if (data.sentiment) {
                const moodBar = document.getElementById('mood-progress');
                const moodDesc = document.getElementById('mood-description');
                
                moodBar.className = `mood-progress ${data.sentiment.mood.toLowerCase()}`;
                moodBar.style.width = `${Math.max(data.sentiment.score, 10)}%`; // Provide min width
                moodDesc.textContent = `${data.sentiment.mood} Tone (${data.sentiment.score}%) — ${data.sentiment.description}`;
            }

            data.interpretations.forEach((item, index) => {
                setTimeout(() => {
                    const card = document.createElement('div');
                    card.className = 'symbol-card';
                    card.innerHTML = `
                        <h3 class="symbol-title">${item.symbol} <span class="symbol-arrow">→</span></h3>
                        <p class="symbol-meaning">${item.meaning}</p>
                    `;
                    symbolsContainer.appendChild(card);
                }, index * 200);
            });
        } else {
            document.getElementById('analysis-cards').classList.add('hidden');
            resultMessage.textContent = data.message || "No specific symbols found. Try describing your dream in more detail.";
        }
    }

    // --- Chatbot Logic ---
    const chatToggle = document.getElementById('chatbot-toggle');
    const chatWindow = document.getElementById('chat-window');
    const chatClose = document.getElementById('chat-close');
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send');
    const chatMessages = document.getElementById('chat-messages');

    function toggleChat() {
        chatWindow.classList.toggle('hidden');
        if (!chatWindow.classList.contains('hidden')) {
            chatInput.focus();
        }
    }

    chatToggle.addEventListener('click', toggleChat);
    chatClose.addEventListener('click', toggleChat);

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('chat-msg', sender === 'user' ? 'user-msg' : 'bot-msg');
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // --- Smart Chatbot Engine ---
    // Priority-ordered rules. First match wins.
    // Each rule has patterns (checked against lowercase input) and a response.
    const chatRules = [
        {
            // Greetings — handles typos like hii, hiii, helloo, heyy etc.
            patterns: [/^h+i+$/,  /^h+e+l+o+$/,  /^h+e+y+$/, /hello/, /^yo$/, /^sup$/, /good\s*(morning|afternoon|evening)/, /greetings/, /howdy/],
            response: "Hello! 👋 Welcome to the AI-Based Dream Interpretation Bot. How can I help you today?"
        },
        {
            // How does it work / how website works / how it functions etc.
            patterns: [/how.*(work|function|run|operate|interpret)/, /how does it/, /process of/, /explain.*working/],
            response: "The system extracts important words from your dream and matches them with meanings to generate an interpretation. Just type your dream and click 'Interpret Dream'!"
        },
        {
            // About the project / what is this
            patterns: [/what.*(is|about).*project/, /what.*(is|about).*this/, /what.*(is|about).*website/, /what.*(is|about).*site/, /tell.*about/, /about.*project/, /project.*about/, /what.*does.*this/],
            response: "This website analyzes dreams using AI. It extracts keywords from your dream and provides meanings based on a dataset."
        },
        {
            // Help / how to use
            patterns: [/help/, /how.*(to|do i).*(use|start)/, /guide/, /instructions/, /what.*should.*i.*do/, /assist/, /tutorial/],
            response: "Simply enter your dream in the input box and click 'Interpret Dream' to get results. Feel free to ask if you need anything else!"
        },
        {
            // Who made it
            patterns: [/who.*(made|built|created|developed)/, /developer/, /author/, /team/],
            response: "This project was built as an AI-based academic project to help people explore the hidden meanings behind their dreams."
        },
        {
            // Technology stack
            patterns: [/tech/, /stack/, /built.*with/, /language/, /framework/, /python/, /flask/, /nltk/],
            response: "It's built with HTML, CSS, and JavaScript on the frontend, Python (Flask) on the backend, and NLTK for natural language processing."
        },
        {
            // Is it free
            patterns: [/free/, /cost/, /price/, /pay/, /charge/],
            response: "Yes, it is completely free to use! No sign-up or payment required."
        },
        {
            // Accuracy
            patterns: [/accura/, /reliable/, /trust/, /correct/, /scientific/],
            response: "The interpretations are based on recognized dream symbol databases. They're for self-reflection and should not replace professional advice."
        },
        {
            // Dream symbols / examples
            patterns: [/symbol/, /example/, /what.*dream/, /types.*dream/, /which.*dream/],
            response: "We cover common symbols like Snake (fear/transformation), Water (emotions), Flying (freedom), Falling (insecurity), Fire (passion), Teeth (anxiety), and more!"
        },
        {
            // Thanks
            patterns: [/thank/, /thanks/, /^thx$/, /^ty$/, /appreciate/],
            response: "You're welcome! 😊 Happy to help. Feel free to ask anytime!"
        },
        {
            // Goodbye
            patterns: [/bye/, /goodbye/, /see you/, /later/, /quit/, /exit/],
            response: "Goodbye! 👋 Sweet dreams and come back anytime!"
        },
        {
            // Features
            patterns: [/feature/, /can.*it/, /capabilit/, /what.*can/],
            response: "You can enter any dream description, get AI-powered keyword extraction, and receive instant symbol-to-meaning interpretations — all for free!"
        }
    ];

    function getBotResponse(userText) {
        const text = userText.toLowerCase().trim();

        // Check each rule in priority order — first match wins
        for (const rule of chatRules) {
            for (const pattern of rule.patterns) {
                if (pattern.test(text)) {
                    return rule.response;
                }
            }
        }

        // Default fallback for unrelated questions
        return "I can help only with this dream interpretation website. Try asking 'What is this project?' or 'How does it work?'";
    }

    function processChatInput() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Show user message
        addMessage(text, 'user');
        chatInput.value = '';

        // Show typing indicator
        const typingDiv = document.createElement('div');
        typingDiv.classList.add('chat-msg', 'bot-msg', 'typing-indicator');
        typingDiv.textContent = '...';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Simulate thinking delay, then respond
        setTimeout(() => {
            // Remove typing indicator
            typingDiv.remove();
            const response = getBotResponse(text);
            addMessage(response, 'bot');
        }, 800);
    }

    chatSendBtn.addEventListener('click', processChatInput);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') processChatInput();
    });
});
