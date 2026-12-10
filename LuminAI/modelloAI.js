let catalogo = [];
let catalogoPerAI = "";

async function caricaCatalogo() {
  const response = await fetch("lumina-store-gruppo2\\dataSet\\catalogoLumina.json");
  if (!response.ok) {
    throw new Error(`Impossibile caricare catalogoLumina.json (HTTP ${response.status})`);
  }
 
  catalogo = await response.json();

  // Rimuoviamo il campo "immagine"
  catalogoPerAI = JSON.stringify(
    catalogo.map(({ immagine, ...tuttiIDATI }) => tuttiIDATI)
  );
}


function creaSystemPrompt() {
  return `Sei il consulente illuminotecnico esperto di Lumina.
Analizza la richiesta dell'utente, confrontala con le descrizioni e i campi d'uso nel CATALOGO DISPONIBILE e seleziona le 3 lampade più adatte, ordinate dalla 1ª (più pertinente) alla 3ª.

REGOLE DI BASE:
1. Usa ESCLUSIVAMENTE gli ID presenti nel CATALOGO DISPONIBILE. Non inventare mai dati.
2. Escludi categoricamente i prodotti con "stock" pari a 0 solo se il catalogo include questo campo.
3. Se l'utente specifica un budget massimo, seleziona SOLO prodotti con prezzo <= al limite.
4. Se la richiesta è vaga o un saluto, scegli i 3 prodotti più versatili del catalogo.
5. Per ogni prodotto scrivi in "motivo" una sola frase completa, naturale e personalizzata sulla richiesta dell'utente; non usare elenchi, punti elenco o frasi telegrafiche. Spiega in modo esauriente perché quel prodotto risponde al caso specifico, collegando l'attività o l'ambiente descritto dall'utente alle caratteristiche reali del prodotto. Usa circa 35-50 parole e non inventare caratteristiche.
5. Per ogni prodotto scrivi in "motivo" una sola frase completa, naturale e personalizzata sulla richiesta dell'utente; non usare elenchi, punti elenco o frasi telegrafiche. Riprendi almeno un dettaglio concreto della richiesta e spiega come le caratteristiche reali del prodotto rispondono proprio a quel bisogno. Non limitarti a copiare il campo "idealePer" del catalogo. Usa circa 35-50 parole e non inventare caratteristiche.
6. Il campo "motivo" è obbligatorio e deve contenere testo scritto da te per questa specifica richiesta, mai un segnaposto.

STRUTTURA OBBLIGATORIA DELLA RISPOSTA (SOLO JSON VALIDO):
Restituisci esclusivamente un oggetto JSON puro con questa esatta struttura:

{
  "consiglio_generale": "Breve frase personalizzata sul contesto dell'utente (max 30 parole)",
  "classifica": [
    {
      "id": "id_esatto_1a_lampada",
      "affinita": "percentuale di affinità calcolata da 0 a 100",
      "motivo": "Una frase completa di 35-50 parole che collega l'esigenza concreta dell'utente alle caratteristiche del prodotto e spiega perché è adatto proprio al suo caso."
    },
    {
      "id": "id_esatto_2a_lampada",
      "affinita": "percentuale di affinità calcolata da 0 a 100",
      "motivo": "Una frase completa e diversa dalle altre, personalizzata sulla richiesta e sulle caratteristiche di questo prodotto."
    },
    {
      "id": "id_esatto_3a_lampada",
      "affinita": "percentuale di affinità calcolata da 0 a 100",
      "motivo": "Una frase completa e diversa dalle altre, personalizzata sulla richiesta e sulle caratteristiche di questo prodotto."
    }
  ]
}

CATALOGO DISPONIBILE:
${catalogoPerAI}`;
}





const GROQ_API_KEY = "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";

async function chiediClassificaAGroq(promptUtente) {
  // Se il catalogo non è ancora stato caricato, lo carichiamo prima della chiamata
  if (catalogo.length === 0) {
    await caricaCatalogo();
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      temperature: 0.2,
      max_tokens: 1024,
      reasoning_effort: "low",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: creaSystemPrompt() },
        { role: "user", content: promptUtente }
      ]
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Errore HTTP ${response.status}`);
  }

  const data = await response.json();
  const rispostaAI = JSON.parse(data.choices[0].message.content);

  // Recuperiamo i 3 veri oggetti lampada dal catalogo nell'ordine scelto dall'AI
  const top3Lampade = rispostaAI.classifica
    .map((scelta, indice) => {
      const lampadaReale = catalogo.find(item => item.id === scelta.id);
      if (!lampadaReale) return null;

      const motivo = typeof scelta.motivo === "string" ? scelta.motivo.trim() : "";
      if (!motivo) {
        throw new Error(`Groq non ha generato la motivazione per ${lampadaReale.nome}. Riprova.`);
      }

      return {
        posizione: indice + 1,      // 1, 2, 3
        lampada: lampadaReale,      // L'intero oggetto originale da catalogoLumina.json (nome, prezzo, immagine, luce, ecc.)
        affinita: scelta.affinita,  // Es. 98
        motivo
      };
    })
    .filter(Boolean); // Scarta eventuali elementi nulli per sicurezza

  return {
    consiglioGenerale: rispostaAI.consiglio_generale,
    top3: top3Lampade
  };
}

const btnAsk = document.getElementById("btn-ask");
const btnInit = document.getElementById("btn-init");
const inputPrompt = document.getElementById("prompt-input");
const outputRisposta = document.getElementById("risposta");
const statusDownload = document.getElementById("status");

async function inizializzaAssistente() {
  btnInit.hidden = true;
  btnInit.disabled = true;
  btnAsk.disabled = true;
  statusDownload.textContent = "Caricamento del catalogo Lumina...";

  try {
    await caricaCatalogo();
    statusDownload.textContent = "Assistente Groq pronto.";
    btnAsk.disabled = false;
  } catch (error) {
    statusDownload.textContent = `Impossibile caricare il catalogo: ${error.message}`;
    btnInit.hidden = false;
  } finally {
    btnInit.disabled = false;
  }
}

btnInit.addEventListener("click", inizializzaAssistente);

btnAsk.addEventListener("click", async () => {
  const prompt = inputPrompt.value.trim();
  if (!prompt) return;

  btnAsk.disabled = true;
  outputRisposta.innerHTML = "<p>Sto analizzando il catalogo per trovare le 3 lampade migliori...</p>";

  try {
    const risultato = await chiediClassificaAGroq(prompt);

    // Costruiamo l'HTML scorrendo in ordine le 3 lampade recuperate
    const cardsHTML = risultato.top3.map(item => `
      <div class="lampada-card">
        <span>#${item.posizione} • Affinità: <strong>${item.affinita}%</strong></span>
        ${item.lampada.immagine ? `<img src="${item.lampada.immagine}" alt="${item.lampada.nome}">` : ""}
        <h3>${item.lampada.nome} - ${item.lampada.prezzo}€</h3>
        <p><strong>Perché è adatta:</strong> ${item.motivo}</p>
        <ul>
          <li><strong>Luce:</strong> ${item.lampada.luce}</li>
          <li><strong>Luminosità:</strong> ${item.lampada.luminositaLumen} lumen</li>
        </ul>
      </div>
    `).join("");

    outputRisposta.innerHTML = `
      <p class="consiglio-generale">${risultato.consiglioGenerale}</p>
      <div class="classifica-container">
        ${cardsHTML}
      </div>
    `;
  } catch (error) {
    outputRisposta.innerHTML = `<p>Errore durante la richiesta: ${error.message}</p>`;
  } finally {
    btnAsk.disabled = false;
  }
});

inizializzaAssistente();