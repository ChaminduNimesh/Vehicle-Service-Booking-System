import { Component } from 'react';
import Button from './Button.jsx';

/** Catches rendering errors so a bug in one page never leaves the visitor with a blank screen. */
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('UI error:', error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container" style={{ padding: '120px 24px', textAlign: 'center' }}>
        <h1>Something went wrong</h1>
        <p className="mu" style={{ margin: '12px 0 24px' }}>The page hit an unexpected problem. Please try again.</p>
        <Button onClick={() => { this.setState({ error: null }); window.location.assign('/'); }}>Back to home</Button>
      </div>
    );
  }
}
