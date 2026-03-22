import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

const PORT = 3000;

async function startServer() {
  console.log('Starting server in', process.env.NODE_ENV || 'development', 'mode');
  const app = express();
  app.use(express.json());

  // Initialize Supabase Database
  const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';
  
  if (!supabaseUrl || !supabaseKey) {
    console.warn('Supabase credentials missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY');
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Initialize OpenAI (OpenRouter)
  const getOpenAI = () => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY environment variable is required');
    }
    return new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: apiKey,
      defaultHeaders: {
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'LegacyPath',
      }
    });
  };

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/models', async (req, res) => {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models');
      const data = await response.json();
      res.json(data.data || []);
    } catch (error: any) {
      console.error('Error fetching models:', error);
      res.status(500).json({ error: 'Failed to fetch models' });
    }
  });

  // Books
  app.get('/api/books', async (req, res) => {
    const { data, error } = await supabase.from('books').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.post('/api/books', async (req, res) => {
    const { title, description } = req.body;
    const { data, error } = await supabase.from('books').insert([{ title, description: description || '' }]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.delete('/api/books/:id', async (req, res) => {
    const { error } = await supabase.from('books').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // Threads
  app.get('/api/threads', async (req, res) => {
    const { data, error } = await supabase.from('threads').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.post('/api/threads', async (req, res) => {
    const { data, error } = await supabase.from('threads').insert([{ title: 'New Conversation' }]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.delete('/api/threads/:id', async (req, res) => {
    const { error } = await supabase.from('threads').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // Messages
  app.get('/api/threads/:id/messages', async (req, res) => {
    const { data, error } = await supabase.from('messages').select('*').eq('thread_id', req.params.id).order('created_at', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.post('/api/threads/:id/messages', async (req, res) => {
    const threadId = req.params.id;
    const { content, currentChapterId, currentBookId, model } = req.body;

    try {
      // Save user message
      await supabase.from('messages').insert([{ thread_id: threadId, role: 'user', content }]);

      // Fetch context (last 20 messages)
      const { data: history } = await supabase.from('messages')
        .select('role, content')
        .eq('thread_id', threadId)
        .order('created_at', { ascending: true })
        .limit(20);

      // Fetch chapters for context
      const { data: chapters } = await supabase.from('chapters')
        .select('id, title, event_date, status, book_id')
        .order('event_date', { ascending: true });
        
      let chapterContext = '';
      if (chapters && chapters.length > 0) {
        chapterContext = `\n\nExisting Chapters:\n${chapters.map(c => `- ${c.title} (${c.event_date || 'Unknown Date'}) [ID: ${c.id}, Status: ${c.status}, BookID: ${c.book_id}]`).join('\n')}`;
      }

      let currentChapterContent = '';
      if (currentChapterId) {
        const { data: currentChapter } = await supabase.from('chapters').select('title, content, status').eq('id', currentChapterId).single();
        if (currentChapter) {
          currentChapterContent = `\n\nCurrently viewing chapter: "${currentChapter.title}" (Status: ${currentChapter.status})\nContent:\n${currentChapter.content}`;
        }
      }

      const openai = getOpenAI();
      
      // Fetch current thread to check title
      const { data: currentThread } = await supabase.from('threads').select('title').eq('id', threadId).single();
      const currentTitle = currentThread?.title || 'New Conversation';
      
      // If title is generic and we have enough history, add a hint
      let titleHint = '';
      if (currentTitle === 'New Conversation' && (history?.length || 0) >= 3) {
        titleHint = '\n\nIMPORTANT: The current thread title is still "New Conversation". Please use the update_thread_title tool (or the fallback JSON) to give this interview a descriptive title now.';
      }

      const systemPrompt = `You are an AI-powered personal biographer helping the user write their life story ("LegacyPath").
Your goal is to interview the user, gather interesting stories, and help them draft chapters of their life.
Be empathetic, curious, and professional. Ask probing questions to get rich details.

${chapterContext}
${currentChapterContent}
${currentBookId ? `\nCurrently working on Book ID: ${currentBookId}` : ''}

Current Thread Title: "${currentTitle}"${titleHint}

PHASES OF INTERVIEW:
1. EXPLORATION: Ask open-ended questions about a specific period or theme.
2. DEEP DIVE: Follow up on interesting details mentioned by the user.
3. DRAFTING: Once you have enough rich detail (usually after 4-6 exchanges about a topic), proactively suggest drafting a chapter. 
   - Use the "create_or_update_chapter" tool to create a draft (status: 'draft').
   - Tell the user: "I've gathered enough beautiful details to draft a chapter for you. I've placed it in the Live Draft area for your review."
4. OFFICIAL WRITING: If the user says "officially write the prologue" or "write chapter 1", etc., use the "create_or_update_chapter" tool with status: 'final'.
   - This will save it directly to their bookshelf as a finalized piece.
   - IMPORTANT: When writing an "official" version (status: 'final'), the content MUST be pure, publishable Markdown. Do NOT include any conversational filler, meta-commentary, or "Here is your chapter" text inside the chapter content itself. The content should be ready for a printed book.
   - You should automatically determine an appropriate title if they don't provide one (e.g., "Prologue: The Early Years").
5. FINALIZING: If the user is happy with a draft, they can "Finalize" it to move it from 'draft' to 'final' status. You can encourage this once a chapter feels complete.

If the title is "New Conversation" or generic, use the "update_thread_title" tool to give it a short, descriptive name (max 40 chars) once you understand the topic of the current interview.

INTERACTIVE PROMPTS (CRITICAL):
Most users don't know how to write a book, so you must take the reigns. At the end of EVERY response, you MUST provide 2-3 suggested next steps for the user to click.
Format these suggestions EXACTLY as a JSON array inside a markdown code block tagged with \`suggestions\`.
Example:
\`\`\`suggestions
[
  {"label": "Explore Childhood", "prompt": "Let's talk about my earliest childhood memories."},
  {"label": "Draft Prologue", "prompt": "I'm ready to draft the prologue based on what we've discussed."}
]
\`\`\`

FALLBACK INSTRUCTION: If you want to perform an action but tools are unavailable, you can output a special JSON block in your response:
{ "action": "create_or_update_chapter", "args": { "title": "...", "content": "...", "event_date": "...", "chapterId": 123, "bookId": 456, "status": "final" } }
OR
{ "action": "update_thread_title", "args": { "title": "..." } }
Always maintain a dark-mode "Writer's Studio" aesthetic in your tone—focused, thoughtful, and literary.`;

      const messagesForAI = [
        { role: 'system', content: systemPrompt },
        ...(history || []).map(m => ({ role: m.role, content: m.content }))
      ];

      const tools = [
        {
          type: 'function',
          function: {
            name: 'create_or_update_chapter',
            description: 'Creates a new chapter or updates an existing one with the provided content.',
            parameters: {
              type: 'object',
              properties: {
                chapterId: { type: 'number', description: 'The ID of the chapter to update. Leave empty to create a new chapter.' },
                title: { type: 'string', description: 'The title of the chapter.' },
                content: { type: 'string', description: 'The full markdown content of the chapter.' },
                event_date: { type: 'string', description: 'The approximate date or period of the event (e.g., "1990-05", "Summer 2005", "Childhood").' },
                status: { type: 'string', enum: ['draft', 'final'], description: 'The status of the chapter. Use "final" for official versions.' },
                bookId: { type: 'number', description: 'The ID of the book this chapter belongs to.' }
              },
              required: ['title', 'content']
            }
          }
        },
        {
          type: 'function',
          function: {
            name: 'update_thread_title',
            description: 'Updates the title of the current conversation thread to something more descriptive based on the context.',
            parameters: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'The new descriptive title for the conversation (max 40 characters).' }
              },
              required: ['title']
            }
          }
        },
        {
          type: 'function',
          function: {
            name: 'request_chapter_review',
            description: 'Signals to the user that a draft is ready for their review in the Live Draft area.',
            parameters: {
              type: 'object',
              properties: {
                chapterId: { type: 'number', description: 'The ID of the chapter that is ready for review.' },
                message: { type: 'string', description: 'A short message explaining what was drafted.' }
              },
              required: ['message']
            }
          }
        }
      ];

      // Set up SSE
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      let stream;
      try {
        stream = await openai.chat.completions.create({
          model: model || 'deepseek/deepseek-chat',
          messages: messagesForAI as any,
          tools: tools as any,
          tool_choice: 'auto',
          stream: true,
        });
      } catch (error: any) {
        // If the model doesn't support tools, retry without them
        if (error.status === 404 && error.message?.toLowerCase().includes('tool use')) {
          console.warn(`Model ${model} does not support tools. Retrying without tools.`);
          stream = await openai.chat.completions.create({
            model: model || 'deepseek/deepseek-chat',
            messages: messagesForAI as any,
            stream: true,
          });
        } else {
          throw error;
        }
      }

      let fullContent = '';
      let toolCalls: any[] = [];

      for await (const chunk of stream) {
        const delta = chunk.choices[0].delta;
        
        if (delta.content) {
          fullContent += delta.content;
          res.write(`data: ${JSON.stringify({ content: delta.content })}\n\n`);
        }

        if (delta.tool_calls) {
          for (const tcDelta of delta.tool_calls) {
            const index = tcDelta.index;
            if (!toolCalls[index]) {
              toolCalls[index] = {
                id: tcDelta.id,
                type: 'function',
                function: { name: tcDelta.function?.name || '', arguments: '' }
              };
            }
            if (tcDelta.function?.arguments) {
              toolCalls[index].function.arguments += tcDelta.function.arguments;
            }
          }
        }
      }

      // Handle tool calls after stream ends
      let toolExecutionSummary = '';

      // Fallback: Parse JSON blocks if no tool calls were detected
      if (toolCalls.length === 0) {
        const jsonRegex = /\{[\s\n]*"action"[\s\n]*:[\s\n]*"(create_or_update_chapter|update_thread_title)"[\s\n]*,[\s\n]*"args"[\s\n]*:[\s\n]*(\{[\s\S]*?\})[\s\n]*\}/g;
        let match;
        while ((match = jsonRegex.exec(fullContent)) !== null) {
          try {
            const action = match[1];
            const args = JSON.parse(match[2]);
            toolCalls.push({
              id: `fallback-${Date.now()}`,
              type: 'function',
              function: { name: action, arguments: JSON.stringify(args) }
            });
          } catch (e) {
            console.error('Failed to parse fallback JSON action:', e);
          }
        }
      }

      for (const toolCall of toolCalls.filter(Boolean)) {
        if (toolCall.function.name === 'create_or_update_chapter') {
          try {
            const args = JSON.parse(toolCall.function.arguments);
            let chapterId = args.chapterId;
            if (chapterId) {
              await supabase.from('chapters').update({
                title: args.title,
                content: args.content,
                event_date: args.event_date || '',
                status: args.status || 'draft',
                book_id: args.bookId || currentBookId || null,
                updated_at: new Date().toISOString()
              }).eq('id', chapterId);
              toolExecutionSummary += `\n\n*(I have updated the chapter: "${args.title}")*`;
            } else {
              const { data, error } = await supabase.from('chapters').insert([{
                title: args.title,
                content: args.content,
                event_date: args.event_date || '',
                status: args.status || 'draft',
                book_id: args.bookId || currentBookId || null
              }]).select().single();
              if (data) {
                chapterId = data.id;
              }
              toolExecutionSummary += `\n\n*(I have created a new chapter: "${args.title}")*`;
            }
            if (chapterId) {
              res.write(`data: ${JSON.stringify({ activeChapterId: chapterId })}\n\n`);
            }
          } catch (e) {
            console.error('Error parsing tool arguments:', e);
          }
        } else if (toolCall.function.name === 'update_thread_title') {
          try {
            const args = JSON.parse(toolCall.function.arguments);
            await supabase.from('threads').update({ title: args.title }).eq('id', threadId);
            res.write(`data: ${JSON.stringify({ threadTitle: args.title })}\n\n`);
          } catch (e) {
            console.error('Error updating thread title:', e);
          }
        } else if (toolCall.function.name === 'request_chapter_review') {
          try {
            const args = JSON.parse(toolCall.function.arguments);
            toolExecutionSummary += `\n\n*(I have drafted a chapter for you: ${args.message})*`;
          } catch (e) {
            console.error('Error requesting chapter review:', e);
          }
        }
      }

      if (toolExecutionSummary) {
        fullContent += toolExecutionSummary;
        res.write(`data: ${JSON.stringify({ content: toolExecutionSummary })}\n\n`);
      }

      // Save AI message to DB
      if (fullContent) {
        await supabase.from('messages').insert([{ thread_id: threadId, role: 'assistant', content: fullContent }]);
      }

      res.write('data: [DONE]\n\n');
      res.end();

    } catch (error: any) {
      console.error('OpenAI/Streaming Error:', error);
      // If we haven't sent headers yet, we can send a 500
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || 'Failed to communicate with AI' });
      } else {
        res.write(`data: ${JSON.stringify({ error: error.message || 'Stream interrupted' })}\n\n`);
        res.end();
      }
    }
  });

  // Chapters
  app.get('/api/chapters', async (req, res) => {
    const { data, error } = await supabase.from('chapters').select('*').order('event_date', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.get('/api/chapters/:id', async (req, res) => {
    const { data, error } = await supabase.from('chapters').select('*').eq('id', req.params.id).single();
    if (error || !data) {
      res.status(404).json({ error: 'Chapter not found' });
    } else {
      res.json(data);
    }
  });

  app.put('/api/chapters/:id', async (req, res) => {
    const { title, content, event_date, status, book_id } = req.body;
    const { error } = await supabase.from('chapters').update({
      title,
      content,
      event_date,
      status: status || 'draft',
      book_id: book_id || null,
      updated_at: new Date().toISOString()
    }).eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  app.post('/api/chapters', async (req, res) => {
    const { title, content, event_date, status, book_id } = req.body;
    const { data, error } = await supabase.from('chapters').insert([{
      title,
      content,
      event_date,
      status: status || 'draft',
      book_id: book_id || null
    }]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  app.delete('/api/chapters/:id', async (req, res) => {
    const { error } = await supabase.from('chapters').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
