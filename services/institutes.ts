import { supabase } from '@/lib/supabase/client';
import type { Institute, InstituteSettings } from '@/types/database';

export async function getInstitutes(): Promise<Institute[]> {
  const { data, error } = await supabase
    .from('institutes')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return data || [];
}

export async function getInstituteById(id: string): Promise<Institute | null> {
  const { data, error } = await supabase
    .from('institutes')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getInstituteSettings(instituteId: string): Promise<InstituteSettings | null> {
  const { data, error } = await supabase
    .from('institute_settings')
    .select('*')
    .eq('institute_id', instituteId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateInstituteSettings(
  instituteId: string,
  settings: Partial<Omit<InstituteSettings, 'id' | 'institute_id' | 'updated_at'>>
) {
  const { data: existing } = await supabase
    .from('institute_settings')
    .select('id')
    .eq('institute_id', instituteId)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('institute_settings')
      .update(settings)
      .eq('institute_id', instituteId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('institute_settings')
      .insert({
        institute_id: instituteId,
        ...settings,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export async function updateInstituteLogo(instituteId: string, logoUrl: string) {
  const { data, error } = await supabase
    .from('institutes')
    .update({ logo_url: logoUrl })
    .eq('id', instituteId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
