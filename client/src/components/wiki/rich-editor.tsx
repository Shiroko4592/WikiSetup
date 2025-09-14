import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Bold,
  Italic,
  Underline,
  Link,
  Image,
  Code,
  Undo,
  Redo,
  Eye,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface RichEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function RichEditor({ value, onChange, placeholder }: RichEditorProps) {
  const [showPreview, setShowPreview] = useState(false);

  const insertText = (before: string, after: string = "") => {
    const textarea = document.querySelector('textarea[data-testid="textarea-editor"]') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.slice(start, end);
    const newText = value.slice(0, start) + before + selectedText + after + value.slice(end);
    
    onChange(newText);
    
    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleBold = () => insertText("**", "**");
  const handleItalic = () => insertText("*", "*");
  const handleUnderline = () => insertText("<u>", "</u>");
  const handleH1 = () => insertText("# ");
  const handleH2 = () => insertText("## ");
  const handleLink = () => insertText("[", "](url)");
  const handleImage = () => insertText("![alt text](", ")");
  const handleCode = () => insertText("`", "`");
  const handleCodeBlock = () => insertText("```\n", "\n```");

  const renderPreview = (content: string) => {
    // Simple markdown to HTML converter for preview
    return content
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-border bg-muted/50">
        <div className="flex items-center space-x-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleBold}
            title="Bold"
            data-testid="button-bold"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleItalic}
            title="Italic"
            data-testid="button-italic"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleUnderline}
            title="Underline"
            data-testid="button-underline"
          >
            <Underline className="h-4 w-4" />
          </Button>
          
          <Separator orientation="vertical" className="h-6 mx-2" />
          
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleH1}
            title="Heading 1"
            data-testid="button-h1"
          >
            <span className="font-bold text-sm">H1</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleH2}
            title="Heading 2"
            data-testid="button-h2"
          >
            <span className="font-bold text-sm">H2</span>
          </Button>
          
          <Separator orientation="vertical" className="h-6 mx-2" />
          
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLink}
            title="Link"
            data-testid="button-link"
          >
            <Link className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleImage}
            title="Image"
            data-testid="button-image"
          >
            <Image className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCodeBlock}
            title="Code Block"
            data-testid="button-code-block"
          >
            <Code className="h-4 w-4" />
          </Button>
          
          <Separator orientation="vertical" className="h-6 mx-2" />
          
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            title="Preview"
            data-testid="button-preview"
          >
            <Eye className="h-4 w-4" />
            <span className="ml-1 text-xs">{showPreview ? "Edit" : "Preview"}</span>
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex">
        {/* Editor */}
        <div className={`${showPreview ? "w-1/2" : "w-full"} transition-all duration-200`}>
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || "Start writing your article..."}
            className="min-h-[400px] border-0 rounded-none resize-none font-mono text-sm focus-visible:ring-0"
            data-testid="textarea-editor"
          />
        </div>

        {/* Preview */}
        {showPreview && (
          <>
            <Separator orientation="vertical" />
            <div className="w-1/2 p-4 overflow-y-auto max-h-[400px]">
              <div 
                className="prose max-w-none"
                dangerouslySetInnerHTML={{ __html: renderPreview(value) }}
                data-testid="preview-content"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
