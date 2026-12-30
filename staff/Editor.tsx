import { Help } from "./Help";
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { TextStyle, Color } from "@tiptap/extension-text-style";
import { Highlight } from "@tiptap/extension-highlight";
import { TextAlign } from "@tiptap/extension-text-align";
import { Superscript } from "@tiptap/extension-superscript";
import { Subscript } from "@tiptap/extension-subscript";
import { TableKit } from "@tiptap/extension-table";
import { Image } from "@tiptap/extension-image";
import { useState } from "react";
import { note } from "./shared";
export default function Editor({
  doc,
  change,
  choose,
}: {
  doc: any;
  change: (v: any) => void;
  choose: (fn: (m: any) => void) => void;
}) {
  const [outline, toggle] = useState(false),
    [color, paint] = useState("#103e70"),
    [highlight, mark] = useState("#ffe0ae");
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: false },
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Superscript,
      Subscript,
      TableKit,
      Image.configure({ inline: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: doc,
    editorProps: {
      attributes: { "aria-label": "Article body" },
      transformPastedHTML: (html) =>
        html
          .replace(/<(script|style|iframe)[^>]*>[\s\S]*?<\/\1>/gi, "")
          .replace(/<img[^>]*>/gi, "")
          .replace(/\s(?:style|on\w+)="[^"]*"/gi, ""),
    },
    onUpdate: ({ editor }) => change(editor.getJSON()),
  });
  if (!editor) return null;
  const chain = () => editor.chain().focus();
  const find = () => {
    const q = prompt("Find text");
    if (!q) return;
    const replace = prompt("Replace all with");
    if (replace == null) return;
    const tr = editor.state.tr;
    const matches: number[] = [];
    editor.state.doc.descendants((n, pos) => {
      if (n.text)
        for (
          let i = n.text.indexOf(q);
          i !== -1;
          i = n.text.indexOf(q, i + q.length)
        )
          matches.push(pos + i);
    });
    for (const pos of matches.reverse())
      tr.insertText(replace, pos, pos + q.length);
    editor.view.dispatch(tr);
    note(matches.length + " replacements");
  };
  const tools: Record<string, () => unknown> = {
    Outline: () => toggle(!outline),
    P: () => chain().setParagraph().run(),
    H2: () => chain().toggleHeading({ level: 2 }).run(),
    H3: () => chain().toggleHeading({ level: 3 }).run(),
    H4: () => chain().toggleHeading({ level: 4 }).run(),
    Bold: () => chain().toggleBold().run(),
    Italic: () => chain().toggleItalic().run(),
    Underline: () => chain().toggleUnderline().run(),
    Strike: () => chain().toggleStrike().run(),
    Code: () => chain().toggleCode().run(),
    "Code block": () => chain().toggleCodeBlock().run(),
    "x²": () => chain().toggleSuperscript().run(),
    "x₂": () => chain().toggleSubscript().run(),
    Color: () => chain().setColor(color).run(),
    Highlight: () => chain().toggleHighlight({ color: highlight }).run(),
    Clear: () => chain().unsetAllMarks().clearNodes().run(),
    Bullets: () => chain().toggleBulletList().run(),
    Numbers: () => chain().toggleOrderedList().run(),
    Indent: () => chain().sinkListItem("listItem").run(),
    Outdent: () => chain().liftListItem("listItem").run(),
    Quote: () => chain().toggleBlockquote().run(),
    Divider: () => chain().setHorizontalRule().run(),
    Table: () =>
      chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    "+ Row": () => chain().addRowAfter().run(),
    "+ Column": () => chain().addColumnAfter().run(),
    "Remove table": () => chain().deleteTable().run(),
    Link: () => {
      const href = prompt(
        "HTTPS, same-site path or #anchor",
        editor.getAttributes("link").href,
      );
      if (href !== null)
        href
          ? chain().extendMarkRange("link").setLink({ href }).run()
          : chain().unsetLink().run();
    },
    "Inline image": () =>
      choose((m) =>
        chain()
          .setImage({ src: "/api/v1/media/" + m.id, alt: m.alt })
          .run(),
      ),
    Undo: () => chain().undo().run(),
    Redo: () => chain().redo().run(),
    "Find & replace": find,
  };
  const rgb = (v: string) =>
    v
      .slice(1)
      .match(/../g)!
      .map((n) => parseInt(n, 16));
  return (
    <>
      <div className="tools" role="group" aria-label="Format document">
        <Help name="Formatting"/>
        {Object.entries(tools).map(([label, fn]) => (
          <button
            key={label}
            title={label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={fn}
          >
            {label}
          </button>
        ))}
        <select
          aria-label="Alignment"
          onChange={(e) => chain().setTextAlign(e.target.value).run()}
        >
          {["left", "center", "right", "justify"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <label>
          Text
          <input
            type="color"
            list="palette"
            value={color}
            onChange={(e) => paint(e.target.value)}
          />
        </label>
        <label>
          Marker
          <input
            type="color"
            list="palette"
            value={highlight}
            onChange={(e) => mark(e.target.value)}
          />
        </label>
        <datalist id="palette">
          {["#103e70", "#041426", "#ff850b", "#14263b", "#eaf5fc"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </datalist>
        {rgb(color).reduce(
          (a, n, i) => a + Math.abs(n - rgb(highlight)[i]),
          0,
        ) < 250 && <small>Check text contrast</small>}
      </div>
      {outline && (
        <div className="row">
          {doc.content?.map(
            (n: any, i: number) =>
              n.type === "heading" && (
                <button
                  key={i}
                  onClick={() =>
                    editor.view.dom.children[i]?.scrollIntoView({
                      block: "center",
                    })
                  }
                >
                  {n.content?.map((t: any) => t.text).join("")}
                </button>
              ),
          )}
        </div>
      )}
      <EditorContent editor={editor} />
      <small>
        {editor.getText().trim().split(/\s+/).filter(Boolean).length} words
      </small>
    </>
  );
}
