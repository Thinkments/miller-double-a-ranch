import { GoogleGenAI } from '@google/genai';
import * as fs from 'fs';
import * as path from 'path';

async function runDailyContentEngine() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[Content Engine Warning] GEMINI_API_KEY is not set in environment. Skipping dynamic generation.');
    return;
  }

  const ai = new GoogleGenAI({});
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  const prompt = `
  You are the Head Guide and Wildlife Biologist at Miller Double A Ranch in Decatur, Texas.
  Generate a 1,200-word, highly educational MDX article for our hunting journal adhering strictly to Texas Parks & Wildlife Department (TPWD) guidelines and Boone & Crockett standards.

  Strict MDX Output Requirements:
  ---
  title: "[Catchy, SEO-rich title under 65 chars]"
  description: "[Actionable summary between 140 and 155 chars]"
  pubDate: ${dateStr}
  author: "Miller Double A Ranch Pro Staff"
  heroImage: "/assets/whitetail.jpg"
  altText: "[Descriptive visual alt text]"
  category: "Whitetail Tactics"
  tags: ["Texas Hunting", "Decatur TX", "Trophy Whitetail"]
  draft: false
  ---

  <div class="post-summary bg-amber-950/60 p-5 rounded-xl border-l-4 border-amber-500 my-6 text-stone-200 leading-relaxed text-sm">
    [Clear 60-word summary answering the core query for voice search and AI Overviews]
  </div>

  [Structured body with ## and ### headings, 1 Markdown data comparison table, and an FAQ section at the end]
  [Include contextual links to /hunts/texas-trophy-whitetail and /pricing-packages]
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  const mdxContent = response.text || '';
  const cleanMdx = mdxContent.replace(/^```(mdx|markdown)?\n/, '').replace(/```$/, '').trim();
  const slug = `hunt-guide-${dateStr}-${Math.floor(Math.random() * 1000)}`;
  const targetDir = path.join(process.cwd(), 'src', 'content', 'blog');
  
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const targetPath = path.join(targetDir, `${slug}.mdx`);
  fs.writeFileSync(targetPath, cleanMdx, 'utf-8');
  console.log(`[Content Engine] Successfully created: ${targetPath}`);
}

runDailyContentEngine().catch((err) => {
  console.error('[Content Engine Error]', err);
  process.exit(1);
});
