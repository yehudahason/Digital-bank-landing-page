# Frontend Mentor - Digitalbank landing page solution

This is my solution to the [Digitalbank landing page challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/digital-bank-landing-page-WaUhkoDN). The project is a responsive digital banking landing page built with HTML, CSS, and vanilla JavaScript, with an emphasis on accessibility and clean code.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Accessibility](#accessibility)
  - [Testing](#testing)
  - [Running locally](#running-locally)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI collaboration](#ai-collaboration)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- View an optimal layout on mobile, tablet, and desktop screens.
- See hover and visible keyboard-focus states for interactive elements.
- Open and dismiss the mobile navigation using a mouse, touch, or keyboard.
- Navigate between the available page sections.

The landing page includes a hero section, banking features, article previews, and a footer. It is a frontend demonstration; banking services, invite requests, and unavailable external destinations are not implemented.

### Screenshot

![Screenshot of the Digitalbank landing page solution](./screenshot.png)

### Links

- [Live site](https://yehudahason.github.io/Digital-bank-landing-page/)
- [Source code](https://github.com/yehudahason/Digital-bank-landing-page)

## My process

### Built with

- Semantic HTML5
- CSS custom properties
- Flexbox and CSS Grid
- Responsive media queries
- Vanilla JavaScript
- Public Sans typography
- Node.js Test Runner and jsdom
- Playwright and axe-core
- GitHub Pages

### What I learned

This project demonstrates how a static landing page can be built and maintained without a frontend framework. Key takeaways include:

- Using CSS Grid and Flexbox to create responsive layouts while maintaining the original design.
- Managing responsive navigation with a native button and a single source of truth for menu state.
- Using semantic elements, accessible names, and focus management instead of relying on visual styling alone.
- Improving readability through contrast adjustments while preserving the design's color palette.
- Adding automated regression tests to protect navigation behavior and accessibility during refactoring.

### Accessibility

The page includes:

- Semantic header, navigation, main, and footer landmarks.
- A consistent heading hierarchy and meaningful image alternatives.
- A skip-to-content link.
- Keyboard-operable mobile navigation with `aria-expanded` and `aria-controls`.
- Escape and outside-click dismissal, with appropriate focus restoration.
- Focus management when switching between mobile and desktop layouts.
- Visible focus indicators, improved text contrast, and reduced-motion support.
- Forced-colors support for interactive controls.
- Navigation that remains available when JavaScript is disabled.
- Explicitly disabled placeholder links where no real destination is provided.

### Testing

The project includes seven DOM and contrast tests and five browser tests covering menu state, keyboard navigation, focus management, responsive layouts, image loading, and automated WCAG A/AA accessibility checks.

Install the development dependencies and Chromium before running the tests:

```bash
npm ci
npx playwright install chromium
```

Run the DOM and contrast tests:

```bash
npm test
```

Run the Playwright and axe-core browser tests:

```bash
npm run test:browser
```

Automated accessibility checks complement, rather than replace, manual keyboard and screen-reader testing.

### Running locally

This is a static website, so no build step or runtime framework is required.

1. Clone the repository:

   ```bash
   git clone https://github.com/yehudahason/Digital-bank-landing-page.git
   cd Digital-bank-landing-page
   ```

2. Open `index.html` directly in a browser, or serve the project with a local development server.

Node.js 24 is recommended for running the development tests.

### Continued development

- Continue testing with different screen readers and browser combinations.
- Connect the placeholder navigation and invite actions if real destinations or services become available.
- Extend accessibility and responsive regression coverage as the project evolves.

### Useful resources

- [MDN Web Docs](https://developer.mozilla.org/) - HTML, CSS, and JavaScript reference.
- [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) - Accessible interaction patterns.
- [Playwright](https://playwright.dev/) - Browser automation and regression testing.
- [axe-core](https://github.com/dequelabs/axe-core) - Automated accessibility testing.

### AI collaboration

ChatGPT was used to review and refactor the existing code, improve keyboard and screen-reader accessibility, add regression tests, and organize the Git history. The original visual design and assets were retained, with minor accessibility-related color adjustments.

## Author

- GitHub - [@yehudahason](https://github.com/yehudahason)
- Frontend Mentor - [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)

Coded by Yehuda Hason.
