import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use("*", cors());
app.use("*", logger(console.log));

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const supabaseServiceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

console.log("Initializing Supabase client...");
console.log(
  "SUPABASE_URL:",
  supabaseUrl ? "configured" : "MISSING",
);
console.log(
  "SUPABASE_SERVICE_ROLE_KEY:",
  supabaseServiceKey ? "configured" : "MISSING",
);

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Health check endpoint
app.get("/make-server-a3c77138/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    message: "EventHub server is running",
  });
});

// Sign up route
app.post("/make-server-a3c77138/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();

    if (!email || !password || !name || !role) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    if (role !== "event_maker" && role !== "participant") {
      return c.json({ error: "Invalid role" }, 400);
    }

    // Check if user already exists
    const { data: existingUsers, error: listError } =
      await supabase.auth.admin.listUsers();

    if (listError) {
      console.error("Error checking existing users:", listError);
      // Continue with signup attempt even if list fails
    } else {
      const existingUser = existingUsers?.users.find(
        (u) => u.email === email,
      );

      if (existingUser) {
        console.log("User with this email already exists:", email);

        // Check if this is an OAuth user without a role
        const userProfile = await kv.get(`user:${existingUser.id}`);

        if (userProfile && userProfile.role === null) {
          // OAuth user trying to complete registration with email/password
          // We should not allow this - they should use role selection dialog instead
          return c.json(
            {
              error:
                "This email is already registered. Please sign in instead.",
              code: "email_exists_oauth",
            },
            400,
          );
        } else {
          // Regular user already exists
          return c.json(
            {
              error:
                "An account with this email already exists. Please sign in instead.",
              code: "email_exists",
            },
            400,
          );
        }
      }
    }

    // Create user with Supabase Auth
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        user_metadata: { name, role },
        // Automatically confirm the user's email since an email server hasn't been configured.
        email_confirm: true,
      });

    if (authError) {
      console.error("Sign up auth error:", authError);

      // Handle specific error codes
      if (
        authError.message?.includes("already been registered") ||
        authError.code === "email_exists"
      ) {
        return c.json(
          {
            error:
              "An account with this email already exists. Please sign in instead.",
            code: "email_exists",
          },
          400,
        );
      }

      return c.json({ error: authError.message }, 400);
    }

    // Store user profile in KV store
    const userId = authData.user.id;
    await kv.set(`user:${userId}`, {
      id: userId,
      email,
      name,
      role,
      created_at: new Date().toISOString(),
    });

    return c.json({
      success: true,
      user: {
        id: userId,
        email,
        name,
        role,
      },
    });
  } catch (error) {
    console.error("Sign up error:", error);
    return c.json(
      { error: "Internal server error during sign up" },
      500,
    );
  }
});

// Get current user profile
app.get("/make-server-a3c77138/me", async (c) => {
  const requestStartTime = Date.now();
  console.log(
    "User profile endpoint hit at",
    new Date().toISOString(),
  );

  try {
    const authHeader = c.req.header("Authorization");
    const accessToken = authHeader?.split(" ")[1];

    if (
      !accessToken ||
      accessToken === "undefined" ||
      accessToken === "null"
    ) {
      console.log(
        "No valid access token provided for profile fetch",
      );
      return c.json({ error: "No access token provided" }, 401);
    }

    console.log(
      "Getting user with token length:",
      accessToken.length,
    );

    let user;
    try {
      const authStartTime = Date.now();
      const { data, error: authError } =
        await supabase.auth.getUser(accessToken);
      const authTime = Date.now() - authStartTime;

      console.log(`Auth validation took ${authTime}ms`);

      if (authError || !data?.user) {
        console.error(
          "Auth error in profile fetch:",
          authError,
        );
        return c.json(
          {
            error: "Unauthorized",
            details: authError?.message || "Invalid token",
          },
          401,
        );
      }

      user = data.user;
    } catch (authException) {
      console.error(
        "Auth exception in profile fetch:",
        authException,
      );
      return c.json(
        {
          error: "Unauthorized",
          details: "Token validation failed",
        },
        401,
      );
    }

    console.log("Fetching profile for user:", user.id);
    const profileStartTime = Date.now();

    let userProfile = await kv.get(`user:${user.id}`);
    const profileFetchTime = Date.now() - profileStartTime;

    console.log(`KV store lookup took ${profileFetchTime}ms`);

    // If no profile exists, create one for OAuth users
    if (!userProfile) {
      console.log(
        "User profile not found in KV store for user:",
        user.id,
      );
      console.log("User metadata:", user.user_metadata);
      console.log("User app_metadata:", user.app_metadata);

      // Check if this is an OAuth user (they have identities but no profile)
      if (user.identities && user.identities.length > 0) {
        const oauthProvider = user.identities[0].provider;
        console.log(
          `Creating new profile for OAuth user (${oauthProvider}):`,
          user.id,
        );

        // Extract name from OAuth metadata
        const name =
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.user_metadata?.email?.split("@")[0] ||
          "User";

        // Create a new profile with default role (participant)
        // User can change this later via the role selection endpoint
        userProfile = {
          id: user.id,
          email: user.email,
          name: name,
          role: null, // No role assigned yet for OAuth users
          created_at: new Date().toISOString(),
          is_oauth_user: true,
          oauth_provider: oauthProvider,
        };

        await kv.set(`user:${user.id}`, userProfile);
        console.log(
          "Created new OAuth user profile:",
          userProfile,
        );
      } else {
        // Regular email/password user should have a profile
        console.log(
          "Non-OAuth user without profile - this should not happen",
        );
        return c.json({ error: "User profile not found" }, 404);
      }
    }

    const totalTime = Date.now() - requestStartTime;
    console.log(
      `User profile fetched successfully in ${totalTime}ms`,
    );
    return c.json({ user: userProfile });
  } catch (error) {
    const totalTime = Date.now() - requestStartTime;
    console.error(
      `Get user profile error after ${totalTime}ms:`,
      error,
    );
    return c.json(
      {
        error:
          "Internal server error while fetching user profile",
      },
      500,
    );
  }
});

