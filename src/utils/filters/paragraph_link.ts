import { standardFilters } from "knap";

const strip_md = (value: string): string => String(standardFilters.strip_md(value));

// Append a text-fragment deep link to each paragraph of markdown content,
// so every block keeps a pointer to its source position on the page.
// Param format matches fragment_link: optional "link text" then the page URL,
// which filters.ts appends from the current URL.

const MIN_WORDS = 8;

function fragmentFor(paragraph: string): string | null {
	const words = strip_md(paragraph).split(/\s+/).filter(Boolean);
	if (words.length < MIN_WORDS) return null;
	const start = encodeURIComponent(words.slice(0, 5).join(" "));
	const end = encodeURIComponent(words.slice(-5).join(" "));
	return `#:~:text=${start},${end}`;
}

function isLinkable(block: string): boolean {
	const t = block.trim();
	if (!t) return false;
	// Skip headings, code fences, tables, images, horizontal rules, and existing blockquotes.
	if (/^(#{1,6}\s|```|~~~|\||!\[|---$|\*\*\*$|>)/.test(t)) return false;
	return true;
}

export const paragraph_link = (str: string, param?: string): string => {
	if (!param || !str.trim()) return str;

	const match = param.match(/^(.*?):?((https?:\/\/|file:\/\/).*$)/);
	const linktext = String(match?.[1]?.trim().replace(/(['"])/g, "") || "source");
	const url = String(match?.[2] || param).split("#")[0];

	let inFence = false;
	return str
		.split(/\n\n+/)
		.map((block) => {
			const fences = (block.match(/^\s*(```|~~~)/gm) || []).length;
			const wasInFence = inFence;
			if (fences % 2 === 1) inFence = !inFence;
			if (wasInFence || fences > 0 || !isLinkable(block)) return block;
			// Lists: one link per item, since splitters cut lists on single newlines.
			if (/^\s*([-*+]|\d+\.)\s/.test(block)) {
				return block
					.split("\n")
					.map((line) => {
						const fragment = /^\s*([-*+]|\d+\.)\s/.test(line) ? fragmentFor(line) : null;
						return fragment ? `${line} [${linktext}](${url}${fragment})` : line;
					})
					.join("\n");
			}
			const fragment = fragmentFor(block);
			if (!fragment) return block;
			return `${block} [${linktext}](${url}${fragment})`;
		})
		.join("\n\n");
};
