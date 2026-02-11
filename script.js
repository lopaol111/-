// تخزين تاريخ المحادثة
let conversationHistory = [];

const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// دالة إضافة رسالة للشاشة
function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message');
    msgDiv.classList.add(role === 'user' ? 'user-message' : 'bot-message');
    
    // إذا كان الرد من البوت، نستخدم marked لتحويل الكود والمارك داون
    if (role === 'assistant') {
        msgDiv.innerHTML = marked.parse(text);
    } else {
        msgDiv.innerText = text;
    }

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. عرض رسالة المستخدم
    appendMessage('user', text);
    userInput.value = '';
    
    // إضافة الرسالة للهستوري
    conversationHistory.push({"role": "user", "content": text});

    // عرض مؤشر التحميل
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'bot-message');
    loadingDiv.innerText = 'جاري الكتابة...';
    chatBox.appendChild(loadingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    // إعداد البيانات للإرسال
    const payload = {
        question: text,
        tone: "friendly",
        format: "paragraph",
        file: null,
        conversationHistory: conversationHistory
    };

    try {
        // ملاحظة: المتصفحات قد تمنع بعض الهيدرز مثل Cookie و User-Agent
        // إذا توقف الموقع، ستحتاج لاستخدام "Proxy" أو تشغيل هذا الكود في Node.js
        const response = await fetch('https://aifreeforever.com/api/generate-ai-answer', {
            method: 'POST',
            headers: {
                'authority': 'aifreeforever.com',
                'accept': '*/*',
                'accept-language': 'ar-EG,ar;q=0.9,en-US;q=0.8,en;q=0.7',
                'content-type': 'application/json',
                // الـ Cookies قد لا تعمل بسبب سياسات المتصفح الأمنية
                // لكن وضعتها لك كما طلبت
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        
        // إزالة مؤشر التحميل
        chatBox.removeChild(loadingDiv);

        // التعامل مع الرد (حسب شكل الرد المتوقع من الـ API)
        // يفترض أن الرد يأتي في data.answer أو data.content
        // سأضع كود عام لالتقاط النص
        let botReply = data.answer || data.content || data.message || JSON.stringify(data);

        // إضافة الرد للهستوري والشاشة
        conversationHistory.push({"role": "assistant", "content": botReply});
        appendMessage('assistant', botReply);

    } catch (error) {
        chatBox.removeChild(loadingDiv);
        console.error(error);
        appendMessage('assistant', 'عذراً، حدث خطأ في الاتصال بالسيرفر. تأكد من صلاحية الكوكيز أو قيود المتصفح.');
    }
}

// إرسال عند الضغط على Enter
userInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});