// Create event
app.post("/make-server-a3c77138/events", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);

    if (!userProfile || userProfile.role !== "event_maker") {
      return c.json(
        { error: "Only event makers can create events" },
        403,
      );
    }

    const eventData = await c.req.json();
    const eventId = crypto.randomUUID();

    const event = {
      id: eventId,
      ...eventData,
      organizer_id: user.id,
      organizer_name: userProfile.name,
      organizer_profile_image: userProfile.profile_image_url,
      participant_count: 0,
      created_at: new Date().toISOString(),
    };

    await kv.set(`event:${eventId}`, event);

    // Add to user's created events
    const userEvents =
      (await kv.get(`user_events:${user.id}`)) || [];
    userEvents.push(eventId);
    await kv.set(`user_events:${user.id}`, userEvents);

    return c.json({ success: true, event });
  } catch (error) {
    console.error("Create event error:", error);
    return c.json(
      { error: "Internal server error while creating event" },
      500,
    );
  }
});

// Get all events
app.get("/make-server-a3c77138/events", async (c) => {
  try {
    const category = c.req.query("category");
    const allEvents = await kv.getByPrefix("event:");

    // NOTE: getByPrefix returns array of values only, not {key, value} pairs
    // Show all events regardless of status (draft and published)
    let events = allEvents.filter(
      (event) => event !== null && event !== undefined,
    );

    if (category && category !== "all") {
      events = events.filter(
        (event) => event && event.category === category,
      );
    }

    // Enrich events with latest organizer profile images
    const enrichedEvents = await Promise.all(
      events.map(async (event) => {
        if (event.organizer_id) {
          const organizerProfile = await kv.get(
            `user:${event.organizer_id}`,
          );
          if (
            organizerProfile &&
            organizerProfile.profile_image_url
          ) {
            return {
              ...event,
              organizer_profile_image:
                organizerProfile.profile_image_url,
            };
          }
        }
        return event;
      }),
    );

    // Sort by date (newest first)
    enrichedEvents.sort((a, b) => {
      if (!a || !b || !a.created_at || !b.created_at) return 0;
      return (
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
      );
    });

    return c.json({ events: enrichedEvents });
  } catch (error) {
    console.error("Get events error:", error);
    return c.json(
      { error: "Internal server error while fetching events" },
      500,
    );
  }
});

// Get single event
app.get("/make-server-a3c77138/events/:id", async (c) => {
  try {
    const eventId = c.req.param("id");
    const event = await kv.get(`event:${eventId}`);

    if (!event) {
      return c.json({ error: "Event not found" }, 404);
    }

    // Enrich event with latest organizer profile image
    if (event.organizer_id) {
      const organizerProfile = await kv.get(
        `user:${event.organizer_id}`,
      );
      if (
        organizerProfile &&
        organizerProfile.profile_image_url
      ) {
        event.organizer_profile_image =
          organizerProfile.profile_image_url;
      }
    }

    return c.json({ event });
  } catch (error) {
    console.error("Get event error:", error);
    return c.json(
      { error: "Internal server error while fetching event" },
      500,
    );
  }
});

