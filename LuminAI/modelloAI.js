let catalogoLumina = [];
let catalogoPerAI = "";

const GROQ_API_KEY = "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";

async function caricaCatalogoLumina() {
  const response = await fetch("./dataSet/catalogoLumina.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Catalogo Lumina non disponibile (HTTP ${response.status})`);
  }

  catalogoLumina = await response.json();
  if (!Array.isArray(catalogoLumina)) {
    throw new Error("Il catalogo Lumina deve essere un array JSON.");
  }

  catalogoPerAI = JSON.stringify(catalogoLumina.map(({ immagine, ...dati }) => dati));
}

function creaSystemPromptLumina() {
  return `Sei il consulente illuminotecnico esperto di Lumina.
Analizza la richiesta dell'utente e scegli esattamente 3 lampade disponibili nel catalogo.

REGOLE:
- Usa esclusivamente ID presenti nel catalogo.
- Escludi i prodotti con disponibile uguale a false.
- Rispetta un eventuale budget massimo.
- Ordina i risultati dalla lampada più pertinente alla meno pertinente.
- Scrivi per ogni prodotto una sola frase naturale di 35-50 parole che colleghi la richiesta dell'utente alle caratteristiche reali del catalogo.
- Non inventare caratteristiche, disponibilità o prezzi.
- Restituisci solo JSON valido con la seguente struttura:
{
  "consiglio_generale": "Breve consiglio personalizzato massimo 30 parole",
  "classifica": [
    { "id": "id_esatto", "affinita": "numero intero da 0 a 100", "motivo": "Motivazione personalizzata" },
    { "id": "id_esatto", "affinita": "numero intero da 0 a 100", "motivo": "Motivazione personalizzata" },
    { "id": "id_esatto", "affinita": "numero intero da 0 a 100", "motivo": "Motivazione personalizzata" }
  ]
}

CATALOGO DISPONIBILE:
${catalogoPerAI}`;
}

async function chiediClassificaLumina(promptUtente) {
  const prompt = String(promptUtente || "").trim();
  if (!prompt) throw new Error("Descrivi almeno una esigenza luminosa.");

  if (catalogoLumina.length === 0) await caricaCatalogoLumina();

  if (!GROQ_API_KEY) {
    throw new Error("Chiave API Groq non configurata.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  let response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        temperature: 0.2,
        max_tokens: 640,
        reasoning_effort: "low",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: creaSystemPromptLumina() },
          { role: "user", content: prompt }
        ]
      })
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("La richiesta a Groq ha impiegato troppo tempo. Riprova.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errore = await response.json().catch(() => ({}));
    throw new Error(errore.error?.message || `Errore Groq HTTP ${response.status}`);
  }

  const dati = await response.json();
  const contenuto = dati.choices?.[0]?.message?.content;
  if (!contenuto) throw new Error("Groq non ha restituito una risposta valida.");

  let risposta;
  try {
    risposta = JSON.parse(contenuto);
  } catch {
    throw new Error("La risposta di Groq non è JSON valido.");
  }

  const risultati = (Array.isArray(risposta.classifica) ? risposta.classifica : [])
    .map((scelta, indice) => {
      const lampada = catalogoLumina.find(item => item.id === scelta.id && item.disponibile !== false);
      if (!lampada) return null;

      const motivo = typeof scelta.motivo === "string" ? scelta.motivo.trim() : "";
      if (!motivo) return null;

      const affinitaNumero = Number.parseInt(String(scelta.affinita).replace(/[^0-9]/g, ""), 10);
      const affinita = Number.isFinite(affinitaNumero)
        ? Math.max(0, Math.min(100, affinitaNumero))
        : 0;

      return {
        posizione: indice + 1,
        lampada,
        affinita,
        motivo
      };
    })
    .filter((risultato, indice, lista) =>
      risultato !== null &&
      lista.findIndex(item => item !== null && item.lampada.id === risultato.lampada.id) === indice
    )
    .slice(0, 3);

  if (risultati.length === 0) {
    throw new Error("Groq non ha selezionato prodotti disponibili dal catalogo.");
  }

  return {
    consiglioGenerale: typeof risposta.consiglio_generale === "string"
      ? risposta.consiglio_generale
      : "Abbiamo selezionato le lampade più adatte alle tue esigenze.",
    top3: risultati
  };
}

function impostaCatalogoLumina(catalogo) {
  if (!Array.isArray(catalogo) || catalogo.length === 0) {
    throw new Error("Il catalogo Lumina condiviso non è valido.");
  }

  catalogoLumina = catalogo;
  catalogoPerAI = JSON.stringify(catalogoLumina.map(({ immagine, ...dati }) => dati));
}

window.LuminaAI = {
  impostaCatalogo: impostaCatalogoLumina,
  caricaCatalogo: caricaCatalogoLumina,
  chiediClassifica: chiediClassificaLumina
};