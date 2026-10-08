import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/service/setting-service', () => ({
	default: { query: vi.fn(async () => ({})) },
}));

import worker from '../src/index';

describe('attachment response storage', () => {
	it('serves private R2 objects through the existing attachment URL', async () => {
		const get = vi.fn(async () => ({
			body: 'attachment content',
			httpEtag: '"test-etag"',
			writeHttpMetadata(headers) {
				headers.set('content-type', 'text/plain');
				headers.set('content-disposition', 'attachment; filename="test.txt"');
			},
		}));
		const response = await worker.fetch(new Request('https://mail.example.com/attachments/test.txt'), { r2: { get } }, {});
		expect(response.status).toBe(200);
		expect(await response.text()).toBe('attachment content');
		expect(response.headers.get('content-type')).toBe('text/plain');
		expect(response.headers.get('content-disposition')).toContain('test.txt');
		expect(response.headers.get('etag')).toBe('"test-etag"');
		expect(get).toHaveBeenCalledWith('attachments/test.txt');
	});

	it('returns 404 for an attachment that does not exist', async () => {
		const response = await worker.fetch(new Request('https://mail.example.com/attachments/missing.txt'), { r2: { get: async () => null } }, {});
		expect(response.status).toBe(404);
	});

	it('preserves the existing KV attachment response', async () => {
		const response = await worker.fetch(new Request('https://mail.example.com/static/test.png'), {
			kv: { getWithMetadata: async () => ({ value: new Uint8Array([1, 2, 3]), metadata: { contentType: 'image/png' } }) },
		}, {});
		expect(response.status).toBe(200);
		expect(response.headers.get('content-type')).toBe('image/png');
		expect(new Uint8Array(await response.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]));
	});

	it('continues serving the mailbox website from the assets binding', async () => {
		const response = await worker.fetch(new Request('https://mail.example.com/login'), {
			assets: { fetch: async () => new Response('<html>mailbox</html>', { headers: { 'content-type': 'text/html' } }) },
		}, {});
		expect(await response.text()).toBe('<html>mailbox</html>');
	});
});
