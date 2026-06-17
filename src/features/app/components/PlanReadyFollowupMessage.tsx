import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n";

type PlanReadyFollowupMessageProps = {
  onAccept: () => void;
  onSubmitChanges: (changes: string) => void;
};

export function PlanReadyFollowupMessage({
  onAccept,
  onSubmitChanges,
}: PlanReadyFollowupMessageProps) {
  const { t } = useTranslation();
  const [changes, setChanges] = useState("");
  const trimmed = useMemo(() => changes.trim(), [changes]);

  return (
    <div className="message request-user-input-message">
      <div
        className="bubble request-user-input-card"
        role="group"
        aria-label={t((messages) => messages.messages.planReadyCard.ariaLabel)}
      >
        <div className="request-user-input-header">
          <div className="request-user-input-title">
            {t((messages) => messages.messages.planReadyCard.title)}
          </div>
        </div>
        <div className="request-user-input-body">
          <section className="request-user-input-question">
            <div className="request-user-input-question-text">
              {t((messages) => messages.messages.planReadyCard.body)}
            </div>
            <textarea
              className="request-user-input-notes"
              placeholder={t(
                (messages) => messages.messages.planReadyCard.placeholder,
              )}
              value={changes}
              onChange={(event) => setChanges(event.target.value)}
              rows={3}
            />
          </section>
        </div>
        <div className="request-user-input-actions">
          <button
            type="button"
            className="plan-ready-followup-change"
            onClick={() => {
              if (!trimmed) {
                return;
              }
              onSubmitChanges(trimmed);
              setChanges("");
            }}
            disabled={!trimmed}
          >
            {t((messages) => messages.messages.planReadyCard.sendChanges)}
          </button>
          <button type="button" className="primary" onClick={onAccept}>
            {t((messages) => messages.messages.planReadyCard.implement)}
          </button>
        </div>
      </div>
    </div>
  );
}
