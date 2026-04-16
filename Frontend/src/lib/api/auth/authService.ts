export type UserProfile = {
  user_id: string
  firebase_uid: string
  email: string
  full_name: string
  photo_url: string
  roles: string[]
  permissions: string[]
  is_suspended: boolean
};

export async function fetchMe(idToken: string): Promise<UserProfile> {
  const baseUrl = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL!;
  const res = await fetch(`${baseUrl}/api/v1/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    // keep errors generic to avoid user enumeration patterns
    throw new Error("Unable to sync user profile.");
  }

  return res.json();
}
