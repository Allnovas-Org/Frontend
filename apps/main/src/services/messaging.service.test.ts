import assert from 'node:assert/strict';
import test from 'node:test';
import { api } from '../lib/axios';
import { getAttachment, listAttachments, listMessages, sendMessage } from './messaging.service';

const message = (id: string) => ({
  id, sender_id: 'sender', sender_username: 'sender', body: id,
  created_at: '2024-01-01T00:00:00Z', read_at: null,
});

test('latest message pagination uses the oldest returned message as cursor', async (t) => {
  const get = t.mock.method(api, 'get', async () => ({
    data: {
      count: 3, next: 'next', previous: null, order: 'latest',
      results: [message('newest'), message('older')],
    },
  }));
  const page = await listMessages('conversation');
  assert.deepEqual(page.messages.map((item) => item.id), ['newest', 'older']);
  assert.equal(page.olderCursor, 'older');
  assert.equal(get.mock.calls[0].arguments[1]?.params.order, 'latest');
});

test('legacy pagination begins on the last page and loads older pages', async (t) => {
  const pages = [
    { count: 51, next: 'next', previous: null, results: [message('first')] },
    { count: 51, next: null, previous: 'previous', results: [message('last')] },
    { count: 51, next: 'next', previous: null, results: [message('first')] },
  ];
  const get = t.mock.method(api, 'get', async () => ({ data: pages.shift() }));
  const latest = await listMessages('conversation');
  assert.equal(latest.messages[0].id, 'last');
  assert.equal(latest.olderCursor, 'page:1');
  assert.equal(get.mock.calls[1].arguments[1]?.params.page, 2);
  const older = await listMessages('conversation', latest.olderCursor);
  assert.equal(older.messages[0].id, 'first');
  assert.equal(older.olderCursor, null);
});

test('message upload sends all files with an idempotency key and cancellation', async (t) => {
  const post = t.mock.method(api, 'post', async () => ({ data: message('sent') }));
  const signal = new AbortController().signal;
  const file = new File(['notes'], 'notes.txt', { type: 'text/plain' });
  const voice = new File(['voice'], 'voice.webm', { type: 'audio/webm' });
  await sendMessage('conversation', '', [{ file, voice: false }, { file: voice, voice: true }], 'client-id', signal, () => {});
  const [url, form, options] = post.mock.calls[0].arguments;
  assert.equal(url, '/messages/conversations/conversation/messages/');
  assert.equal(form.get('client_message_id'), 'client-id');
  assert.equal(form.get('body'), '');
  assert.equal(form.get('attachments').name, 'notes.txt');
  assert.equal(form.get('voice_files').name, 'voice.webm');
  assert.equal(options.signal, signal);
});

test('attachment listing and downloads use conversation-scoped authenticated API paths', async (t) => {
  const get = t.mock.method(api, 'get', async () => ({ data: { results: [], count: 0, next: null, previous: null } }));
  await listAttachments('conversation', 2);
  await getAttachment('conversation', 'attachment', true);
  await getAttachment('conversation', 'attachment', false);
  assert.equal(get.mock.calls[0].arguments[1]?.params.page, 2);
  assert.equal(get.mock.calls[1].arguments[0], '/messages/conversations/conversation/attachments/attachment/preview/');
  assert.equal(get.mock.calls[2].arguments[0], '/messages/conversations/conversation/attachments/attachment/download/');
  assert.equal(get.mock.calls[2].arguments[1]?.responseType, 'blob');
});

test('text messages do not expose attachment upload progress', async (t) => {
  const post = t.mock.method(api, 'post', async () => ({
    data: message('sent-text')
  }));

  const signal = new AbortController().signal;
  let progressCalls = 0;

  await sendMessage(
    'conversation',
    'Hello',
    [],
    'text-message-id',
    signal,
    () => { progressCalls += 1; }
  );

  const [url, payload, options] = post.mock.calls[0].arguments;

  assert.equal(url, '/messages/conversations/conversation/messages/');
  assert.equal(payload.get('body'), 'Hello');
  assert.equal(payload.get('client_message_id'), 'text-message-id');
  assert.equal(options.timeout, 20000);
  assert.equal(options.onUploadProgress, undefined);
  assert.equal(options.signal, signal);
  assert.equal(progressCalls, 0);
});