// Register for event
app.post(
  "/make-server-a3c77138/events/:id/register",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const eventId = c.req.param("id");
      const event = await kv.get(`event:${eventId}`);

      if (!event) {
        return c.json({ error: "Event not found" }, 404);
      }

      // Check if already registered
      const registrationKey = `registration:${eventId}:${user.id}`;
      const existingRegistration =
        await kv.get(registrationKey);

      if (existingRegistration) {
        return c.json(
          { error: "Already registered for this event" },
          400,
        );
      }

      // Get user profile for notification
      const userProfile = await kv.get(`user:${user.id}`);

      // Create registration
      const registration = {
        id: crypto.randomUUID(),
        event_id: eventId,
        user_id: user.id,
        user_name: userProfile?.name || "Unknown User",
        user_email: userProfile?.email || "",
        registered_at: new Date().toISOString(),
      };

      await kv.set(registrationKey, registration);

      // Update participant count
      event.participant_count =
        (event.participant_count || 0) + 1;
      await kv.set(`event:${eventId}`, event);

      // Add to user's registered events
      const userRegistrations =
        (await kv.get(`user_registrations:${user.id}`)) || [];
      userRegistrations.push(eventId);
      await kv.set(
        `user_registrations:${user.id}`,
        userRegistrations,
      );

      // Create notification for event organizer
      const notificationId = crypto.randomUUID();
      const notification = {
        id: notificationId,
        organizer_id: event.organizer_id,
        event_id: eventId,
        event_title: event.title,
        user_id: user.id,
        user_name: userProfile?.name || "Unknown User",
        user_email: userProfile?.email || "",
        registered_at: new Date().toISOString(),
        read: false,
      };
      await kv.set(
        `notification:${event.organizer_id}:${notificationId}`,
        notification,
      );

      return c.json({ success: true, registration });
    } catch (error) {
      console.error("Register for event error:", error);
      return c.json(
        {
          error:
            "Internal server error while registering for event",
        },
        500,
      );
    }
  },
);

// Get user's created events or registered events
app.get("/make-server-a3c77138/my-events", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);

    if (!userProfile) {
      return c.json({ error: "User profile not found" }, 404);
    }

    let events = [];

    if (userProfile.role === "event_maker") {
      // Get created events
      const eventIds =
        (await kv.get(`user_events:${user.id}`)) || [];
      console.log("My events - User ID:", user.id);
      console.log("My events - Event IDs for user:", eventIds);

      const eventPromises = eventIds.map((id) =>
        kv.get(`event:${id}`),
      );
      events = (await Promise.all(eventPromises)).filter(
        (e) => e !== null && e !== undefined,
      );

      console.log(
        "My events - Events organizer IDs:",
        events.map((e) => ({
          id: e.id,
          organizer_id: e.organizer_id,
        })),
      );

      // Enrich events with latest organizer profile image
      events = events.map((event) => ({
        ...event,
        organizer_profile_image:
          userProfile.profile_image_url ||
          event.organizer_profile_image,
      }));
    } else {
      // Get registered events
      const eventIds =
        (await kv.get(`user_registrations:${user.id}`)) || [];
      const eventPromises = eventIds.map((id) =>
        kv.get(`event:${id}`),
      );
      events = (await Promise.all(eventPromises)).filter(
        (e) => e !== null && e !== undefined,
      );

      // Enrich events with latest organizer profile images
      events = await Promise.all(
        events.map(async (event) => {
          if (event.organizer_id) {
            const organizerProfile = await kv.get(
              `user:${event.organizer_id}`,
            );
            if (
              organizerProfile &&
              organizerProfile.profile_image_url
            ) {
              return {
                ...event,
                organizer_profile_image:
                  organizerProfile.profile_image_url,
              };
            }
          }
          return event;
        }),
      );
    }

    return c.json({ events });
  } catch (error) {
    console.error("Get my events error:", error);
    return c.json(
      {
        error:
          "Internal server error while fetching user events",
      },
      500,
    );
  }
});

// Check if user is registered for event
app.get(
  "/make-server-a3c77138/events/:id/check-registration",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json({ isRegistered: false });
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ isRegistered: false });
      }

      const eventId = c.req.param("id");
      const registrationKey = `registration:${eventId}:${user.id}`;
      const registration = await kv.get(registrationKey);

      return c.json({ isRegistered: !!registration });
    } catch (error) {
      console.error("Check registration error:", error);
      return c.json({ isRegistered: false });
    }
  },
);

