// Use different backend URLs for development and production
const backendUrl = window.location.hostname === 'localhost' 
    ? 'http://localhost:8001'
    : 'https://your-render-app-name.onrender.com';  // You'll replace this with your actual Render URL

// Add loading state management
let isLoading = false;

function setLoading(loading) {
    isLoading = loading;
    const generateBtn = document.getElementById('generate');
    const sendEmailBtn = document.getElementById('sendEmail');
    
    if (generateBtn) {
        generateBtn.disabled = loading;
        generateBtn.textContent = loading ? 'Generating...' : 'Generate Summary';
    }
    if (sendEmailBtn) {
        sendEmailBtn.disabled = loading;
    }
}

document.getElementById('generate').onclick = async () => {
    try {
        setLoading(true);
        const transcript = document.getElementById('transcript').value;
        if (!transcript.trim()) {
            throw new Error('Please enter a transcript');
        }
        
        const prompt = document.getElementById('prompt').value;
        
        console.log('Sending request to:', `${backendUrl}/api/generate`);
        const resp = await fetch(`${backendUrl}/api/generate`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ transcript, prompt })
        });
        
        if (!resp.ok) {
            const errorData = await resp.json();
            throw new Error(errorData.detail || 'Failed to generate summary');
        }
        
        const data = await resp.json();
        if (data.error) {
            throw new Error(data.error);
        }
        document.getElementById('summary').value = data.summary;
    } catch (error) {
        console.error('Error:', error);
        alert(`Error: ${error.message}`);
        document.getElementById('summary').value = '';
    } finally {
        setLoading(false);
    }
};

document.getElementById('send').onclick = () => {
    document.getElementById('sendForm').style.display = 'block';
};

document.getElementById('sendEmail').onclick = async () => {
    try {
        setLoading(true);
        const recipients = document.getElementById('recipients').value
            .split(',')
            .map(s => s.trim())
            .filter(s => s);
            
        if (recipients.length === 0) {
            throw new Error('Please enter at least one recipient email');
        }

        const subject = "Meeting Summary";
        const body = document.getElementById('summary').value;
        
        if (!body.trim()) {
            throw new Error('Summary is empty');
        }

        const resp = await fetch(`${backendUrl}/api/send`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ subject, body, recipients })
        });

        if (!resp.ok) {
            const errorData = await resp.json();
            throw new Error(errorData.detail || 'Failed to send email');
        }
        
        alert("Summary sent successfully!");
        document.getElementById('sendForm').style.display = 'none';
        document.getElementById('recipients').value = '';
    } catch (error) {
        console.error('Error:', error);
        alert(`Error: ${error.message}`);
    } finally {
        setLoading(false);
    }
};