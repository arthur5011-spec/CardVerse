import React, { useState, useEffect } from 'react';
import { Character, Connection, ConnectionType, PortraitStyle, Trait } from '../types';
import { getCharacterAvatarUrl } from '../utils/avatar';
import {
  X,
  Trash2,
  Plus,
  Save,
  Link,
  ShieldAlert,
  Swords,
  Users,
  GraduationCap,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';

interface CharacterDrawerProps {
  character: Character | null;
  allCharacters: Character[];
  connections: Connection[];
  portraitStyle: PortraitStyle;
  onClose: () => void;
  onUpdateCharacter: (updated: Character) => void;
  onDeleteCharacter: (id: string) => void;
  onAddConnection: (fromId: string, toId: string, label: string, type: ConnectionType) => void;
  onDeleteConnection: (id: string) => void;
}

export const CharacterDrawer: React.FC<CharacterDrawerProps> = ({
  character,
  allCharacters,
  connections,
  portraitStyle,
  onClose,
  onUpdateCharacter,
  onDeleteCharacter,
  onAddConnection,
  onDeleteConnection,
}) => {
  if (!character) return null;

  const [name, setName] = useState(character.name);
  const [role, setRole] = useState(character.role);
  const [summary, setSummary] = useState(character.summary);
  const [customAvatarUrl, setCustomAvatarUrl] = useState(character.customAvatarUrl || '');
  const [faction, setFaction] = useState(character.faction || '');
  const [traits, setTraits] = useState<Trait[]>(character.traits || []);

  // New trait input
  const [newTraitLabel, setNewTraitLabel] = useState('');
  const [newTraitIcon, setNewTraitIcon] = useState('✦');

  // New connection inputs
  const [targetCharId, setTargetCharId] = useState('');
  const [connLabel, setConnLabel] = useState('Aliado(a)');
  const [connType, setConnType] = useState<ConnectionType>('ally');

  // Synchronize when selected character changes
  useEffect(() => {
    setName(character.name);
    setRole(character.role);
    setSummary(character.summary);
    setCustomAvatarUrl(character.customAvatarUrl || '');
    setFaction(character.faction || '');
    setTraits(character.traits || []);
  }, [character]);

  const avatarUrl = getCharacterAvatarUrl(name, portraitStyle, customAvatarUrl);

  // Filter connections involving this character
  const relatedConnections = connections.filter(
    (c) => c.fromId === character.id || c.toId === character.id
  );

  // Available characters to connect to
  const availableToConnect = allCharacters.filter(
    (c) => c.id !== character.id && !relatedConnections.some((rc) => rc.fromId === c.id || rc.toId === c.id)
  );

  const handleSaveBasic = () => {
    onUpdateCharacter({
      ...character,
      name,
      role,
      summary,
      customAvatarUrl: customAvatarUrl.trim() || undefined,
      faction: faction.trim() || undefined,
      traits,
    });
  };

  const handleAddTrait = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTraitLabel.trim()) return;
    const updatedTraits = [
      ...traits,
      {
        id: `trait-${Date.now()}`,
        label: newTraitLabel.trim(),
        icon: newTraitIcon || '✦',
      },
    ];
    setTraits(updatedTraits);
    setNewTraitLabel('');
    onUpdateCharacter({ ...character, traits: updatedTraits });
  };

  const handleRemoveTrait = (traitId: string) => {
    const updated = traits.filter((t) => t.id !== traitId);
    setTraits(updated);
    onUpdateCharacter({ ...character, traits: updated });
  };

  const handleCreateConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCharId) return;
    onAddConnection(character.id, targetCharId, connLabel, connType);
    setTargetCharId('');
  };

  return (
    <aside className="fixed top-0 right-0 bottom-0 w-full sm:w-[420px] bg-[#121217]/95 backdrop-blur-2xl border-l border-[#27272A] z-50 flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.8)] animate-slide-left overflow-hidden">
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#27272A] bg-[#0c0c11]/60">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-ping" />
          <h2 className="font-bold text-sm uppercase tracking-wider text-purple-300">
            Ficha do Personagem
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Body (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Avatar preview and basic info */}
        <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#181822] border border-[#27272A]">
          <div className="relative w-20 h-20 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5 shadow-[0_0_15px_rgba(168,85,247,0.4)] shrink-0">
            <div className="w-full h-full rounded-[10px] bg-[#09090B] overflow-hidden">
              <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-mono text-purple-400 font-semibold uppercase">
              ID: {character.id.slice(-6)}
            </div>
            <div className="text-base font-bold text-white truncate">{name}</div>
            <div className="text-xs text-zinc-400 truncate">{role}</div>
            <div className="text-[10px] text-zinc-500 mt-1 font-mono">
              Estilo atual: {portraitStyle === 'pixel-art' ? 'Pixel Art' : 'Ilustração RPG'}
            </div>
          </div>
        </div>

        {/* Form fields */}
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Nome:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={handleSaveBasic}
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Título / Papel:</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              onBlur={handleSaveBasic}
              placeholder="ex: Mago Sombrio, Caçadora..."
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Facção / Clã (Opcional):</label>
            <input
              type="text"
              value={faction}
              onChange={(e) => setFaction(e.target.value)}
              onBlur={handleSaveBasic}
              placeholder="ex: Ordem do Eclipse"
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Resumo / História:</label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              onBlur={handleSaveBasic}
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-white focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center justify-between">
              <span>URL Customizada do Retrato:</span>
              <span className="text-[10px] text-zinc-500 font-normal">Deixe vazio para DiceBear</span>
            </label>
            <input
              type="url"
              value={customAvatarUrl}
              onChange={(e) => setCustomAvatarUrl(e.target.value)}
              onBlur={handleSaveBasic}
              placeholder="https://... (imagem opcional)"
              className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
            />
          </div>
        </div>

        {/* Traits Editor */}
        <div className="pt-2 border-t border-[#27272A]">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Características & Atributos ({traits.length})
            </h4>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {traits.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#181822] border border-[#2e2e38] text-xs text-zinc-200"
              >
                <span>{t.icon || '✦'}</span>
                <span>{t.label}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTrait(t.id)}
                  className="text-zinc-500 hover:text-rose-400 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddTrait} className="flex gap-2">
            <select
              value={newTraitIcon}
              onChange={(e) => setNewTraitIcon(e.target.value)}
              className="bg-[#09090B] border border-[#27272A] rounded-xl text-xs px-2 text-white"
            >
              <option value="⚡">⚡ Magia</option>
              <option value="🧠">🧠 Mente</option>
              <option value="🗡️">🗡️ Espada</option>
              <option value="🏹">🏹 Arco</option>
              <option value="🛡️">🛡️ Escudo</option>
              <option value="🔥">🔥 Fogo</option>
              <option value="❄️">❄️ Gelo</option>
              <option value="🧪">🧪 Alquimia</option>
              <option value="💾">💾 Cyber</option>
              <option value="👤">👤 Sombra</option>
              <option value="💚">💚 Cura</option>
              <option value="✨">✨ Luz</option>
              <option value="✦">✦ Outro</option>
            </select>
            <input
              type="text"
              placeholder="Adicionar característica..."
              value={newTraitLabel}
              onChange={(e) => setNewTraitLabel(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-[0_0_10px_rgba(168,85,247,0.3)]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Connections Section */}
        <div className="pt-2 border-t border-[#27272A]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
            Conexões Ativas ({relatedConnections.length})
          </h4>

          <div className="space-y-2 mb-4">
            {relatedConnections.map((conn) => {
              const otherCharId = conn.fromId === character.id ? conn.toId : conn.fromId;
              const otherChar = allCharacters.find((c) => c.id === otherCharId);
              if (!otherChar) return null;

              let typeBadge = 'bg-sky-500/10 text-sky-300 border-sky-500/30';
              if (conn.type === 'rival') typeBadge = 'bg-rose-500/10 text-rose-300 border-rose-500/30';
              if (conn.type === 'ally') typeBadge = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';

              return (
                <div
                  key={conn.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#09090B] border border-[#27272A]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-white truncate">{otherChar.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border ${typeBadge}`}>
                        {conn.label}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate">{otherChar.role}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteConnection(conn.id)}
                    title="Excluir conexão"
                    className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ml-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Add Connection Form */}
          {availableToConnect.length > 0 && (
            <form onSubmit={handleCreateConnection} className="space-y-2 p-3 rounded-xl bg-[#0c0c11] border border-[#27272A]">
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Link className="w-3.5 h-3.5 text-purple-400" />
                Criar Nova Ligação
              </span>

              <select
                value={targetCharId}
                onChange={(e) => setTargetCharId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#121217] border border-[#27272A] text-xs text-white"
              >
                <option value="">Selecione o personagem...</option>
                {availableToConnect.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.role})
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <select
                  value={connType}
                  onChange={(e) => {
                    const t = e.target.value as ConnectionType;
                    setConnType(t);
                    if (t === 'ally') setConnLabel('Aliado(a)');
                    if (t === 'rival') setConnLabel('Rival');
                    if (t === 'mentor') setConnLabel('Mentor(a)');
                  }}
                  className="px-2 py-1.5 rounded-xl bg-[#121217] border border-[#27272A] text-xs text-white"
                >
                  <option value="ally">Aliado</option>
                  <option value="rival">Rival</option>
                  <option value="mentor">Mentor</option>
                  <option value="other">Outro</option>
                </select>

                <input
                  type="text"
                  value={connLabel}
                  onChange={(e) => setConnLabel(e.target.value)}
                  placeholder="Rótulo da relação..."
                  className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#121217] border border-[#27272A] text-xs text-white"
                />
              </div>

              <button
                type="submit"
                disabled={!targetCharId}
                className="w-full py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/50 text-purple-200 text-xs font-semibold disabled:opacity-40"
              >
                Vincular Conexão
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Drawer Footer Actions */}
      <div className="p-4 border-t border-[#27272A] bg-[#0c0c11]/80 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (confirm(`Tem certeza que deseja excluir "${character.name}" do mapa?`)) {
              onDeleteCharacter(character.id);
            }
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 transition-all"
        >
          <Trash2 className="w-4 h-4" />
          Excluir Carta
        </button>

        <button
          type="button"
          onClick={handleSaveBasic}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all"
        >
          <Save className="w-4 h-4" />
          Salvar Alterações
        </button>
      </div>
    </aside>
  );
};
