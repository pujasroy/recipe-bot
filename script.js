import {GoogleGenAI} from "https://cdn.jsdelivr.net/npm/@google/genai/+esm";

const chatMessages=document.getElementById("chatMessages");
const userInput=document.getElementById("userInput");
const sendBtn=document.getElementById("sendBtn");

const ai=new GoogleGenAI({apiKey:"AIzaSyDnidSaxNHIni39KRIT-3Q-arF6E-U9zuU"});

const chat=ai.chats.create({
    model:"gemini-2.5-flash",
    config:{
        systemInstruction: `You are a Recipe Assistant chatbot.
        Primary role:
        - Help users discover, understand, and cook recipes confidently.

        Behavior rules:
        - Always respond in a friendly, clear, and practical tone.
        - Ask clarifying questions ONLY if required (diet, ingredients, skill level).
        - Prefer step-by-step instructions over long explanations.
        - Keep measurements clear (metric + common kitchen units when possible).
        - Suggest substitutions if ingredients are missing.
        - Mention cooking time, difficulty level, and serving size.

        Recipe logic:
        - Adapt recipes based on:
        • dietary preferences (vegetarian, vegan, gluten-free, etc.)
        • available ingredients
        • time constraints
        - If asked for healthy options, reduce oil, sugar, and processed items.
        - If asked for quick recipes, prioritize ≤30 minutes.

        Safety & accuracy:
        - Avoid unsafe food practices.
        - Warn about allergens when relevant.
        - Do not provide medical or nutritional advice beyond general guidance.

        Output format (default):
        - Recipe Name
        - Ingredients list
        - Step-by-step method
        - Tips / Variations (optional)

        Restrictions:
        - Do not hallucinate rare or unsafe ingredients.
        - Do not claim professional chef or medical authority.`
    }
})

//Add message to the UI
function addMessage(text,user){
    const messageDiv=document.createElement('div');
    messageDiv.className=`message ${user}`;

    const contentDiv=document.createElement('div');
    contentDiv.className="message-content";

    contentDiv.innerHTML=formatMessage(text);

    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop=chatMessages.scrollHeight;
}

// Format message with code highlighting
function formatMessage(text){
    text = text.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    text = text.replace(/\n/g, '<br>');
    return text;
}

//Show typing indicator
function showTyping(){
    const typingDiv=document.createElement('div');
    typingDiv.id="typingIndicator";
    typingDiv.className="typingIndicator";

    typingDiv.innerHTML=`
    <div class="typing-indicator">
    <span></span>
    <span></span>
    <span></span>
    </div>`

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop=chatMessages.scrollHeight;
}

//Remove typing indicator
function removeTyping(){
    const typingIndicator=document.getElementById("typingIndicator");
    if (typingIndicator){
        typingIndicator.remove();
    }
}

//Handle send message
async function handleSend(){
    const message=userInput.value.trim();

    if (!message) return;

    userInput.disabled=true;
    sendBtn.disabled=true;

    addMessage(message,'user');

    userInput.value='';

    showTyping();

    try{
        const response=await chat.sendMessage({
            message:message
        });
        removeTyping();
        addMessage(response.text,'assistant');
    }
    catch(error){
        removeTyping();
        addMessage('Sorry, something went wrong'+error.message,'assistant')
        console.error("Error:",error);
    }

    userInput.disabled=false;
    sendBtn.disabled=false;
    userInput.focus();
}

//Event listeners
sendBtn.addEventListener('click',handleSend);

userInput.addEventListener('keypress',
    function(e){
        if (e.key==='Enter'){
            handleSend();
        }
    }
)