// Publish event form
app.post(
  "/make-server-a3c77138/events/:id/publish-form",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const eventId = c.req.param("id");
      const event = await kv.get(`event:${eventId}`);

      if (!event) {
        return c.json({ error: "Event not found" }, 404);
      }

      if (event.organizer_id !== user.id) {
        return c.json(
          {
            error:
              "Only the event organizer can publish the form",
          },
          403,
        );
      }

      const { registration_fields } = await c.req.json();

      // Update event with registration fields and publish it
      event.registration_fields = registration_fields;
      event.status = "published";
      await kv.set(`event:${eventId}`, event);

      return c.json({ success: true, event });
    } catch (error) {
      console.error("Publish form error:", error);
      return c.json(
        {
          error: "Internal server error while publishing form",
        },
        500,
      );
    }
  },
);

// Get registrations for an event (organizer only)
app.get(
  "/make-server-a3c77138/events/:id/registrations",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const eventId = c.req.param("id");
      const event = await kv.get(`event:${eventId}`);

      if (!event) {
        return c.json({ error: "Event not found" }, 404);
      }

      console.log("Get registrations - Event ID:", eventId);
      console.log(
        "Get registrations - Event title:",
        event.title,
      );
      console.log("Get registrations - User ID:", user.id);
      console.log(
        "Get registrations - Event organizer ID:",
        event.organizer_id,
      );
      console.log(
        "Get registrations - IDs match:",
        event.organizer_id === user.id,
      );

      if (event.organizer_id !== user.id) {
        console.error(
          "Authorization failed - User is not the event organizer",
        );
        return c.json(
          {
            error:
              "Only the event organizer can view registrations",
            details:
              "You can only view registrations for events you created",
          },
          403,
        );
      }

      // Get all registrations for this event
      const allRegistrations = await kv.getByPrefix(
        `registration:${eventId}:`,
      );

      // Filter out null/undefined and add user info
      const registrations = allRegistrations
        .filter((reg) => reg !== null && reg !== undefined)
        .map((reg) => ({
          id: reg.id,
          user_id: reg.user_id,
          user_name: reg.user_name,
          user_email: reg.user_email,
          registered_at: reg.registered_at,
          form_data: reg.form_data || {},
        }))
        .sort(
          (a, b) =>
            new Date(b.registered_at).getTime() -
            new Date(a.registered_at).getTime(),
        );

      return c.json({
        success: true,
        registrations,
        event: {
          id: event.id,
          title: event.title,
          registration_fields: event.registration_fields,
        },
      });
    } catch (error) {
      console.error("Get registrations error:", error);
      return c.json(
        {
          error:
            "Internal server error while fetching registrations",
        },
        500,
      );
    }
  },
);

// Update event
app.put("/make-server-a3c77138/events/:id", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const eventId = c.req.param("id");
    const event = await kv.get(`event:${eventId}`);

    if (!event) {
      return c.json({ error: "Event not found" }, 404);
    }

    if (event.organizer_id !== user.id) {
      return c.json(
        {
          error:
            "Only the event organizer can update this event",
        },
        403,
      );
    }

    const updates = await c.req.json();

    // Update event while preserving certain fields
    const updatedEvent = {
      ...event,
      ...updates,
      id: event.id,
      organizer_id: event.organizer_id,
      organizer_name: event.organizer_name,
      organizer_profile_image: event.organizer_profile_image,
      participant_count: event.participant_count,
      created_at: event.created_at,
      // Allow status and registration_fields to be updated from the request
      status:
        updates.status !== undefined
          ? updates.status
          : event.status,
      registration_fields:
        updates.registration_fields !== undefined
          ? updates.registration_fields
          : event.registration_fields,
    };

    await kv.set(`event:${eventId}`, updatedEvent);

    return c.json({ success: true, event: updatedEvent });
  } catch (error) {
    console.error("Update event error:", error);
    return c.json(
      { error: "Internal server error while updating event" },
      500,
    );
  }
});

