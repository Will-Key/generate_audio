import fs from "fs";
import path from "path";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 📁 Fichier source
const INPUT_FILE = "./oracle_19c_revision_audio.txt";

// 📁 Dossier de sortie
const OUTPUT_DIR = "./audios";

// 🔪 Taille max par chunk (important pour long texte)
const MAX_CHARS = 4000;

// ✂️ Fonction pour découper le texte
function splitText(text, maxLength) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    chunks.push(text.slice(start, start + maxLength));
    start += maxLength;
  }

  return chunks;
}

async function generateAudio() {
  try {
    // 📖 Lire le fichier
    const text = fs.readFileSync(INPUT_FILE, "utf-8");

    // 📂 Créer dossier output
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR);
    }

    // ✂️ Découper le texte
    const chunks = splitText(text, MAX_CHARS);

    console.log(`🔹 ${chunks.length} parties à générer...`);

    for (let i = 0; i < chunks.length; i++) {
      console.log(`🎧 Génération partie ${i + 1}/${chunks.length}...`);

      const response = await openai.audio.speech.create({
        model: "gpt-4o-mini-tts",
        voice: "alloy", // tu peux changer: alloy, verse, etc.
        input: chunks[i],
      });

      const buffer = Buffer.from(await response.arrayBuffer());

      const filePath = path.join(OUTPUT_DIR, `part_${i + 1}.mp3`);
      fs.writeFileSync(filePath, buffer);

      console.log(`✅ Sauvegardé: ${filePath}`);
    }

    console.log("🎉 Tous les fichiers audio ont été générés !");
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

generateAudio();