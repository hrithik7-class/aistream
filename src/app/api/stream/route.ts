import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openAi = new OpenAI({

    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

export async function POST(request: NextRequest) {
    try {
        const {message} = await request.json();
       if (!process.env.GEMINI_API_KEY) {
                   return NextResponse.json({ response: "OpenAI API key not configured" }, { status: 500 });
               }
       
               const stream = await openAi.chat.completions.create({
                   model: "gemini-2.0-flash",
                   messages: [{ role: "user", content: message }],
                   stream : true,
               });
               
               const encoder = new TextEncoder();
               const readable =  new ReadableStream({
                   async start(controller){
                       for await (const chunk of stream) {
                           const content = chunk.choices[0].delta.content || "" ;
                           if (content) {
                               controller.
                               enqueue(encoder.encode(`data: ${JSON.stringify({content})}\n\n`));
                           }
                       }
                       controller.close();
                   }
               })
               return new NextResponse(readable ,{
                headers:{
                    "Content-Type": "text/event-stream",
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive"
                }
               })

    }catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Failed to process request";
        return NextResponse.json({ response: errorMessage }, { status: 500 });
    }
}