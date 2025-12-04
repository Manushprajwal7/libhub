"use client";

import type React from "react";

import { X, Send, Mic, Volume2 } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";

interface ChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ChatbotModal({ isOpen, onClose }: ChatbotModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your Library AI Assistant. I can help you find books, answer questions about our collection, and provide recommendations. What would you like to know?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean | null>(
    null
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const speechSynthesisRef = useRef<any>(null);
  const sendMessageRef = useRef<
    ((messageText: string) => Promise<void>) | null
  >(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check browser support for speech recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      setIsSpeechSupported(!!SpeechRecognition);
    }
  }, []);

  // Initialize speech recognition - create fresh instance each time we need it
  const initializeRecognition = useCallback(() => {
    if (typeof window === "undefined") return null;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return null;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true; // Enable interim results for better UX
      recognition.lang = "en-US";
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        console.log("Speech recognition started");
        setIsListening(true);
        setSpeechError(null);
      };

      recognition.onresult = async (event: any) => {
        try {
          let finalTranscript = "";
          let interimTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + " ";
            } else {
              interimTranscript += transcript;
            }
          }

          // Update input with interim results for real-time feedback
          if (interimTranscript) {
            setInput(finalTranscript + interimTranscript);
          }

          // If we have final results, process them
          if (finalTranscript.trim()) {
            const transcript = finalTranscript.trim();
            console.log("Speech recognized:", transcript);
            setIsListening(false);
            setSpeechError(null);

            // Set the final transcript
            setInput(transcript);

            // Automatically send the voice input to LLM using ref
            if (sendMessageRef.current) {
              await sendMessageRef.current(transcript);
            }

            // Clear input after sending
            setInput("");
          }
        } catch (error) {
          console.error("Error processing speech result:", error);
          setIsListening(false);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error, event);
        setIsListening(false);

        // Handle specific error types
        let errorMessage = "";
        switch (event.error) {
          case "network":
            errorMessage =
              "Network error. Please check your internet connection. You can type your message instead.";
            break;
          case "not-allowed":
          case "permission-denied":
            errorMessage =
              "Microphone access denied. Please allow microphone access in your browser settings and try again.";
            break;
          case "service-not-allowed":
            errorMessage =
              "Speech service not allowed. Please check your browser settings.";
            break;
          case "bad-grammar":
            errorMessage = "Speech recognition grammar error.";
            break;
          case "language-not-supported":
            errorMessage = "Selected language is not supported.";
            break;
          case "no-speech":
            errorMessage =
              "No speech detected. Please try speaking more clearly and make sure your microphone is working.";
            break;
          case "audio-capture":
            errorMessage =
              "Microphone not found or not accessible. Please check your microphone settings.";
            break;
          case "aborted":
            // Don't show error for user aborted sessions
            setIsListening(false);
            return;
          default:
            errorMessage = `Speech recognition error: ${event.error}. Please try again or type your message.`;
            console.error("Unknown speech recognition error:", event);
        }

        if (errorMessage) {
          setSpeechError(errorMessage);
          // Clear error after 8 seconds
          setTimeout(() => {
            setSpeechError(null);
          }, 8000);
        }
      };

      recognition.onend = () => {
        console.log("Speech recognition ended");
        setIsListening(false);
      };

      return recognition;
    } catch (error) {
      console.error("Error creating speech recognition:", error);
      setIsSpeechSupported(false);
      return null;
    }
  }, []);

  // Handle speech synthesis with female voice
  const speakMessage = useCallback((text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        // Clean text - remove asterisks and markdown (text should already be cleaned, but double-check)
        let cleanedText = text
          .replace(/\*/g, "")
          .replace(/\*\*/g, "")
          .replace(/\[(.*?)\]\(.*?\)/g, "$1")
          .replace(/`(.*?)`/g, "$1")
          .trim();

        const utterance = new SpeechSynthesisUtterance(cleanedText);

        // Configure for sweet female voice
        utterance.volume = 1.0;

        // Try to find and use a female voice
        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find(
          (voice) =>
            voice.name.toLowerCase().includes("female") ||
            voice.name.toLowerCase().includes("samantha") ||
            voice.name.toLowerCase().includes("karen") ||
            voice.name.toLowerCase().includes("susan") ||
            voice.name.toLowerCase().includes("zira") ||
            voice.name.toLowerCase().includes("kate") ||
            voice.name.toLowerCase().includes("victoria") ||
            voice.name.toLowerCase().includes("heather")
        );

        if (femaleVoice) {
          utterance.voice = femaleVoice;
          utterance.rate = 0.95; // Slightly slower for sweet, clear speech
          utterance.pitch = 1.15; // Sweet, pleasant pitch
        } else {
          // Fallback: use any English US voice and adjust for feminine sound
          const englishVoice = voices.find(
            (voice) =>
              voice.lang.startsWith("en-US") || voice.lang.startsWith("en-GB")
          );
          if (englishVoice) {
            utterance.voice = englishVoice;
            utterance.rate = 0.95; // Slightly slower for sweetness
            utterance.pitch = 1.25; // Higher pitch to sound more feminine and sweet
          } else {
            // Default settings for sweet female voice
            utterance.rate = 0.95;
            utterance.pitch = 1.2;
          }
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
          setSpeechError(null);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
        };

        utterance.onerror = (event) => {
          setIsSpeaking(false);
          console.error("Speech synthesis error", event);
          setSpeechError("Failed to speak the message. Please try again.");

          // Clear error after 5 seconds
          setTimeout(() => {
            setSpeechError(null);
          }, 5000);
        };

        window.speechSynthesis.speak(utterance);
        speechSynthesisRef.current = utterance;
      } catch (error) {
        console.error("Error in speech synthesis:", error);
        setSpeechError("Failed to speak the message. Please try again.");

        // Clear error after 5 seconds
        setTimeout(() => {
          setSpeechError(null);
        }, 5000);
      }
    } else {
      setSpeechError("Speech synthesis is not supported in your browser.");

      // Clear error after 5 seconds
      setTimeout(() => {
        setSpeechError(null);
      }, 5000);
    }
  }, []);

  // Toggle voice recognition
  const toggleListening = async () => {
    if (!isSpeechSupported) {
      setSpeechError("Speech recognition is not supported in your browser.");

      // Clear error after 5 seconds
      setTimeout(() => {
        setSpeechError(null);
      }, 5000);
      return;
    }

    if (isListening) {
      // Stop listening
      try {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
        setIsListening(false);
      } catch (error) {
        console.warn("Error stopping recognition:", error);
        setIsListening(false);
      }
    } else {
      // Start listening
      try {
        // Check for network connectivity
        if (navigator.onLine === false) {
          setSpeechError(
            "You appear to be offline. Please check your internet connection."
          );

          // Clear error after 5 seconds
          setTimeout(() => {
            setSpeechError(null);
          }, 5000);
          return;
        }

        // Request microphone permission first
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          // Stop the stream immediately - we just needed permission
          stream.getTracks().forEach((track) => track.stop());
        } catch (permissionError: any) {
          console.error("Microphone permission error:", permissionError);
          setSpeechError(
            "Microphone access is required. Please allow microphone access in your browser settings and try again."
          );
          setTimeout(() => {
            setSpeechError(null);
          }, 8000);
          return;
        }

        // Clear any previous errors
        setSpeechError(null);

        // Create a fresh recognition instance (some browsers need this)
        const recognition = initializeRecognition();

        if (!recognition) {
          setSpeechError(
            "Failed to initialize speech recognition. Please refresh the page."
          );
          setTimeout(() => {
            setSpeechError(null);
          }, 5000);
          return;
        }

        // Store the instance
        recognitionRef.current = recognition;

        // Start recognition
        try {
          recognition.start();
          console.log("Starting speech recognition...");
        } catch (startError: any) {
          // If recognition is already running, stop it first
          if (
            startError.name === "InvalidStateError" ||
            startError.message?.includes("already started")
          ) {
            try {
              recognition.stop();
              // Wait a bit then try again
              setTimeout(() => {
                try {
                  recognition.start();
                } catch (retryError) {
                  console.error("Retry failed:", retryError);
                  setSpeechError(
                    "Failed to start voice recognition. Please try again."
                  );
                  setTimeout(() => {
                    setSpeechError(null);
                  }, 5000);
                }
              }, 100);
            } catch (stopError) {
              console.error("Error stopping before restart:", stopError);
              setSpeechError(
                "Failed to start voice recognition. Please refresh the page."
              );
              setTimeout(() => {
                setSpeechError(null);
              }, 5000);
            }
          } else {
            throw startError;
          }
        }
      } catch (error: any) {
        console.error("Error starting speech recognition:", error);

        let errorMsg = "Failed to start voice recognition. ";
        if (error.message) {
          errorMsg += error.message;
        } else {
          errorMsg += "Please try again or type your message.";
        }

        setSpeechError(errorMsg);
        setIsListening(false);

        // Clear error after 8 seconds
        setTimeout(() => {
          setSpeechError(null);
        }, 8000);
      }
    }
  };

  // Stop speaking
  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } catch (error) {
        console.warn("Error cancelling speech:", error);
      }
    }
  };

  // Helper function to clean text (remove asterisks and markdown)
  const cleanText = useCallback((text: string): string => {
    return text
      .replace(/\*/g, "") // Remove single asterisks
      .replace(/\*\*/g, "") // Remove double asterisks
      .replace(/\[(.*?)\]\(.*?\)/g, "$1") // Remove markdown links but keep text
      .replace(/`(.*?)`/g, "$1") // Remove code blocks
      .trim();
  }, []);

  // Send message to LLM (can be called from form or voice input)
  const sendMessageToLLM = useCallback(
    async (messageText: string) => {
      if (!messageText.trim()) return;

      // Add user message
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: messageText,
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        // Call our backend API route
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: messageText }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        // Check if there's an error in the response
        if (data.error) {
          console.error("API returned error:", data.error);
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              data.response ||
              "I'm having trouble right now. Please try again in a moment.",
          };
          setMessages((prev) => [...prev, errorMessage]);
          return;
        }

        // Check if response exists
        if (!data.response) {
          console.error("No response in data:", data);
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              "I couldn't generate a response for that. Could you please rephrase your question?",
          };
          setMessages((prev) => [...prev, errorMessage]);
          return;
        }

        // Clean the response text (remove asterisks, markdown, etc.)
        const cleanedResponse = cleanText(data.response);

        // Ensure we have a valid response
        if (!cleanedResponse || cleanedResponse.trim().length === 0) {
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              "I couldn't generate a response for that. Could you please ask again?",
          };
          setMessages((prev) => [...prev, errorMessage]);
          return;
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: cleanedResponse,
        };
        setMessages((prev) => [...prev, assistantMessage]);

        // Speak the assistant's response (already cleaned in speakMessage)
        speakMessage(cleanedResponse);
      } catch (error: any) {
        console.error("Error generating response:", error);
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: error.message?.includes("Failed to fetch")
            ? "I'm having trouble connecting. Please check your internet connection and try again."
            : "I encountered an error. Please try again in a moment.",
        };
        setMessages((prev) => [...prev, errorMessage]);

        // Don't speak error messages - they're annoying
      } finally {
        setIsLoading(false);
      }
    },
    [speakMessage, cleanText]
  );

  // Load voices when available (voices load asynchronously)
  useEffect(() => {
    const loadVoices = () => {
      // Voices are loaded asynchronously, so we need to wait
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          console.log("Voices loaded:", voices.length);
        }
      }
    };

    loadVoices();
    // Some browsers load voices on demand
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  // Update ref when sendMessageToLLM changes
  useEffect(() => {
    sendMessageRef.current = sendMessageToLLM;
  }, [sendMessageToLLM]);

  // Cleanup recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          console.warn("Error stopping recognition on cleanup:", error);
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const messageText = input;
    setInput("");
    await sendMessageToLLM(messageText);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end md:items-center md:justify-center">
      <div
        className="h-full w-full bg-black/50 md:h-auto md:w-auto md:rounded-lg"
        onClick={onClose}
      />
      <div className="absolute bottom-0 right-0 h-[600px] w-full rounded-t-lg bg-card shadow-lg md:bottom-auto md:right-auto md:h-[600px] md:w-[450px] md:rounded-lg">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-sidebar px-6 py-4 rounded-t-lg md:rounded-t-lg">
            <h2 className="text-lg font-bold text-heading">
              Library AI Assistant
            </h2>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-xs rounded-lg px-4 py-2 ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted text-foreground rounded-lg px-4 py-2">
                  <p className="text-sm">Thinking...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border bg-card p-4 rounded-b-lg md:rounded-b-lg">
            {/* Error message display */}
            {speechError && (
              <div className="mb-2 rounded-md bg-red-500/10 p-2 text-center text-xs text-red-500">
                {speechError}
              </div>
            )}

            {/* Warning for unsupported browsers */}
            {isSpeechSupported === false && (
              <div className="mb-2 rounded-md bg-yellow-500/10 p-2 text-center text-xs text-yellow-500">
                Voice features are not supported in your browser. Please try
                Chrome, Edge, or Safari.
              </div>
            )}

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <button
                type="button"
                onClick={toggleListening}
                className={`flex items-center justify-center rounded-lg px-3 py-2 ${
                  isListening
                    ? "bg-red-500 text-white"
                    : "bg-muted text-foreground hover:bg-muted/80"
                } ${
                  isSpeechSupported === false
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                disabled={isLoading || isSpeechSupported === false}
              >
                <Mic className="h-4 w-4" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me about books..."
                disabled={isLoading}
                className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              />

              <button
                type="button"
                onClick={
                  isSpeaking
                    ? stopSpeaking
                    : () =>
                        messages.length > 0 &&
                        speakMessage(messages[messages.length - 1].content)
                }
                className={`flex items-center justify-center rounded-lg px-3 py-2 ${
                  isSpeaking
                    ? "bg-blue-500 text-white"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
                disabled={isLoading || messages.length === 0}
              >
                <Volume2 className="h-4 w-4" />
              </button>

              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-[#965F20] transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-2 text-xs text-muted-foreground">
              {isListening ? (
                <p className="flex items-center gap-1">
                  <span className="flex h-2 w-2">
                    <span className="animate-ping absolute h-2 w-2 rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative h-2 w-2 rounded-full bg-red-500"></span>
                  </span>
                  Listening... Click mic to stop
                </p>
              ) : (
                <p>Press mic button to speak or type your message</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