// Delete event
app.delete("/make-server-a3c77138/events/:id", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const eventId = c.req.param("id");
    const event = await kv.get(`event:${eventId}`);

    if (!event) {
      return c.json({ error: "Event not found" }, 404);
    }

    if (event.organizer_id !== user.id) {
      return c.json(
        {
          error:
            "Only the event organizer can delete this event",
        },
        403,
      );
    }

    // Delete the event
    await kv.del(`event:${eventId}`);

    // Remove from user's created events
    const userEvents =
      (await kv.get(`user_events:${user.id}`)) || [];
    const updatedUserEvents = userEvents.filter(
      (id: string) => id !== eventId,
    );
    await kv.set(`user_events:${user.id}`, updatedUserEvents);

    // Delete all registrations for this event
    // NOTE: getByPrefix returns array of values only, not {key, value} pairs
    const allRegistrations = await kv.getByPrefix(
      `registration:${eventId}:`,
    );
    for (const reg of allRegistrations) {
      // reg is the registration object itself, not {key, value}
      if (reg && reg.id) {
        await kv.del(`registration:${eventId}:${reg.user_id}`);
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Delete event error:", error);
    return c.json(
      { error: "Internal server error while deleting event" },
      500,
    );
  }
});

// Submit registration with custom form data
app.post(
  "/make-server-a3c77138/events/:id/register-with-form",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const eventId = c.req.param("id");
      const event = await kv.get(`event:${eventId}`);

      if (!event) {
        return c.json({ error: "Event not found" }, 404);
      }

      // Check if already registered
      const registrationKey = `registration:${eventId}:${user.id}`;
      const existingRegistration =
        await kv.get(registrationKey);

      if (existingRegistration) {
        return c.json(
          { error: "Already registered for this event" },
          400,
        );
      }

      const { formData } = await c.req.json();

      // Get user profile for notification
      const userProfile = await kv.get(`user:${user.id}`);

      // Create registration with form data
      const registration = {
        id: crypto.randomUUID(),
        event_id: eventId,
        user_id: user.id,
        user_name: userProfile?.name || "Unknown User",
        user_email: userProfile?.email || "",
        form_data: formData,
        registered_at: new Date().toISOString(),
      };

      await kv.set(registrationKey, registration);

      // Update participant count
      event.participant_count =
        (event.participant_count || 0) + 1;
      await kv.set(`event:${eventId}`, event);

      // Add to user's registered events
      const userRegistrations =
        (await kv.get(`user_registrations:${user.id}`)) || [];
      userRegistrations.push(eventId);
      await kv.set(
        `user_registrations:${user.id}`,
        userRegistrations,
      );

      // Create notification for event organizer
      const notificationId = crypto.randomUUID();
      const notification = {
        id: notificationId,
        organizer_id: event.organizer_id,
        event_id: eventId,
        event_title: event.title,
        user_id: user.id,
        user_name: userProfile?.name || "Unknown User",
        user_email: userProfile?.email || "",
        registered_at: new Date().toISOString(),
        read: false,
      };
      await kv.set(
        `notification:${event.organizer_id}:${notificationId}`,
        notification,
      );

      return c.json({ success: true, registration });
    } catch (error) {
      console.error("Register with form error:", error);
      return c.json(
        {
          error:
            "Internal server error while registering for event",
        },
        500,
      );
    }
  },
);

// Debug endpoint - Check all events in database
app.get("/make-server-a3c77138/debug/all-events", async (c) => {
  try {
    const allEvents = await kv.getByPrefix("event:");
    // NOTE: getByPrefix returns array of values only, not {key, value} pairs
    const eventsList = allEvents.map((event) => ({
      hasValue: !!event,
      valueType: typeof event,
      isNull: event === null,
      isUndefined: event === undefined,
      id: event?.id,
      title: event?.title,
      status: event?.status,
      organizer_id: event?.organizer_id,
      created_at: event?.created_at,
      fullEvent: event, // Show full event object
    }));

    return c.json({
      success: true,
      total: allEvents.length,
      events: eventsList,
      rawCount: allEvents.length,
    });
  } catch (error) {
    console.error("Debug error:", error);
    return c.json(
      { error: "Debug error: " + error.message },
      500,
    );
  }
});

// Clean corrupted events endpoint
app.post(
  "/make-server-a3c77138/debug/clean-corrupted",
  async (c) => {
    try {
      const allEvents = await kv.getByPrefix("event:");
      // NOTE: getByPrefix returns array of values only
      let deletedCount = 0;
      let keptCount = 0;

      for (const event of allEvents) {
        // If value is null, undefined, or doesn't have required fields, delete it
        if (!event || !event.id || !event.title) {
          if (event?.id) {
            await kv.del(`event:${event.id}`);
            deletedCount++;
            console.log(
              `Deleted corrupted event: event:${event.id}`,
            );
          } else {
            // Can't delete if we don't have the ID
            console.log(
              `Found corrupted event without ID, cannot delete`,
            );
          }
        } else {
          keptCount++;
        }
      }

      return c.json({
        success: true,
        message: `Cleaned up ${deletedCount} corrupted events, kept ${keptCount} valid events`,
        deletedCount,
        keptCount,
      });
    } catch (error) {
      console.error("Clean error:", error);
      return c.json(
        { error: "Clean error: " + error.message },
        500,
      );
    }
  },
);

