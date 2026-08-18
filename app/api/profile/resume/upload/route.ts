import { NextResponse } from "next/server";
import { extractText } from "unpdf";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";

function getOpenRouter() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return null;
  }

  return new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
  });
}

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key);
}

const EXTRACTION_PROMPT = `You are an expert resume parser.

Extract structured profile data from the resume text provided by the user.

Return ONLY valid JSON matching this TypeScript interface:

interface ProfileData {
  name: string;
  tagline: string;
  bio: string;
  role: string;
  experience: string;
  specialization: string;
  coreSkills: string[];
  currentFocus: string;

  stats: {
    icon: string;
    label: string;
    value: string;
  }[];

  aboutBio: string[];

  coreExpertise: string[];

  experiences: {
    company: string;
    role: string;
    duration: string;
    description: string;
    technologies: string[];
    achievements: string[];
    type: "current" | "past";
  }[];

  skillCategories: {
    category: string;
    skills: {
      name: string;
      level: number;
    }[];
  }[];

  quickStats: {
    label: string;
    value: string;
  }[];

  projects: {
    id: number;
    title: string;
    description: string;
    image: string;
    tags: string[];
    demoUrl: string;
    repoUrl: string;
    featured?: boolean;
    highlights?: string[];
    metrics?: {
      label: string;
      value: string;
    }[];
  }[];

  contactMethods: {
    icon: string;
    label: string;
    value: string;
    href?: string;
    description?: string;
  }[];

  socialLinks: {
    icon: string;
    label: string;
    href: string;
    username: string;
    color: string;
  }[];

  navItems: {
    name: string;
    href: string;
  }[];

  metadata: {
    title: string;
    description: string;
  };
}

Guidelines:

- Return ONLY the JSON object.
- Do not return markdown.
- Do not return code fences.
- Do not include explanations outside the JSON.
- Use "Code2", "Sparkles", "Zap", and "TrendingUp" for stat icons.
- Use "Mail", "Phone", "MapPin", "Github", and "Linkedin" for contact/social icons.
- Infer skill levels from the user's actual experience and resume.
- Skill levels must be numbers from 0 to 100.
- If information is missing, use an empty string or empty array.
- Do NOT invent companies, projects, achievements, metrics, URLs, phone numbers, email addresses, or social accounts.
- Only include contact information that actually appears in the resume.
- Only include projects that actually appear in the resume.
- Keep project images as placeholder paths such as "/images/projects/project-name.jpg".
- For missing project demoUrl or repoUrl, use an empty string.
- For optional fields that cannot be determined, omit them where appropriate.
- Mark the most recent/current employment as "current" and previous employment as "past".
- Keep descriptions concise but useful.
- Use the actual resume information as the source of truth.`;

