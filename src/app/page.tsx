"use client"

import { useState } from "react";
import { Mic, Send, Tv, Loader2 } from "lucide-react";
import axios from "axios";
import Image from "next/image";


export default function ChatSearchBox() {
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [responseStreaming, setResponseStreaming] = useState("");

  const handleChat = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setLoading(true);
    if (!message) {
      alert("Please enter a message")
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post("/api/chat", { message });
      setResponse(res.data.data);
      setMessage("")
    } catch (error) {
      console.log(error);
      setResponse("Something went wrong");
      setLoading(false);

    } finally {
      setLoading(false);
    }
  }

  const handleStreamChat = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setStreaming(true);
    if (!message) {
      alert("Please enter a message")
      setStreaming(false);
      return;
    }

    try {
      const res = await fetch("/api/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            setResponseStreaming(prev => prev + data.content);
          }
        }
      }
      setMessage("");
    } catch (error) {
      console.log(error);
      setResponseStreaming("Something went wrong");
      setStreaming(false);
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="relative flex flex-col min-h-screen bg-[#212121] md:px-4 px-1">

      <div className="flex-1 flex justify-center pb-24">
        <div
          className="
            w-full max-w-3xl bg-[#212121] -sm p-8 text-gray-100  mt-5 rounded-lg
            whitespace-pre-line rounded-lg 
            flex flex-col 
            max-h-[80vh] overflow-auto
         "
        >
          {(response || responseStreaming) && !loading ? (
            <pre className="whitespace-pre-wrap font-mono flex-grow text-sm md:text-base ">
              {response || responseStreaming} <div className="w-full h-3"></div>
            </pre>
          ) : (
            (loading || streaming) && (
              <div className="absolute inset-0 z-10 bg-[#181820cc] flex flex-col items-center justify-center gap-2 rounded-lg">
                <Loader2 className="animate-spin text-gray-400" size={32} />
                <span className="text-gray-400">Thinking…</span>
              </div>
            )
          )}

          {!response && !responseStreaming && !loading && !streaming &&
            <div className="flex justify-center items-center text-xl md:text-3xl font-semibold text-gray-400 select-none flex-grow text-center">
              What can
              <span className="mx-2">
                <Image src={"/icon.png"} alt="Icon" className="inline-block" width={28} height={28} />
              </span>
              help with?
            </div>
          }
        </div>
      </div>


      <div
        className="fixed bottom-6 left-1/2 transform
       -translate-x-1/2 w-full max-w-3xl bg-[#23232B] 
       p-4 rounded-xl md:gap-2  gap-1 flex items-center z-20 justify-center "
      >


        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className="flex-1 bg-transparent text-white outline-none 
          border-none p-3 placeholder-gray-400 resize-none 
          
          text-xs md:text-base"
          placeholder="Ask anything or @mention a space"
        />
        <div className="flex md:flex-row flex-col">
          <button
            type="button"
            onClick={handleChat}
            className="flex items-center justify-center ml-2 p-2 rounded hover:bg-blue-700 
          text-blue-400 hover:text-white transition disabled:opacity-60"
            aria-label="Send"
          > 
            <Send  className="size-4 md:size-6" />
          </button>

          <button
            type="button"
            onClick={handleStreamChat}
            className="flex items-center justify-center ml-2 p-2 rounded hover:bg-purple-700 
          text-purple-400 hover:text-white transition"
            aria-label="Stream"
          >
            <Tv  className="size-4 md:size-6" />
          </button>
          <button
            type="button"
            className="flex items-center justify-center ml-2 p-2 rounded hover:bg-purple-700 
          text-purple-400 hover:text-white transition"
            aria-label="Voice Input"
            tabIndex={-1}
          >
            <Mic  className="size-4 md:size-6 text-blue-400" />
          </button>
        </div>

      </div>
    </div>
  );
}