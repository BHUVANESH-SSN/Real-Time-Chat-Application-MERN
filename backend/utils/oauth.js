import jwt from "jsonwebtoken";

const getOAuthState = (provider) =>
  jwt.sign({ provider }, process.env.JWT_SECRET, { expiresIn: "10m" });

export const buildGoogleAuthUrl = () => {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID);
  url.searchParams.set("redirect_uri", process.env.GOOGLE_CALLBACK_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("access_type", "online");
  url.searchParams.set("prompt", "select_account");
  url.searchParams.set("state", getOAuthState("google"));
  return url.toString();
};

export const exchangeGoogleCodeForUser = async (code) => {
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_CALLBACK_URL,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    throw new Error("Failed to exchange Google OAuth code");
  }

  const tokenPayload = await tokenResponse.json();
  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: {
      Authorization: `Bearer ${tokenPayload.access_token}`,
    },
  });

  if (!profileResponse.ok) {
    throw new Error("Failed to fetch Google profile");
  }

  const profile = await profileResponse.json();

  return {
    email: profile.email,
    oauthProvider: "google",
    oauthId: profile.sub,
    profilePic: profile.picture || "",
  };
};

export const buildGitHubAuthUrl = () => {
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID);
  url.searchParams.set("redirect_uri", process.env.GITHUB_CALLBACK_URL);
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", getOAuthState("github"));
  return url.toString();
};

export const exchangeGitHubCodeForUser = async (code) => {
  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: process.env.GITHUB_CALLBACK_URL,
    }),
  });

  if (!tokenResponse.ok) {
    throw new Error("Failed to exchange GitHub OAuth code");
  }

  const tokenPayload = await tokenResponse.json();
  const profileResponse = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenPayload.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "mern-chat-app",
    },
  });

  if (!profileResponse.ok) {
    throw new Error("Failed to fetch GitHub profile");
  }

  const profile = await profileResponse.json();
  const emailResponse = await fetch("https://api.github.com/user/emails", {
    headers: {
      Authorization: `Bearer ${tokenPayload.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "mern-chat-app",
    },
  });

  if (!emailResponse.ok) {
    throw new Error("Failed to fetch GitHub email");
  }

  const emails = await emailResponse.json();
  const primaryEmail =
    emails.find((entry) => entry.primary)?.email || emails[0]?.email || profile.email;

  if (!primaryEmail) {
    throw new Error("GitHub account does not expose an email address");
  }

  return {
    email: primaryEmail,
    oauthProvider: "github",
    oauthId: profile.id.toString(),
    profilePic: profile.avatar_url || "",
  };
};