export async function POST(request: Request) {
  try {
    // ---------------------------------------------------------
    // 1. Initialize OpenRouter
    // ---------------------------------------------------------

    const openrouter = getOpenRouter();

    if (!openrouter) {
      return NextResponse.json(
        { error: "AI service not configured" },
        { status: 503 }
      );
    }

    // ---------------------------------------------------------
    // 2. Read uploaded file
    // ---------------------------------------------------------

    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No resume file provided" },
        { status: 400 }
      );
    }

    // ---------------------------------------------------------
    // 3. Validate PDF
    // ---------------------------------------------------------

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    console.log("Resume received:", file.name);
    console.log("Resume size:", file.size);
    console.log("Resume type:", file.type);

    // ---------------------------------------------------------
    // 4. Convert PDF to Uint8Array
    // ---------------------------------------------------------

    const pdfData = new Uint8Array(await file.arrayBuffer());

    console.log("PDF converted to Uint8Array");

    // ---------------------------------------------------------
    // 5. Extract text from PDF
    // ---------------------------------------------------------

    const { text: resumeTextArray } = await extractText(pdfData);

    const resumeText = Array.isArray(resumeTextArray)
      ? resumeTextArray.join("\n")
      : resumeTextArray;

    console.log(
      "Extracted resume text length:",
      resumeText?.length ?? 0
    );

    if (!resumeText || resumeText.trim().length < 100) {
      return NextResponse.json(
        { error: "Could not extract text from PDF" },
        { status: 400 }
      );
    }

    // ---------------------------------------------------------
    // 6. Send resume text to OpenRouter
    // ---------------------------------------------------------

    console.log("Sending resume to OpenRouter...");

    const completion = await openrouter.chat.completions.create({
      model: "nvidia/nemotron-3-ultra-550b-a55b:free",

      max_tokens: 8000,

      temperature: 0.1,

      messages: [
        {
          role: "system",
          content: EXTRACTION_PROMPT,
        },
        {
          role: "user",
          content: resumeText,
        },
      ],

      response_format: {
        type: "json_object",
      },
    });

    // ---------------------------------------------------------
    // 7. Debug AI response
    // ---------------------------------------------------------

    const choice = completion.choices[0];

    console.log(
      "AI finish reason:",
      choice?.finish_reason
    );

    console.log(
      "AI response length:",
      choice?.message?.content?.length ?? 0
    );

    const content = choice?.message?.content;

    if (!content) {
      console.error("Full AI completion:", completion);

      throw new Error(
        `AI returned no content. Finish reason: ${
          choice?.finish_reason || "unknown"
        }`
      );
    }

    // ---------------------------------------------------------
    // 8. Parse JSON
    // ---------------------------------------------------------

    let extractedProfile: any;

    try {
      extractedProfile = JSON.parse(content);
    } catch (parseError) {
      console.log(
        "Direct JSON parsing failed. Attempting fallback extraction..."
      );

      let jsonString: string | null = null;

      // Try ```json ... ```
      const jsonCodeBlock = content.match(
        /```json\s*([\s\S]*?)\s*```/i
      );

      if (jsonCodeBlock) {
        jsonString = jsonCodeBlock[1];
      }

      // Try ``` ... ```
      if (!jsonString) {
        const codeBlock = content.match(
          /```\s*([\s\S]*?)\s*```/
        );

        if (codeBlock) {
          jsonString = codeBlock[1];
        }
      }

      // Try raw JSON object
      if (!jsonString) {
        const firstBrace = content.indexOf("{");
        const lastBrace = content.lastIndexOf("}");

        if (firstBrace !== -1 && lastBrace !== -1) {
          jsonString = content.slice(
            firstBrace,
            lastBrace + 1
          );
        }
      }

      if (!jsonString) {
        console.error(
          "No JSON object found in AI response:"
        );

        console.error(content);

        return NextResponse.json(
          {
            error: "Failed to parse extracted data",
            details: "AI did not return valid JSON",
          },
          { status: 500 }
        );
      }

      try {
        extractedProfile = JSON.parse(jsonString);
      } catch (fallbackParseError) {
        console.error(
          "Fallback JSON parsing failed:"
        );

        console.error(jsonString);

        return NextResponse.json(
          {
            error: "Failed to parse extracted data",
            details: "AI returned malformed JSON",
          },
          { status: 500 }
        );
      }
    }

    // ---------------------------------------------------------
    // 9. Validate that we actually received an object
    // ---------------------------------------------------------

    if (
      !extractedProfile ||
      typeof extractedProfile !== "object" ||
      Array.isArray(extractedProfile)
    ) {
      return NextResponse.json(
        {
          error: "Invalid profile data returned by AI",
        },
        { status: 500 }
      );
    }

    console.log("Resume successfully parsed by AI");

    // ---------------------------------------------------------
    // 10. Save extracted data to Supabase
    // ---------------------------------------------------------

    const supabase = getSupabase();

    let uploadRecord = null;

    if (supabase) {
      const { data, error } = await supabase
        .from("resume_uploads")
        .insert({
          file_name: file.name,
          extracted_data: extractedProfile,
          status: "pending",
        })
        .select()
        .single();

      if (error) {
        console.error(
          "Supabase error:",
          error
        );
      } else {
        uploadRecord = data;

        console.log(
          "Resume upload record created:",
          uploadRecord?.id
        );
      }
    } else {
      console.log(
        "Supabase is not configured. Skipping database insert."
      );
    }

    // ---------------------------------------------------------
    // 11. Return successful response
    // ---------------------------------------------------------

    return NextResponse.json({
      success: true,
      data: extractedProfile,
      uploadId: uploadRecord?.id ?? null,
    });
  } catch (err: any) {
    // ---------------------------------------------------------
    // 12. Error handling
    // ---------------------------------------------------------

    console.error(
      "Resume upload error:",
      err
    );

    console.error(
      "Error message:",
      err?.message
    );

    console.error(
      "Error status:",
      err?.status
    );

    console.error(
      "Error response:",
      err?.response?.data
    );

    return NextResponse.json(
      {
        error:
          err?.message ||
          "Internal Server Error",
      },
      { status: 500 }
    );
  }
}