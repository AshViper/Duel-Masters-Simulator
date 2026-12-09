import { useState } from 'react';
import { isDeckLegal } from '../../core/deck/rules';
import { useApp } from '../../store/appStore';
import { useOnline } from '../../store/onlineStore';
import { Modal } from './CardDetail';
import { DeckPicker } from './DeckPicker';

/** オンライン対戦中にデッキを変える・編集する（次の対戦から。相手に知らせる） */
export function OnlineDeckChange({ onClose }: { onClose: () => void }) {
  const { decks, registry, settings, editDeck } = useApp();
  const net = useOnline();
  const [id, setId] = useState(net.deck?.id ?? '');
  const sel = decks.find((d) => d.id === id);
  const legal = !!sel && isDeckLegal(sel, settings.format, registry);
  return (
    <Modal onClose={onClose} wide>
      <h3>デッキを変更・編集</h3>
      <p className="muted small">変更したデッキは次の対戦（再戦）から使われます。相手にも知らせます。</p>
      <DeckPicker label="使うデッキ" value={id} onChange={setId} testId="online-deck-change" />
      <div className="row center">
        <button
          className="primary"
          disabled={!legal || sel === net.deck}
          onClick={() => {
            if (sel) net.changeDeck(sel);
            onClose();
          }}
          data-testid="online-deck-apply"
        >
          このデッキに変更
        </button>
        <button
          disabled={!sel}
          onClick={() => {
            if (!sel) return;
            if (sel !== net.deck) net.changeDeck(sel);
            net.sendNotice('相手がデッキを編集しています');
            editDeck(sel.id);
          }}
          data-testid="online-deck-edit"
        >
          このデッキを編集
        </button>
        <button onClick={onClose}>閉じる</button>
      </div>
    </Modal>
  );
}
