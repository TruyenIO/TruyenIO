import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';

export class SensitiveWordService {
  async listWords() {
    const { data, error } = await supabase
      .from('sensitive_words')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async addWord(word: string, replacement = '***') {
    const { data, error } = await supabase
      .from('sensitive_words')
      .insert({ word, replacement })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateWord(id: string, word: string, replacement?: string) {
    const updates: Record<string, unknown> = {};
    if (word) updates.word = word;
    if (replacement !== undefined) updates.replacement = replacement;
    const { data, error } = await supabase
      .from('sensitive_words')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async removeWord(id: string) {
    const { error } = await supabase
      .from('sensitive_words')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async checkContent(text: string) {
    const { data: words, error } = await supabase
      .from('sensitive_words')
      .select('word, replacement')
      .eq('is_active', true);

    if (error) throw error;

    const matches: { word: string; replacement: string; positions: number[] }[] = [];
    for (const w of words || []) {
      const lower = text.toLowerCase();
      const target = w.word.toLowerCase();
      let idx = lower.indexOf(target);
      const positions: number[] = [];
      while (idx !== -1) {
        positions.push(idx);
        idx = lower.indexOf(target, idx + 1);
      }
      if (positions.length > 0) {
        matches.push({ word: w.word, replacement: w.replacement, positions });
      }
    }

    return matches;
  }
}
