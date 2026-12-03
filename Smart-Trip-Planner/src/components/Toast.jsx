export default function Toast({ message }) { return <div className={message ? "toast" : "sr-only"} role="status">{message}</div>; }
