import '@testing-library/jest-dom/vitest';

// jsdom has no layout: give scrollIntoView a spy so components can call it.
Element.prototype.scrollIntoView = vi.fn();
