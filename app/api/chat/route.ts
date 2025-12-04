import { NextResponse } from "next/server";

// POST handler for chat API
export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    // Get API key from environment variables
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Google Generative AI API key not configured" },
        { status: 500 }
      );
    }

    // Prepare the request to Gemini API - using gemini-2.5-flash which is the current stable model
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are a helpful Library AI Assistant. You help users find books, answer questions about library collections, and provide book recommendations.

User's question: ${message}

Respond with a helpful, concise answer about books and library services. Keep your response under 3 sentences.`,
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: 500, // Increased to allow room for thinking tokens + response
          temperature: 0.7,
          topP: 0.95,
          topK: 40,
        },
      }),
    });

    if (!response.ok) {
      let errorDetails;
      try {
        const errorData = await response.json();
        errorDetails = errorData;
        console.error(
          "Gemini API error response:",
          JSON.stringify(errorData, null, 2)
        );
      } catch {
        const errorText = await response.text();
        errorDetails = { message: errorText };
        console.error("Gemini API error (text):", errorText);
      }

      return NextResponse.json(
        {
          error:
            errorDetails?.error?.message ||
            `Gemini API error: ${response.status}`,
          response:
            "I'm having trouble connecting to the AI service. Please check your API key and try again.",
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Check for errors in the response
    if (data.error) {
      console.error("Gemini API returned error:", data.error);
      return NextResponse.json(
        {
          error: data.error.message || "Gemini API error",
          response:
            "I'm having trouble connecting right now. Please try again in a moment.",
        },
        { status: 500 }
      );
    }

    // Extract the response text - handle different possible response structures
    let responseText = null;

    // Try different possible response structures
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      responseText = data.candidates[0].content.parts[0].text;
    } else if (data.candidates?.[0]?.output) {
      responseText = data.candidates[0].output;
    } else if (data.text) {
      responseText = data.text;
    } else if (data.response) {
      responseText = data.response;
    }

    // Check for finish reasons like MAX_TOKENS
    const finishReason = data.candidates?.[0]?.finishReason;
    if (finishReason === "MAX_TOKENS" || finishReason === "STOP") {
      // Even if we hit token limit, we might still have content
      if (responseText) {
        // Use whatever content we got
      } else {
        // No content despite hitting token limit
        console.warn(
          "Response hit token limit with no content:",
          JSON.stringify(data, null, 2)
        );
        responseText =
          "I'd be happy to help with that! For specific book recommendations, you might want to browse our collection or ask about a particular genre.";
      }
    }

    // If still no response, log the full structure for debugging
    if (!responseText) {
      console.error(
        "Unexpected API response structure:",
        JSON.stringify(data, null, 2)
      );
      return NextResponse.json(
        {
          error: "Unexpected response format",
          response:
            "I'm having trouble processing that request. Could you please rephrase your question?",
        },
        { status: 500 }
      );
    }

    // Remove asterisks and markdown formatting
    responseText = responseText.replace(/\*/g, "").replace(/\*\*/g, "").trim();

    // Ensure we have a valid response
    if (!responseText || responseText.length === 0) {
      return NextResponse.json(
        {
          error: "Empty response",
          response:
            "I couldn't generate a response for that. Could you please ask again?",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ response: responseText });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        error: error?.message || "Failed to process chat message",
        response:
          "I encountered an unexpected error. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
