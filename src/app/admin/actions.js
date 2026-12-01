"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/server";
import { requireAdmin } from "../../lib/admin";
import { revalidateContent } from "../../lib/revalidate-content";

function getTable(kind) {
  if (kind === "project") return "projects";
  if (kind === "post") return "posts";
  if (kind === "job") return "jobs";
  throw new Error("Choose a valid content type.");
}

function getText(formData, name, maxLength) {
  const value = formData.get(name);
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw new Error(`${name} must be shorter than ${maxLength} characters.`);
  return trimmed;
}

function getList(formData, name) {
  return getText(formData, name, 2000)
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 40);
}

function getNumber(formData, name) {
  const value = getText(formData, name, 40);
  if (!value) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`${name} must be a non-negative number.`);
  }
  return number;
}

export async function signIn(formData) {
  const email = getText(formData, "email", 320);
  const password = formData.get("password");

  if (!email || typeof password !== "string" || !password) {
    redirect("/admin/login?error=missing");
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    if (/invalid api key/i.test(signInError.message)) {
      redirect("/admin/login?error=configuration");
    }
    redirect("/admin/login?error=invalid");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    await supabase.auth.signOut();
    throw new Error("Unable to verify the signed-in account.", { cause: userError });
  }
  if (!user) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=invalid");
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    await supabase.auth.signOut();
    throw new Error("Unable to verify admin access. Apply the Supabase migration first.", {
      cause: adminError,
    });
  }

  if (!adminRecord) {
    await supabase.auth.signOut();
    redirect("/admin/login?unauthorized=1");
  }

  redirect("/admin");
}

export async function signOut() {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error("Unable to sign out.", { cause: error });
  redirect("/admin/login");
}

export async function saveContent(formData) {
  const { supabase } = await requireAdmin();
  const kind = getText(formData, "kind", 20);
  const table = getTable(kind);
  const id = getText(formData, "id", 64);
  const title = getText(formData, "title", 180);
  const slug = getText(formData, "slug", 180);

  if (!title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Enter a title and a lowercase, hyphen-separated URL slug.");
  }

  const isPublished = formData.get("is_published") === "on";
  const seoTitle = getText(formData, "seo_title", 180) || null;
  const seoDescription = getText(formData, "seo_description", 320) || null;
  const payload = {
    title,
    slug,
    is_published: isPublished,
  };

  if (kind === "project") {
    Object.assign(payload, {
      seo_title: seoTitle,
      seo_description: seoDescription,
      summary: getText(formData, "summary", 500),
      description: getText(formData, "description", 50000),
      technologies: getList(formData, "tags"),
      image_url: getText(formData, "image_url", 2000) || null,
      video_url: getText(formData, "video_url", 2000) || null,
      project_url: getText(formData, "project_url", 2000) || null,
      source_url: getText(formData, "source_url", 2000) || null,
      is_featured: formData.get("is_featured") === "on",
    });
  } else if (kind === "post") {
    Object.assign(payload, {
      seo_title: seoTitle,
      seo_description: seoDescription,
      excerpt: getText(formData, "summary", 500),
      body: getText(formData, "description", 50000),
      tags: getList(formData, "tags"),
      cover_image_url: getText(formData, "image_url", 2000) || null,
      video_url: getText(formData, "video_url", 2000) || null,
      published_at: isPublished ? new Date().toISOString() : null,
    });
  } else {
    const isOpen = formData.get("is_open") === "on";
    const organizationName = getText(formData, "organization_name", 200);
    const shortDescription = getText(formData, "summary", 500);
    const applicationUrl = getText(formData, "application_url", 2000);
    const applicationEmail = getText(formData, "application_email", 200);

    if (isPublished && (!organizationName || !shortDescription || (!applicationUrl && !applicationEmail))) {
      throw new Error("Published jobs need an organization, a short description, and an application URL or email.");
    }

    Object.assign(payload, {
      status: isPublished ? (isOpen ? "PUBLISHED" : "CLOSED") : "DRAFT",
      is_open: isOpen,
      source: id ? undefined : "ADMIN",
      organization_name: organizationName || null,
      organization_type: getText(formData, "organization_type", 100) || null,
      job_category: getText(formData, "job_category", 100) || null,
      employment_type: getText(formData, "employment_type", 100) || null,
      work_mode: getText(formData, "work_mode", 100) || null,
      experience_min: getNumber(formData, "experience_min"),
      experience_max: getNumber(formData, "experience_max"),
      openings: getNumber(formData, "openings"),
      location_city: getText(formData, "location_city", 100) || null,
      location_state: getText(formData, "location_state", 100) || null,
      salary_min: getNumber(formData, "salary_min"),
      salary_max: getNumber(formData, "salary_max"),
      salary_disclosed: formData.get("salary_disclosed") === "on",
      is_featured: formData.get("is_featured") === "on",
      is_verified: formData.get("is_verified") === "on",
      application_url: applicationUrl || null,
      application_email: applicationEmail || null,
      application_deadline: getText(formData, "application_deadline", 40)
        ? new Date(getText(formData, "application_deadline", 40)).toISOString()
        : null,
      contact_name: getText(formData, "contact_name", 200) || null,
      contact_email: getText(formData, "contact_email", 200) || null,
      contact_phone: getText(formData, "contact_phone", 50) || null,
      short_description: shortDescription || null,
      description: getText(formData, "description", 50000) || null,
      skills: getList(formData, "tags"),
      organization_logo: getText(formData, "image_url", 2000) || null,
      metadata: {
        tags: getList(formData, "tags"),
        seo_title: seoTitle,
        seo_description: seoDescription,
      },
      published_at: isPublished ? new Date().toISOString() : null,
    });
    if (id) delete payload.source;
  }

  if (kind === "job" && id) {
    const { data: existing, error: existingError } = await supabase
      .from("jobs")
      .select("published_at,metadata")
      .eq("id", id)
      .single();

    if (existingError) throw new Error(`Unable to load the existing ${kind}.`, { cause: existingError });
    if (isPublished && existing.published_at) payload.published_at = existing.published_at;
    payload.metadata = { ...(existing.metadata || {}), ...payload.metadata };
  } else if (kind === "post" && id && isPublished) {
    const { data: existing, error: existingError } = await supabase
      .from("posts")
      .select("published_at")
      .eq("id", id)
      .single();

    if (existingError) throw new Error("Unable to load the existing post.", { cause: existingError });
    if (existing.published_at) payload.published_at = existing.published_at;
  }

  const result = id
    ? await supabase.from(table).update(payload).eq("id", id).select("id").single()
    : await supabase.from(table).insert(payload).select("id").single();

  if (result.error) {
    throw new Error(`Unable to save ${kind}: ${result.error.message}`, {
      cause: result.error,
    });
  }

  await revalidateContent(kind);
  redirect("/admin");
}

export async function deleteContent(formData) {
  const { supabase } = await requireAdmin();
  const kind = getText(formData, "kind", 20);
  const table = getTable(kind);
  const id = getText(formData, "id", 64);

  if (!id) throw new Error("The content item to delete is missing.");

  const { error } = await supabase.from(table).delete().eq("id", id).select("id").single();
  if (error) throw new Error(`Unable to delete ${kind}.`, { cause: error });

  await revalidateContent(kind);
  redirect("/admin");
}