// Migration endpoint - Publish all draft events
app.post(
  "/make-server-a3c77138/migrate-publish-events",
  async (c) => {
    try {
      const allEvents = await kv.getByPrefix("event:");
      // NOTE: getByPrefix returns array of values only
      let updatedCount = 0;
      let draftEvents = [];

      const DEFAULT_FIELDS = [
        {
          id: "name",
          type: "text",
          label: "Name",
          required: true,
        },
        {
          id: "surname",
          type: "text",
          label: "Surname",
          required: true,
        },
        {
          id: "phone",
          type: "phone",
          label: "Phone Number",
          required: true,
        },
        {
          id: "email",
          type: "email",
          label: "Email",
          required: true,
        },
      ];

      console.log(
        `Found ${allEvents.length} total events in database`,
      );

      for (const event of allEvents) {
        if (event && event.status === "draft") {
          draftEvents.push({
            id: event.id,
            title: event.title,
          });
          event.status = "published";
          // Add default registration fields if missing
          if (
            !event.registration_fields ||
            event.registration_fields.length === 0
          ) {
            event.registration_fields = DEFAULT_FIELDS;
          }
          await kv.set(`event:${event.id}`, event);
          updatedCount++;
          console.log(
            `Published event: ${event.id} - ${event.title}`,
          );
        }
      }

      console.log(`Published ${updatedCount} draft events`);

      return c.json({
        success: true,
        message: `Successfully published ${updatedCount} draft events`,
        updatedCount,
        draftEvents,
        totalEvents: allEvents.length,
      });
    } catch (error) {
      console.error("Migration error:", error);
      return c.json(
        {
          error:
            "Internal server error during migration: " +
            error.message,
        },
        500,
      );
    }
  },
);

// Get notifications for current user (organizer)
app.get("/make-server-a3c77138/notifications", async (c) => {
  try {
    console.log("Notifications endpoint hit");
    const authHeader = c.req.header("Authorization");
    console.log(
      "Authorization header:",
      authHeader ? "present" : "missing",
    );

    const accessToken = authHeader?.split(" ")[1];

    if (
      !accessToken ||
      accessToken === "undefined" ||
      accessToken === "null"
    ) {
      console.log("No valid access token provided");
      return c.json(
        {
          error: "Unauthorized",
          details: "No access token provided",
        },
        401,
      );
    }

    console.log(
      "Getting user for notifications with token length:",
      accessToken.length,
    );

    let user;
    try {
      const { data, error: authError } =
        await supabase.auth.getUser(accessToken);

      if (authError) {
        console.error(
          "Auth error in notifications:",
          authError,
        );
        // Check if it's a token expiry issue
        if (
          authError.message?.includes("expired") ||
          authError.message?.includes("invalid") ||
          authError.status === 401
        ) {
          return c.json(
            {
              error: "Unauthorized",
              details: "Token expired or invalid",
              code: "TOKEN_EXPIRED",
            },
            401,
          );
        }
        return c.json(
          {
            error: "Unauthorized",
            details: authError?.message || "Invalid token",
          },
          401,
        );
      }

      if (!data?.user) {
        console.error("No user data in auth response");
        return c.json(
          { error: "Unauthorized", details: "Invalid token" },
          401,
        );
      }

      user = data.user;
    } catch (authException) {
      console.error(
        "Auth exception in notifications:",
        authException,
      );
      return c.json(
        {
          error: "Unauthorized",
          details: "Token validation failed",
          code: "TOKEN_VALIDATION_FAILED",
        },
        401,
      );
    }

    console.log("Fetching notifications for user:", user.id);
    // Get all notifications for this user
    const allNotifications = await kv.getByPrefix(
      `notification:${user.id}:`,
    );
    console.log(
      "Raw notifications count:",
      allNotifications.length,
    );

    // Filter and sort notifications
    const notifications = allNotifications
      .filter((n) => n !== null && n !== undefined)
      .sort(
        (a, b) =>
          new Date(b.registered_at).getTime() -
          new Date(a.registered_at).getTime(),
      );

    console.log(
      "Filtered notifications count:",
      notifications.length,
    );
    return c.json({ success: true, notifications });
  } catch (error) {
    console.error("Get notifications error:", error);
    return c.json(
      {
        error:
          "Internal server error while fetching notifications",
      },
      500,
    );
  }
});

