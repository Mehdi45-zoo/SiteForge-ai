import { NextResponse } from "next/server";
import { z } from "zod";
import { siteSchema } from "@/lib/site-schema";
import { requireUser } from "@/lib/require-user";

const inputSchema = z.object({
  prompt: z.string().min(8).max(4000),
  business: z.string().max(100).optional(),
  projectId: z.string().uuid().optional().or(z.literal("")),
  existingSite: siteSchema.nullable().optional()
});

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireUser();
    const parsed = inputSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a more detailed description." },
        { status: 400 }
      );
    }

    const { prompt, business, projectId, existingSite } = parsed.data;

    if (projectId) {
      const { data: owned } = await supabase
        .from("projects")
        .select("id")
        .eq("id", projectId)
        .eq("user_id", user.id)
        .single();

      if (!owned) {
        return NextResponse.json(
          { error: "Project not found." },
          { status: 404 }
        );
      }
    }

    const text = prompt.toLowerCase();

    const businessType =
      text.includes("construction") ? "Construction" :
      text.includes("restaurant") ? "Restaurant" :
      text.includes("bakery") ? "Bakery" :
      text.includes("cleaning") ? "Cleaning" :
      text.includes("mechanic") ? "Automotive" :
      text.includes("landscaping") ? "Landscaping" :
      "Professional Services";

    const name = business?.trim() ||
      `${businessType} Business`;

    const color =
      text.includes("orange") ? "#F97316" :
      text.includes("green") ? "#16A34A" :
      text.includes("red") ? "#DC2626" :
      text.includes("purple") ? "#9333EA" :
      text.includes("blue") ? "#2563EB" :
      null;

    const site = siteSchema.parse(
      existingSite
        ? {
            ...existingSite,
            ...(existingSite.templateId && !projectId && business?.trim() ? {
              siteName: business.trim().slice(0, 80),
              sections: existingSite.sections.map(section => section.type === "footer" ? { ...section, title: business.trim().slice(0, 80) } : section)
            } : {}),
            theme: {
              ...existingSite.theme,
              primary: color || existingSite.theme.primary,
              background: text.includes("dark")
                ? "#111827"
                : text.includes("light")
                ? "#FFFFFF"
                : existingSite.theme.background,
              text: text.includes("dark")
                ? "#FFFFFF"
                : text.includes("light")
                ? "#111827"
                : existingSite.theme.text
            }
          }
        : {
            siteName: name,
            businessType,
            description: `Discover ${name} and our services.`,
            theme: {
              primary: color || "#2563EB",
              background: text.includes("dark")
                ? "#111827" : "#FFFFFF",
              text: text.includes("dark")
                ? "#FFFFFF" : "#111827",
              accent: "#F59E0B"
            },
            sections: [
              {
                type: "hero",
                eyebrow: businessType,
                title: `Welcome to ${name}`,
                subtitle: "Discover our services.",
                buttonText: "Contact Us",
                buttonHref: "#contact"
              },
              {
                type: "services",
                title: "Our Services",
                items: [
                  {
                    title: "Service One",
                    description: "Add your service details."
                  },
                  {
                    title: "Service Two",
                    description: "Describe your second service."
                  },
                  {
                    title: "Service Three",
                    description: "Add another service."
                  }
                ]
              },
              {
                type: "about",
                title: "About Us",
                body: "Introduce your business, experience and values."
              },
              {
                type: "contact",
                title: "Contact Us",
                body: "Add your contact information."
              },
              {
                type: "footer",
                title: name,
                body: "All rights reserved."
              }
            ]
          }
    );

    const projectName = site.siteName.slice(0, 80);

    let saved;

    if (projectId) {
      const result = await supabase
        .from("projects")
        .update({
          name: projectName,
          site_data: site,
          updated_at: new Date().toISOString()
        })
        .eq("id", projectId)
        .eq("user_id", user.id)
        .select("id")
        .single();

      if (result.error) throw result.error;
      saved = result.data;
    } else {
      const result = await supabase
        .from("projects")
        .insert({
          user_id: user.id,
          name: projectName,
          site_data: site
        })
        .select("id")
        .single();

      if (result.error) throw result.error;
      saved = result.data;
    }

    return NextResponse.json({
      site,
      projectId: saved.id
    });

  } catch (error) {
    console.error("generation_error", error);

    return NextResponse.json(
      { error: "Website generation failed." },
      { status: 500 }
    );
  }
}
