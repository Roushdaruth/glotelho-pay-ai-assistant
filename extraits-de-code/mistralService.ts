/*
 * Glotelho Pay · Agent conversationnel IA
 * © 2025 Ruth Roushda YOUBI DJIPOUCHI. Tous droits réservés.
 * Extrait publié à titre de portfolio uniquement : toute copie, modification ou réutilisation est interdite sans autorisation écrite.
 */

import axios from "axios";

export async function callMistralAPI(message: string): Promise<string> {
  const url = "https://api.mistral.ai/v1/chat/completions";

  const data = {
    model: "mistral-small",
    messages: [
      { role: "user", content: message }
    ]
  };

  const headers = {
    "Authorization": `Bearer ${process.env.MISTRAL_API_KEY}`, // clé lue depuis le fichier .env (jamais dans le code)
    "Content-Type": "application/json"
  };

  try {
    const response = await axios.post(url, data, { headers });
    console.log("Réponse API brute :", response.data);
    return response.data.choices[0].message.content as string;
  } catch (error: any) {
    console.error("Erreur appel API Mistral :", error.response?.data || error.message);
    throw new Error("Impossible d'interroger l'API Mistral");
  }
}  