// Mark notification as read
app.post(
  "/make-server-a3c77138/notifications/:id/read",
  async (c) => {
    try {
      const authHeader = c.req.header("Authorization");
      const accessToken = authHeader?.split(" ")[1];

      if (
        !accessToken ||
        accessToken === "undefined" ||
        accessToken === "null"
      ) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      let user;
      try {
        const { data, error: authError } =
          await supabase.auth.getUser(accessToken);

        if (authError || !data?.user) {
          console.error(
            "Auth error in mark notification read:",
            authError,
          );
          return c.json(
            {
              error: "Unauthorized",
              details: authError?.message || "Invalid token",
            },
            401,
          );
        }

        user = data.user;
      } catch (authException) {
        console.error(
          "Auth exception in mark notification read:",
          authException,
        );
        return c.json(
          {
            error: "Unauthorized",
            details: "Token validation failed",
          },
          401,
        );
      }

      const notificationId = c.req.param("id");
      const notificationKey = `notification:${user.id}:${notificationId}`;
      const notification = await kv.get(notificationKey);

      if (!notification) {
        return c.json({ error: "Notification not found" }, 404);
      }

      notification.read = true;
      await kv.set(notificationKey, notification);

      return c.json({ success: true });
    } catch (error) {
      console.error("Mark notification as read error:", error);
      return c.json(
        {
          error:
            "Internal server error while marking notification as read",
        },
        500,
      );
    }
  },
);

// Mark all notifications as read
app.post(
  "/make-server-a3c77138/notifications/read-all",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      // Get all notifications for this user
      const allNotifications = await kv.getByPrefix(
        `notification:${user.id}:`,
      );

      // Mark all as read
      await Promise.all(
        allNotifications
          .filter(
            (n) => n !== null && n !== undefined && !n.read,
          )
          .map(async (n) => {
            n.read = true;
            await kv.set(`notification:${user.id}:${n.id}`, n);
          }),
      );

      return c.json({ success: true });
    } catch (error) {
      console.error(
        "Mark all notifications as read error:",
        error,
      );
      return c.json(
        {
          error:
            "Internal server error while marking all notifications as read",
        },
        500,
      );
    }
  },
);

// Update user profile
app.put("/make-server-a3c77138/profile", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);

    if (!userProfile) {
      return c.json({ error: "User profile not found" }, 404);
    }

    const { profile_image_url } = await c.req.json();

    // Update profile with new image URL
    const updatedProfile = {
      ...userProfile,
      profile_image_url:
        profile_image_url || userProfile.profile_image_url,
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ success: true, user: updatedProfile });
  } catch (error) {
    console.error("Update profile error:", error);
    return c.json(
      { error: "Internal server error while updating profile" },
      500,
    );
  }
});

// Update user role (for OAuth users after sign up)
app.post("/make-server-a3c77138/update-role", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);

    if (!userProfile) {
      return c.json({ error: "User profile not found" }, 404);
    }

    const { role } = await c.req.json();

    if (role !== "event_maker" && role !== "participant") {
      return c.json(
        {
          error:
            'Invalid role. Must be "event_maker" or "participant"',
        },
        400,
      );
    }

    // Update profile with role
    const updatedProfile = {
      ...userProfile,
      role: role,
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    console.log(`Updated role for user ${user.id} to ${role}`);
    return c.json({ success: true, user: updatedProfile });
  } catch (error) {
    console.error("Update role error:", error);
    return c.json(
      { error: "Internal server error while updating role" },
      500,
    );
  }
});

