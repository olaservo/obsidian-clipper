import { describe, test, expect } from 'vitest';
import { paragraph_link } from './paragraph_link';

const url = 'https://example.com/post';
const para = 'One two three four five six seven eight nine ten eleven twelve.';

describe('paragraph_link filter', () => {
	test('appends a fragment link to each long paragraph', () => {
		const result = paragraph_link(`${para}\n\n${para}`, url);
		const links = result.match(/\[source\]\(https:\/\/example\.com\/post#:~:text=/g) || [];
		expect(links.length).toBe(2);
		expect(result).toContain('#:~:text=One%20two%20three%20four%20five,eight%20nine%20ten%20eleven%20twelve.');
	});

	test('uses custom link text', () => {
		const result = paragraph_link(para, `"src":${url}`);
		expect(result).toContain('[src](');
	});

	test('skips short paragraphs, headings, images, tables, code, and quotes', () => {
		const input = ['# Heading words words words words words words words', 'Too short.', '![alt](img.png)', '| a | b | c | d | e | f | g | h | i |', '```\ncode one two three four five six seven eight\n```', '> quoted one two three four five six seven eight nine'].join('\n\n');
		expect(paragraph_link(input, url)).toBe(input);
	});

	test('does not link inside multi-block code fences', () => {
		const input = ['```', 'line one two three four five six seven eight nine', 'line one two three four five six seven eight nine', '```'].join('\n\n');
		expect(paragraph_link(input, url)).toBe(input);
	});

	test('strips markdown before building the fragment', () => {
		const result = paragraph_link('**One** [two](x) three four five six seven eight nine ten eleven twelve', url);
		expect(result).toContain('text=One%20two%20three%20four%20five,');
	});

	test('links each list item', () => {
		const input = ['- alpha two three four five six seven eight nine', '- short item', '1. one two three four five six seven eight nine ten'].join('\n');
		const result = paragraph_link(input, url);
		expect((result.match(/\[source\]\(/g) || []).length).toBe(2);
		expect(result.split('\n')[1]).toBe('- short item');
	});

	test('returns input unchanged without a URL', () => {
		expect(paragraph_link(para)).toBe(para);
	});
});
