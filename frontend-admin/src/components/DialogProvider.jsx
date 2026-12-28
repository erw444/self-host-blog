import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const DialogContext = createContext(null);

const OK_BUTTON = [{ text: 'OK', className: 'btn-light' }];

/**
 * Returns showDialog(options). Options is either a message string or
 * { title, content, buttons: [{ text, className, action }] }.
 */
export const useDialog = () => useContext(DialogContext);

export function DialogProvider({ children }) {
  const [dialogs, setDialogs] = useState([]);
  const nextId = useRef(0);

  const showDialog = useCallback((options) => {
    const dialog = typeof options === 'string' ? { content: options } : options;
    const id = nextId.current++;
    setDialogs((current) => [...current, { ...dialog, id }]);
  }, []);

  const close = (id) => setDialogs((current) => current.filter((dialog) => dialog.id !== id));

  return (
    <DialogContext value={showDialog}>
      {children}
      {dialogs.map(({ id, ...dialog }) => (
        <Dialog key={id} {...dialog} onClose={() => close(id)} />
      ))}
    </DialogContext>
  );
}

function Dialog({ title, content, buttons = OK_BUTTON, onClose }) {
  const dialogRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    // Focus the box rather than the first button, so that a stray Enter
    // cannot confirm a delete.
    boxRef.current.focus();
    return () => dialog.close();
  }, []);

  // Only the buttons dismiss the dialog, not Escape.
  const ignoreEscape = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      onKeyDown={ignoreEscape}
      onCancel={(event) => event.preventDefault()}
    >
      <div className="modal-content" ref={boxRef} tabIndex={-1}>
        {title && (
          <div className="modal-header">
            <h5 className="modal-title">{title}</h5>
          </div>
        )}
        <div className="modal-body">{content}</div>
        <div className="modal-footer">
          {buttons.map(({ text, className, action }) => (
            <button
              key={text}
              type="button"
              className={`btn ${className}`}
              onClick={() => {
                onClose();
                action?.();
              }}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
