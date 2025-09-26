// Modern Prettier configuration for React Native JavaScript projects
module.exports = {
  // Code formatting preferences
  semi: true, // Always use semicolons
  singleQuote: false, // Use double quotes for strings
  tabWidth: 2, // 2-space indentation
  trailingComma: "es5", // Trailing commas where valid in ES5
  printWidth: 80, // Wrap lines at 80 characters

  // JSX specific settings
  jsxSingleQuote: false, // Use double quotes in JSX
  bracketSpacing: true, // Space inside object brackets: { foo }
  bracketSameLine: false, // Put closing bracket on new line

  // Function formatting
  arrowParens: "always", // Always parenthesize arrow function parameters

  // React Native optimizations
  endOfLine: "lf", // Use LF line endings (cross-platform compatibility)
  quoteProps: "as-needed", // Only quote object properties when necessary

  // File-specific overrides
  overrides: [
    {
      files: "*.{js,jsx}",
      options: {
        parser: "babel",
      },
    },
    {
      files: "*.json",
      options: {
        tabWidth: 2,
      },
    },
    {
      files: "*.md",
      options: {
        printWidth: 100,
        proseWrap: "always",
      },
    },
  ],
};
