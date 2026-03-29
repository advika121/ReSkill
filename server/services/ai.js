import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
dotenv.config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateAdvisorResponse(message, history = []) {
  try {
    // Map existing history to ensure 'role' and 'content' match Anthropic's expected spec
    const formattedHistory = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    const messages = [
      ...formattedHistory,
      { role: 'user', content: message }
    ];

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: "You are an expert Career Advisor for the ReSkill platform. Provide concise, helpful, and highly targeted advice based on current market trends.",
      messages: messages,
    });

    return response.content[0].text;
  } catch (error) {
    console.error("Anthropic Advisor API Error:", error);
    throw new Error("Unable to fetch response from AI advisor.");
  }
}

export async function evaluateInterview(question, answer) {
  try {
    const prompt = `
Question: ${question}
User Answer: ${answer}

Evaluate the user's answer to this interview question. Provide your response as a JSON object with exactly the following structure:
{
  "score": <number between 0 and 100>,
  "feedback": ["<feedback point 1>", "<feedback point 2>"],
  "suggested": "<an example of how to improve the answer or a strong opening>"
}
Do not include any other text, markdown formatting, or markdown json codeblocks besides the JSON.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    });

    const jsonText = response.content[0].text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Anthropic Evaluation API Error:", error);
    throw new Error("Unable to evaluate interview answer.");
  }
}

export async function generateRoadmapGraph(topic) {
  try {
    const prompt = `
You are an expert curriculum designer and 3D data architect. The user wants to learn: "${topic}".
Create a comprehensive roadmap consisting of exactly 7-10 sequential and parallel nodes.

Output your response strictly as a JSON object with this exact structure:
{
  "nodes": [
    {
      "id": "short_unique_id",
      "label": "Short Skill Name",
      "position": [X, Y, Z],
      "status": "pending",
      "videos": [
        { "title": "Part 1 Fundamentals", "videoId": "Valid_11_Char_YouTube_ID" },
        { "title": "Part 2 Advanced", "videoId": "Another_11_Char_ID" }
      ],
      "quiz": {
        "question": "A multiple choice question to verify their knowledge of this node",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "answer": "Exact string of the correct option"
      }
    }
  ],
  "edges": [
    ["source_node_id", "target_node_id"]
  ]
}

Positioning Rules for [X, Y, Z]:
- X should start at -4 and progress towards +4 (left to right).
- Y can vary between -2 and 2 to create a dynamic 3D web.
- Z can vary between -2 and 2 for depth.
- Create logical edges linking prerequisite topics to advanced topics.

CRITICAL: For the "videos" array, you MUST provide highly accurate and realistic 11-character YouTube video IDs that correspond to high-quality educational content (e.g. FreeCodeCamp, Traversy Media, Fireship). Provide at least 1-3 videos per node as a playlist.

DO NOT output any markdown blocks, explanations, or greeting text. JUST the raw JSON.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }]
    });

    // Strip markdown formatting if Claude disobeys
    let output = response.content[0].text.trim();
    const jsonMatch = output.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      output = jsonMatch[0];
    }

    return JSON.parse(output);
  } catch (error) {
    console.error("Anthropic Roadmap API Error:", error);
    throw new Error("Unable to generate 3D roadmap.");
  }
}
