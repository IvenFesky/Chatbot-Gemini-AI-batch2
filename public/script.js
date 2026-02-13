const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const themeToggle = document.getElementById("theme-toggle");

let conversationHistory = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  conversationHistory.push({ role: "user", text: userMessage });
  input.value = "";

  const botMessageDiv = appendMessage("bot", "Thinking...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    const data = await response.json();

    if (response.ok && data.result) {
      botMessageDiv.innerHTML = parseMarkdown(data.result);
      conversationHistory.push({ role: "model", text: data.result });
    } else {
      botMessageDiv.textContent = "Sorry, no response received.";
    }
  } catch (error) {
    botMessageDiv.textContent = "Failed to get response from server.";
  }

  chatBox.scrollTop = chatBox.scrollHeight;
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);

  // Gunakan innerHTML untuk bot agar formatting (bold/br) terlihat, textContent untuk user agar aman
  if (sender === "bot") {
    msg.innerHTML = parseMarkdown(text);
  } else {
    msg.textContent = text;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function parseMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") // Bold
    .replace(/\*(.*?)\*/g, "<em>$1</em>") // Italic
    .replace(/\n/g, "<br>"); // Newline
}
