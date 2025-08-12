import { characters } from "@/lib/characters";

interface CharacterSelectionProps {
  onCharacterSelect: (characterId: string) => void;
}

export default function CharacterSelection({ onCharacterSelect }: CharacterSelectionProps) {
  return (
    <div className="character-selection">
      <h2>Chat With a Knight</h2>
      <div className="characters-grid">
        {characters.map((character) => (
          <div
            key={character.id}
            className="character-card"
            onClick={() => onCharacterSelect(character.id)}
          >
            <img 
              src={character.avatar.replace('@assets/', '/attached_assets/')} 
              alt={character.name} 
              className="character-card-avatar"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/attached_assets/user-placeholder-avatar.png';
              }}
            />
            <div className="character-card-name">{character.name}</div>
            <div className="character-card-title">{character.title}</div>
            <div className="character-card-description">{character.lore}</div>
            <div className="character-card-action">Chat with this Knight</div>
          </div>
        ))}
      </div>
    </div>
  );
}