// Upload profile image
app.post(
  "/make-server-a3c77138/profile/upload-image",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      // Ensure profile images bucket exists
      const bucketName = "make-a3c77138-profile-images";
      const { data: buckets } =
        await supabase.storage.listBuckets();
      const bucketExists = buckets?.some(
        (bucket) => bucket.name === bucketName,
      );

      if (!bucketExists) {
        await supabase.storage.createBucket(bucketName, {
          public: true,
          fileSizeLimit: 5242880, // 5MB
        });
      }

      const formData = await c.req.formData();
      const file = formData.get("file");

      if (!file || typeof file === "string") {
        return c.json({ error: "No file provided" }, 400);
      }

      // Generate unique filename
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;

      // Convert file to buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } =
        await supabase.storage
          .from(bucketName)
          .upload(fileName, buffer, {
            contentType: file.type,
            upsert: true,
          });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        return c.json({ error: "Failed to upload image" }, 500);
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage
        .from(bucketName)
        .getPublicUrl(fileName);

      // Update user profile with new image URL
      const userProfile = await kv.get(`user:${user.id}`);
      if (userProfile) {
        userProfile.profile_image_url = publicUrl;
        await kv.set(`user:${user.id}`, userProfile);
      }

      return c.json({
        success: true,
        imageUrl: publicUrl,
        user: userProfile,
      });
    } catch (error) {
      console.error("Upload profile image error:", error);
      return c.json(
        {
          error: "Internal server error while uploading image",
        },
        500,
      );
    }
  },
);

// Delete account
app.delete(
  "/make-server-a3c77138/delete-account",
  async (c) => {
    try {
      const accessToken = c.req
        .header("Authorization")
        ?.split(" ")[1];

      if (!accessToken) {
        return c.json(
          { error: "No access token provided" },
          401,
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(accessToken);

      if (authError || !user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      console.log(
        `Starting account deletion for user: ${user.id}`,
      );

      // Get user profile to check role
      const userProfile = await kv.get(`user:${user.id}`);

      if (!userProfile) {
        return c.json({ error: "User profile not found" }, 404);
      }

      // If event maker, delete all their events
      if (userProfile.role === "event_maker") {
        const userEvents =
          (await kv.get(`user_events:${user.id}`)) || [];
        console.log(
          `Deleting ${userEvents.length} events for event maker`,
        );

        for (const eventId of userEvents) {
          const event = await kv.get(`event:${eventId}`);
          if (event) {
            // Delete all registrations for this event
            const allRegistrations = await kv.getByPrefix(
              `registration:${eventId}:`,
            );
            for (const reg of allRegistrations) {
              if (reg && reg.user_id) {
                await kv.del(
                  `registration:${eventId}:${reg.user_id}`,
                );

                // Remove from participant's registered events
                const participantRegistrations =
                  (await kv.get(
                    `user_registrations:${reg.user_id}`,
                  )) || [];
                const updatedParticipantRegistrations =
                  participantRegistrations.filter(
                    (id: string) => id !== eventId,
                  );
                await kv.set(
                  `user_registrations:${reg.user_id}`,
                  updatedParticipantRegistrations,
                );
              }
            }

            // Delete the event itself
            await kv.del(`event:${eventId}`);
          }
        }

        // Delete user's events list
        await kv.del(`user_events:${user.id}`);

        // Delete all notifications for this user (as organizer)
        const notifications = await kv.getByPrefix(
          `notification:${user.id}:`,
        );
        for (const notification of notifications) {
          if (notification && notification.id) {
            await kv.del(
              `notification:${user.id}:${notification.id}`,
            );
          }
        }
      }

      // If participant, remove all their registrations
      if (userProfile.role === "participant") {
        const userRegistrations =
          (await kv.get(`user_registrations:${user.id}`)) || [];
        console.log(
          `Removing ${userRegistrations.length} registrations for participant`,
        );

        for (const eventId of userRegistrations) {
          // Delete registration
          await kv.del(`registration:${eventId}:${user.id}`);

          // Update event participant count
          const event = await kv.get(`event:${eventId}`);
          if (event) {
            event.participant_count = Math.max(
              0,
              (event.participant_count || 1) - 1,
            );
            await kv.set(`event:${eventId}`, event);
          }
        }

        // Delete user's registrations list
        await kv.del(`user_registrations:${user.id}`);
      }

      // Delete user profile from KV store
      await kv.del(`user:${user.id}`);

      // Delete user from Supabase Auth
      const { error: deleteAuthError } =
        await supabase.auth.admin.deleteUser(user.id);

      if (deleteAuthError) {
        console.error(
          "Error deleting user from auth:",
          deleteAuthError,
        );
        // Continue anyway since we've already deleted the data
      }

      console.log(
        `Successfully deleted account for user: ${user.id}`,
      );
      return c.json({
        success: true,
        message: "Account deleted successfully",
      });
    } catch (error) {
      console.error("Delete account error:", error);
      return c.json(
        {
          error: "Internal server error while deleting account",
        },
        500,
      );
    }
  },
);

Deno.serve(app.fetch);