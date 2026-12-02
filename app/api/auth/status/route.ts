import { NextResponse } from "next/server";
import { authConfigured, isCreator } from "@/lib/auth";
import { databaseConfigured, listPublicPosts } from "@/lib/github-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  let available = false;
  try {
    await listPublicPosts(1);
    available = databaseConfigured();
  } catch {
    available = false;
  }
  return NextResponse.json({
    creator: await isCreator(),
    authConfigured: authConfigured(),
    database: available,
  });
}
