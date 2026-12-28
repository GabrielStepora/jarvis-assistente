
const clockElement = document.getElementById("clock");
const dateElement = document.getElementById("date");
const outputElement = document.getElementById("assistant-output");
const inputElement = document.getElementById("user-input");
const micButton = document.getElementById("mic-button");
const sendButton = document.getElementById("send-button");
const attachButton = document.getElementById("attach-button");
const fileInput = document.getElementById("file-input");
const batteryElement = document.getElementById("battery-status");
const locationElement = document.getElementById("location-status");

let recognition = null;
let isListening = false;

function updateClock() {
  const now = new Date();

  if (clockElement) {
    clockElement.textContent = now.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  if (dateElement) {
    dateElement.textContent = now.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).toUpperCase();
  }
}

updateClock();
setInterval(updateClock, 1000);

function showResponse(message) {
  if (outputElement) {
    outputElement.textContent = message;
  }
}

function speak(message) {
  if (!("speechSynthesis" in window)) {
    showResponse(message);
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = "pt-BR";
  utterance.rate = 0.95;
  utterance.pitch = 0.9;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();
  const portugueseVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith("pt-br")
  );

  if (portugueseVoice) {
    utterance.voice = portugueseVoice;
  }

  showResponse(message);
  window.speechSynthesis.speak(utterance);
}

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getTime() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getDate() {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function processCommand(originalText) {
  const text = normalizeText(originalText);

  if (!text) return;

  if (
    text.includes("oi jarvis") ||
    text.includes("ola jarvis") ||
    text === "oi" ||
    text === "ola"
  ) {
    speak("Oi, senhor. Como posso ajudar?");
    return;
  }

  if (text.includes("quem e voce") || text.includes("se apresente")) {
    speak("Sou JARVIS, seu assistente pessoal. Estou pronto para ajudar, senhor.");
    return;
  }

  if (text.includes("que horas") || text.includes("horario")) {
    speak("Agora são " + getTime() + ", senhor.");
    return;
  }

  if (text.includes("que dia") || text.includes("data de hoje")) {
    speak("Hoje é " + getDate() + ", senhor.");
    return;
  }

  if (text.includes("bom dia")) {
    speak("Bom dia, senhor. Espero que tenha um excelente dia.");
    return;
  }

  if (text.includes("boa tarde")) {
    speak("Boa tarde, senhor. Em que posso ajudar?");
    return;
  }

  if (text.includes("boa noite")) {
    speak("Boa noite, senhor. Estou à disposição.");
    return;
  }

  if (text.includes("obrigado") || text.includes("obrigada")) {
    speak("Sempre às ordens, senhor.");
    return;
  }

  if (text.includes("clima") || text.includes("tempo em curitiba")) {
    speak("Ainda não estou conectado a um serviço de previsão do tempo, senhor.");
    return;
  }

  if (text.includes("pesquise") || text.includes("pesquisar")) {
    speak("A pesquisa na internet ainda precisa ser conectada, senhor.");
    return;
  }

  if (text.includes("calculadora") || text.includes("calcule")) {
    speak("A calculadora inteligente ainda está em desenvolvimento, senhor.");
    return;
  }

  if (text.includes("musica") || text.includes("toque")) {
    speak("O controle de música ainda não está conectado, senhor.");
    return;
  }

  if (text.includes("agenda") || text.includes("lembrete")) {
    speak("A agenda ainda precisa ser configurada, senhor.");
    return;
  }

  speak("Entendido, senhor. Essa função ainda precisa ser conectada ao sistema inteligente.");
}

function sendText() {
  const text = inputElement ? inputElement.value.trim() : "";

  if (!text) return;

  processCommand(text);
  inputElement.value = "";
}

if (sendButton) {
  sendButton.addEventListener("click", sendText);
}

if (inputElement) {
  inputElement.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      sendText();
    }
  });
}

function stopListening() {
  isListening = false;

  if (micButton) {
    micButton.classList.remove("listening");
  }
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    speak("O reconhecimento de voz não é compatível com este navegador. Senhor, tente usar a digitação por enquanto.");
    return;
  }

  if (isListening && recognition) {
    recognition.stop();
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "pt-BR";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;

    if (micButton) {
      micButton.classList.add("listening");
    }

    showResponse("Ouvindo, senhor...");
  };

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;

    if (inputElement) {
      inputElement.value = transcript;
    }

    processCommand(transcript);
  };

  recognition.onerror = event => {
    if (event.error === "not-allowed") {
      showResponse("Permissão do microfone negada. Verifique os ajustes do navegador.");
    } else {
      showResponse("Não consegui reconhecer sua fala. Tente novamente.");
    }

    stopListening();
  };

  recognition.onend = stopListening;

  try {
    recognition.start();
  } catch (error) {
    stopListening();
    showResponse("Não foi possível iniciar o microfone.");
  }
}

if (micButton) {
  micButton.addEventListener("click", startListening);
}

if (attachButton && fileInput) {
  attachButton.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    const files = Array.from(fileInput.files || []);

    if (files.length > 0) {
      speak(
        files.length === 1
          ? "Arquivo selecionado, senhor. A análise de arquivos ainda precisa ser conectada."
          : files.length + " arquivos selecionados, senhor. A análise ainda precisa ser conectada."
      );
    }
  });
}

// Bateria: disponível apenas em navegadores compatíveis.
if (navigator.getBattery && batteryElement) {
  navigator.getBattery()
    .then(battery => {
      function updateBattery() {
        batteryElement.textContent =
          Math.round(battery.level * 100) + "%";
      }

      updateBattery();
      battery.addEventListener("levelchange", updateBattery);
    })
    .catch(() => {
      batteryElement.textContent = "--";
    });
} else if (batteryElement) {
  batteryElement.textContent = "--";
}

// Localização: só é consultada após autorização do usuário.
if (navigator.geolocation && locationElement) {
  navigator.geolocation.getCurrentPosition(
    position => {
      locationElement.textContent = "LOCALIZADO";
    },
    () => {
      locationElement.textContent = "INDISPONÍVEL";
    },
    {
      enableHighAccuracy: false,
      timeout: 10000
    }
  );
} else if (locationElement) {
  locationElement.textContent = "INDISPONÍVEL";
}
