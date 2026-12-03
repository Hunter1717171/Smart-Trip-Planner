import Modal from "./Modal.jsx";
export default function ConfirmDialog({ message, onConfirm, onClose }) {
  return <Modal title="Confirm action" onClose={onClose}><p>{message}</p><div className="flex gap-2 justify-end mt-4"><button onClick={onClose}>Cancel</button><button className="danger" onClick={onConfirm}>Confirm</button></div></Modal>;
}
