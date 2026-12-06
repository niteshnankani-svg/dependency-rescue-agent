import { Fragment } from "react";
import { parseBlocks, type Inline } from "@/lib/richtext";
import { CitationChip } from "./CitationChip";

interface AnswerTextProps {
  text: string;
  activeId: string | null;
  linkedIds: ReadonlySet<string>;
  onCite: (id: string) => void;
}

export function AnswerText({ text, activeId, linkedIds, onCite }: AnswerTextProps) {
  const renderInline = (nodes: Inline[]) =>
    nodes.map((node, i) => {
      switch (node.type) {
        case "text":
          return <Fragment key={i}>{node.value}</Fragment>;
        case "code":
          return (
            <code key={i} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em]">
              {node.value}
            </code>
          );
        case "bold":
          return (
            <strong key={i} className="font-semibold">
              {renderInline(node.children)}
            </strong>
          );
        case "cite":
          return (
            <CitationChip
              key={i}
              id={node.id}
              active={activeId === node.id}
              linked={linkedIds.has(node.id)}
              onSelect={onCite}
            />
          );
      }
    });

  return (
    <div className="space-y-3 whitespace-pre-line break-words">
      {parseBlocks(text).map((block, i) => {
        switch (block.type) {
          case "heading":
            return (
              <p key={i} className="pt-1 font-semibold text-slate-900">
                {renderInline(block.children)}
              </p>
            );
          case "paragraph":
            return <p key={i}>{renderInline(block.children)}</p>;
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={i}
                className={`space-y-1.5 whitespace-normal pl-5 ${
                  block.ordered ? "list-decimal" : "list-disc"
                } marker:text-slate-400`}
              >
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </Tag>
            );
          }
        }
      })}
    </div>
  );
}
