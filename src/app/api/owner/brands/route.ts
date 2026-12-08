import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { fetchAllPaginatedRows } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { brandSchema } from "@/lib/validation/catalogue";
import { slugify } from "@/lib/domain/catalogue";

export async function GET() {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { data, error } = await fetchAllPaginatedRows((from, to) =>
    supabase
      .from("brands")
      .select("*")
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to)
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ brands: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid brand payload." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const slug = slugify(parsed.data.slug || parsed.data.name);

  const { data, error } = await supabase
    .from("brands")
    .insert({
      name: parsed.data.name,
      slug,
      country: parsed.data.country,
      founding_year: parsed.data.founding_year,
      official_url: parsed.data.official_url,
      story: parsed.data.story,
      logo_source: parsed.data.logo_source,
      logo_license_note: parsed.data.logo_license_note,
      is_featured: parsed.data.is_featured,
      is_sample: false,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ brand: data }, { status: 201 });
}
