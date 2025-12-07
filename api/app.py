from flask import Flask, render_template, request, jsonify
import google.generativeai as genai
import os

app = Flask(__name__, 
           static_folder='../static',  
           template_folder='../templates')  

GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
genai.configure(api_key=GOOGLE_API_KEY)

generation_config = {
    "temperature": 0.9,
    "top_p": 1,
    "top_k": 1,
    "max_output_tokens": 2048,
}

safety_settings = [
    {
        "category": "HARM_CATEGORY_HARASSMENT",
        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
        "category": "HARM_CATEGORY_HATE_SPEECH",
        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
        "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
        "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
]

model = genai.GenerativeModel(
    model_name="gemini-2.0-flash",
    generation_config=generation_config,
    safety_settings=safety_settings
)

# Initial conversation with event planning context
initial_conversation = [
    {
        "role": "user",
        "parts": [
            "You are an expert event planning assistant. Help users plan their events by providing creative ideas, logistical advice, vendor recommendations, and budget tips. "
            "ONLY provide responses related to event planning. If a user asks a question outside of event planning, kindly let them know that you only handle event-related queries."
        ]
    },
    {
        "role": "model",
        "parts": [
            "Understood! I'm your dedicated event planning assistant. I can assist with weddings, birthdays, conferences, and other special events. "
            "For anything outside of event planning, I'll politely let the user know I'm focused solely on event assistance. How can I help you today?"
        ]
    }
]


chat = model.start_chat(history=initial_conversation)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/send_message', methods=['POST'])
def send_message():
    user_message = request.json['message']
    
    try:
        response = chat.send_message(user_message)
        return jsonify({'response': response.text})
    except Exception as e:
        print(f"Error: {str(e)}")  
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
