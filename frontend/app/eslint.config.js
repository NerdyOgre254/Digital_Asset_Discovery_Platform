const js = require("@eslint/js");
const react = require("eslint-plugin-react");
const reactHooks = require("eslint-plugin-react-hooks");
const reactNative = require("eslint-plugin-react-native");
const prettier = require("eslint-plugin-prettier");
const prettierConfig = require("eslint-config-prettier");
const babelParser = require("@babel/eslint-parser");

module.exports = [
  js.configs.recommended,

  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        ecmaVersion: 2022,
        sourceType: "module",
        requireConfigFile: false,
        babelOptions: {
          presets: ["babel-preset-expo"],
        },
      },
      globals: {
        // Node.js globals
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        global: "readonly",
        module: "writable",
        require: "readonly",
        exports: "writable",

        // Browser/React Native globals
        fetch: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        URLSearchParams: "readonly",
        URL: "readonly",
        FormData: "readonly",
        window: "readonly",
        document: "readonly",
        navigator: "readonly",

        // React Native specific
        __DEV__: "readonly",
        HermesInternal: "readonly",
        WebSocket: "readonly",
      },
    },

    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-native": reactNative,
      prettier,
    },

    settings: {
      react: {
        version: "detect",
      },
    },

    rules: {
      // Extend React and React Hooks recommended rules
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,

      // Prettier integration
      "prettier/prettier": "error",

      // Modern React (17+) - JSX Transform
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",

      // JavaScript-only project rules
      "react/prop-types": "off", // Using JS, not PropTypes
      "react/display-name": "off",

      // React Native optimizations
      "react-native/no-unused-styles": "warn",
      "react-native/no-inline-styles": "off", // Allow for NativeWind/rapid development
      "react-native/no-color-literals": "off", // NativeWind uses color literals
      "react-native/no-raw-text": "off", // Common pattern in RN
      "react-native/split-platform-components": "warn",

      // JavaScript best practices
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "no-console": "warn",
      "prefer-const": "warn",
      "no-var": "error",
      "no-duplicate-imports": "error",
      "no-unreachable": "error",

      // React Hooks enforcement
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // Additional React best practices
      "react/jsx-key": "error",
      "react/jsx-no-duplicate-props": "error",
      "react/jsx-no-undef": "error",
      "react/jsx-uses-vars": "error",
      "react/no-deprecated": "error",
      "react/no-direct-mutation-state": "error",
      "react/no-unknown-property": "error",
      "react/self-closing-comp": "warn",
    },
  },

  // Apply Prettier config to disable conflicting rules
  prettierConfig,
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      ".expo/**",
      "android/**",
      "ios/**",
      "web-build/**",
    ],
  },
];
