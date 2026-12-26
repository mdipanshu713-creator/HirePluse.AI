// Import axios for HTTP requests
import axios from "axios"

/**
 * Sends messages to OpenRouter AI and returns the response text.
 * @param {Array} messages - Array of message objects
 * @returns {Promise<string>} - AI-generated text
 */
export const askAi = async (messages) => {
    try {
        // Validate input: must be a non-empty array
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            throw new Error("Message array is empty.");
        }

        // POST request to OpenRouter's chat completions endpoint
        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "nvidia/nemotron-3.5-super-vl:free",
                messages: messages,
            },
            {
                headers: {
                    // FIX: use backticks so env var is interpolated
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        // FIX: correct path is choices[0].message.content
        const content = response?.data?.choices?.[0]?.message?.content;

        // Ensure AI returned non-empty text
        if (!content || !content.trim()) {
            throw new Error("AI returned empty response.");
        }

        return content;

    } catch (error) {
        // FIX: typo error.messages → error.message; log details for debugging
        console.error("OpenRouter Error:", error.response?.data || error.message);
        throw new Error("OpenRouter API Error");
    }
}
