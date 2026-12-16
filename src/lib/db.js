import { supabase } from './supabase';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
  }
  return supabase;
}

// --- Ideas CRUD ---

export async function fetchIdeas() {
  const client = requireClient();
  const { data, error } = await client
    .from('ideas')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createIdea({ userId, title, description, platform, tags }) {
  const client = requireClient();
  const { data, error } = await client
    .from('ideas')
    .insert([{ user_id: userId, title, description, platform, tags }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateIdea(id, updates) {
  const client = requireClient();
  const { data, error } = await client
    .from('ideas')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteIdea(id) {
  const client = requireClient();
  const { error } = await client.from('ideas').delete().eq('id', id);
  if (error) throw error;
}

// --- Scheduled Posts CRUD ---

export async function fetchScheduledPosts() {
  const client = requireClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .select('*')
    .order('scheduled_for', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createScheduledPost({
  userId,
  title,
  platform,
  format,
  scheduledFor,
  status,
  notes,
}) {
  const client = requireClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .insert([
      {
        user_id: userId,
        title,
        platform,
        format,
        scheduled_for: scheduledFor,
        status: status || 'Scheduled',
        notes: notes || '',
      },
    ])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateScheduledPost(id, updates) {
  const client = requireClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteScheduledPost(id) {
  const client = requireClient();
  const { error } = await client.from('scheduled_posts').delete().eq('id', id);
  if (error) throw error;
}

// --- Generated Contents CRUD ---

export async function fetchGeneratedContents() {
  const client = requireClient();
  const { data, error } = await client
    .from('generated_contents')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchGeneratedByType(userId, type) {
  const client = requireClient();
  const { data, error } = await client
    .from('generated_contents')
    .select('*')
    .eq('user_id', userId)
    .eq('type', type)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchSavedScripts(userId) {
  return fetchGeneratedByType(userId, 'script');
}

export async function fetchSavedCaptions(userId) {
  return fetchGeneratedByType(userId, 'caption');
}

export async function fetchSavedRepurposes(userId) {
  return fetchGeneratedByType(userId, 'repurpose');
}

export async function createGeneratedContent({
  userId,
  type = 'script',
  topic,
  platform = 'Instagram',
  tone = 'Engaging',
  audience = 'Creators',
  content = {},
}) {
  const client = requireClient();
  const { data, error } = await client
    .from('generated_contents')
    .insert([
      {
        user_id: userId,
        type,
        topic,
        platform,
        tone,
        audience,
        content,
      },
    ])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateGeneratedContent(id, updates) {
  const client = requireClient();
  const { data, error } = await client
    .from('generated_contents')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteGeneratedContent(id) {
  const client = requireClient();
  const { error } = await client.from('generated_contents').delete().eq('id', id);
  if (error) throw error;
}

// --- Dashboard Summary ---

export async function fetchDashboardSummary() {
  const [ideas, posts, generated] = await Promise.all([
    fetchIdeas(),
    fetchScheduledPosts(),
    fetchGeneratedContents(),
  ]);
  return { ideas, posts, generated };
}
