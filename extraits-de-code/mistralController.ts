/*
 * Glotelho Pay · Agent conversationnel IA
 * © 2025 Ruth Roushda YOUBI DJIPOUCHI. Tous droits réservés.
 * Extrait publié à titre de portfolio uniquement : toute copie, modification ou réutilisation est interdite sans autorisation écrite.
 */

import { Request, Response } from 'express';
import prisma from '../prisma';
import { callMistralAPI } from '../services/mistralService';
import stringSimilarity from 'string-similarity';
import fs from 'fs';
import pdfParse from 'pdf-parse';
import Tesseract from 'tesseract.js';

const faqQuestions = [
  "Quels sont les frais de transaction ?",
  "Comment faire pour payer un compte netflix ?",
  "Comment recharger mon compte ?",
  "Quels sont les moyens de paiement disponibles ?",
  "Comment contacter le support client en cas de problème ?",
  "Comment faire une transaction d'argent via momo/OM ?",
  "Comment transférer de l'argent d'un compte OM vers un compte Momo?",
  "Comment vérifier mon solde ?",
  "Comment faire pour un achat de crédit (BLUE, ORANGE, MTN, NEXTEL, YOOMEE) ?",
  "Comment payer une facture (ENEO, GLOTELHO, CAMWATER )?",
  "Comment avoir les cartes cadeaux ?",
  "Comment faire pour une recharge canal +",
];

const SIMILARITY_THRESHOLD = 0.75;

const offensiveWords = [
  "con", "pute", "merde", "bordel", "salope", "enculé", "niquer",
  "fuck", "shit", "bastard", "asshole", "nigger", "idiot", "stupid"
];

function isPoliteMessage(message: string): boolean {
  const politeKeywords = ["bonjour", "salut", "merci", "bonsoir", "hello", "coucou"];
  return politeKeywords.some(word => message.toLowerCase().includes(word));
}

const extractTextFromFile = async (filePath: string, mimeType: string): Promise<string> => {
  if (mimeType === 'application/pdf') {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  } else if (mimeType.startsWith('image/')) {
    const result = await Tesseract.recognize(filePath, 'eng');
    return result.data.text;
  } else {
    throw new Error('Type de fichier non supporté');
  }
};

export const askQuestionController = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const { conversationId } = req.params;
  let userMessage = req.body.userMessage;
  const file = req.file;

  if (!userId) return res.status(401).json({ error: 'Utilisateur non authentifié' });

  try {
    const conversation = await prisma.conversation.findUnique({
      where: { conversation_id: conversationId },
    });
    if (!conversation) return res.status(404).json({ error: 'Conversation introuvable' });

    if (file) {
      userMessage = await extractTextFromFile(file.path, file.mimetype);
      fs.unlinkSync(file.path);
    }

    if (!userMessage || userMessage.trim() === "") {
      return res.status(400).json({ error: 'Veuillez entrer un message ou envoyer un fichier.' });
    }

    const containsOffensive = offensiveWords.some(word => userMessage.toLowerCase().includes(word));
    if (containsOffensive) {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          sender: 'system',
          content: 'Message offensant détecté.',
        },
      });
      return res.status(403).json({ error: 'Message offensant détecté.' });
    }

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        sender: 'user',
        content: userMessage,
      },
    });

    let assistantReply = '';

    if (isPoliteMessage(userMessage)) {
      assistantReply = `Bonjour 👋 ! Voici la FAQ :\n- ${faqQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
    } else if (!isNaN(parseInt(userMessage)) && parseInt(userMessage) >= 1 && parseInt(userMessage) <= faqQuestions.length) {
      const faq = faqQuestions[parseInt(userMessage) - 1];
      assistantReply = await callMistralAPI(faq);
    } else {
      const questionsBDD = await prisma.question.findMany({ include: { answers: true } });
      const allKnownQuestions = [...faqQuestions, ...questionsBDD.map(q => q.text)];
      const bestMatch = stringSimilarity.findBestMatch(userMessage, allKnownQuestions).bestMatch;

      if (bestMatch.rating >= SIMILARITY_THRESHOLD) {
        const matchedQuestion = questionsBDD.find(q => q.text === bestMatch.target);
        assistantReply = matchedQuestion?.answers[0]?.text || await callMistralAPI(bestMatch.target);
      } else {
        assistantReply = `Désolé je ne peux pas répondre à ça 😔.\nVoici la FAQ :\n- ${faqQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
      }
    }

    await prisma.message.create({
  data: {
    conversationId: conversation.id,
    sender: 'assistant',
    content: assistantReply,
  },
});

return res.status(200).json({
  question: userMessage,
  reply: assistantReply,
});


    return res.status(200).json({ reply: assistantReply });

  } catch (error) {
    console.error('Erreur MistralController:', error);
    return res.status(500).json({ error: error.message });
  }
};

export const getConversationsController = async (req: Request, res: Response) => {
  try {
    const conversations = await prisma.conversation.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(conversations);
  } catch (error) {
    console.error('Erreur lors de la récupération des conversations:', error);
    res.status(500).json({ error: error.message });
  }
};

export const uploadFileController = async (req: Request, res: Response) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: 'Aucun fichier reçu' });
  }

  try {
    console.log('Nom du fichier:', file.originalname);
    console.log('Type MIME:', file.mimetype);
    console.log('Taille (bytes):', file.size);

    const extractedText = await extractTextFromFile(file.path, file.mimetype);

    console.log('Texte extrait (extrait des 300 premiers caractères) :', extractedText.slice(0, 300));

    const newResource = await prisma.resources.create({
      data: {
        question: "Contenu extrait du fichier",
        answer: "Réponse associée (à définir ou laisser vide)",
        content: extractedText.substring(0, 5000),
      },
    });

    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    return res.status(201).json({
      message: 'Fichier traité et contenu ajouté à la base',
      resourceId: newResource.id
    });

  } catch (error) {
    console.error('Erreur lors du traitement du fichier:', error.message, error.stack);

    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    return res.status(500).json({ error: error.message });
  }
};
