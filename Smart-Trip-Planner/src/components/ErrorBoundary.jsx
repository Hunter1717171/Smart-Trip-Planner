import React from "react";
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <section className="panel p-4" role="alert"><h2>Something went wrong.</h2><p>Your saved trip will remain on this device.</p><button onClick={() => window.location.reload()}>Reload planner</button></section> : this.props.children; }
}
