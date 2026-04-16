import { NextResponse } from "next/server";

type UiReview = {
  author_name?: string;
  profile_photo_url?: string;
  rating?: number;
  relative_time_description?: string;
  text?: string;
  author_url?: string;
};

function pickAuthorName(r: any) {
  return (
    r?.authorAttribution?.displayName ||
    r?.authorAttribution?.name ||
    r?.author_name ||
    ""
  );
}

function pickAuthorPhoto(r: any) {
  return (
    r?.authorAttribution?.photoUri ||
    r?.authorAttribution?.photo_url ||
    r?.profile_photo_url ||
    ""
  );
}

function pickAuthorUrl(r: any) {
  return r?.authorAttribution?.uri || r?.author_url || "";
}

function pickText(r: any) {
  return (
    r?.text?.text ||
    r?.originalText?.text ||
    r?.text ||
    ""
  );
}

function pickRelativeTime(r: any) {
  return (
    r?.relativePublishTimeDescription ||
    r?.relative_time_description ||
    ""
  );
}

export async function GET() {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const placeId = process.env.GOOGLE_PLACE_ID;

    if (!apiKey || !placeId) {
      return NextResponse.json(
        { error: "Missing GOOGLE_MAPS_API_KEY or GOOGLE_PLACE_ID" },
        { status: 500 }
      );
    }

    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(
      placeId
    )}?languageCode=en`;

    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        // Ask only what you need
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
      },
    });

    const json = await res.json();

    // If Google rejects the request, surface the message
    if (!res.ok) {
      return NextResponse.json(
        {
          error: "Places API (New) error",
          status: res.status,
          details: json,
        },
        { status: 500 }
      );
    }

    const overallRating = typeof json?.rating === "number" ? json.rating : 0;
    const totalRatings =
      typeof json?.userRatingCount === "number" ? json.userRatingCount : 0;

    const googleMapsUrl =
      typeof json?.googleMapsUri === "string" ? json.googleMapsUri : "";

    const rawReviews = Array.isArray(json?.reviews) ? json.reviews : [];

    const reviews: UiReview[] = rawReviews
      .map((r: any) => ({
        author_name: pickAuthorName(r) || "Google user",
        profile_photo_url: pickAuthorPhoto(r) || "",
        rating: typeof r?.rating === "number" ? r.rating : 0,
        relative_time_description: pickRelativeTime(r) || "",
        text: pickText(r) || "",
        author_url: pickAuthorUrl(r) || "",
      }))
      .filter((r: UiReview) => (r.rating ?? 0) >= 4);

    return NextResponse.json({
      overallRating,
      totalRatings,
      googleMapsUrl,
      reviews,
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
