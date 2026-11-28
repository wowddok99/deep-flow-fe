import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function extractTextFromContent(content: any, maxLength: number = 200): string {
    if (!content) return "";
    let text = "";

    const traverse = (node: any) => {
        if (text.length >= maxLength) return;
        
        if (node.type === 'text' && node.text) {
             text += node.text + " ";
        } else if ((node.type === 'inlineMath' || node.type === 'blockMath') && node.attrs?.latex) {
             text += node.attrs.latex + " ";
        }

        if (node.content && Array.isArray(node.content)) {
            for (const child of node.content) {
                traverse(child);
            }
        }
    }
    
    traverse(content);
    return text.trim().slice(0, maxLength).trim();
}

export function extractImageUrls(content: any): string[] {
    if (!content) return [];
    const urls: string[] = [];

    const traverse = (node: any) => {
        if (node.type === 'image' && node.attrs?.src) {
            urls.push(node.attrs.src);
        }
        if (node.content && Array.isArray(node.content)) {
            for (const child of node.content) {
                traverse(child);
            }
        }
    };

    traverse(content);
    return urls;
}
