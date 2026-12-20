function Message({ type = 'success', text, onClose }) {
  if (!text) return null;
  return (
    <div className={`alert alert-${type} alert-dismissible`}>
      {text}
      {onClose && <button type="button" className="btn-close" onClick={onClose} />}
    </div>
  );
}
export default Message;