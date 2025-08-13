import { Download } from "lucide-react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";

interface ExportChatProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
}

export default function ExportChat({ chatId, characterId, messages }: ExportChatProps) {
  const character = characterId ? characters.find(c => c.id === characterId) : null;

  const exportChat = () => {
    if (!messages.length) return;

    const formatTime = (dateString: string | Date) => {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (dateString: string | Date) => {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
    };

    // Filter out loading messages and format content
    const validMessages = messages.filter(msg => !msg.isLoading && msg.content.trim());
    
    let exportContent = `Brutal Knights - Chat Export
Character: ${character?.name || "Unknown"} (${character?.title || "Unknown Knight"})
Export Date: ${formatDate(new Date())}
Messages: ${validMessages.length}

---

`;

    validMessages.forEach(message => {
      const time = formatTime(message.createdAt);
      const emoji = message.role === "user" ? "👤" : "⚔️";
      const author = message.role === "user" ? "You" : character?.name || "Character";
      exportContent += `[${time}] ${emoji} ${author}: ${message.content}\n\n`;
    });

    exportContent += `---
End of conversation`;

    // Create and download the file
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brutal-knights-${character?.name?.toLowerCase().replace(/\s+/g, '-') || 'chat'}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={exportChat}
      className="export-button"
      title="Export conversation"
      data-testid="button-export-chat"
      disabled={!messages.length || messages.every(m => m.isLoading || !m.content.trim())}
    >
      <Download size={20} />
    </button>
  );
}