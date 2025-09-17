import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openAi = new OpenAI({

    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

export async function POST(request: NextRequest) {
    try {
        console.log("just before 1")
        const { message } = await request.json();

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ response: "OpenAI API key not configured" }, { status: 500 });
        }

        const completions = await openAi.chat.completions.create({
            model: "gemini-2.0-flash",
            messages: [{ role: "user", content: message }],
        });
        console.log("just before 2")
        return NextResponse.json({
            data: completions.choices[0].message.content,
        });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Failed to process request";
        return NextResponse.json({ response: errorMessage }, { status: 500 });
    }
}
