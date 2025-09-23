export const colors = {
  primary: '#eb4d4b',
  primaryLight: '#85b4e9ff',
  background: '#48585fff',
  backgroundLight: '#f0d4d6ff',
  surface: '#85b4e9ff',
  white: '#ffffff',
  text: '#333',
  textSecondary: '#666',
  textDark: '#1d2a33',
  textLight: '#283a45',
  border: '#3b3636',
  borderLight: '#da5e5eff',
  error: '#d32f2f',
  shadow: 'rgba(0,0,0,0.75)',
  overlay: 'rgba(255,255,255,0.3)',
  modalOverlay: 'rgba(0, 0, 0, 0.5)',
  success: '#4caf50',
  warning: '#ff9800',
  danger: '#f44336',
  critical: '#b71c1c',
  taskbarBackground: '#222',
  taskbarBorder: '#444',
  taskbarActive: '#4F9CFF',
  taskbarInactive: '#E6EEF2',
  disabled: '#999',
  darkBackground: '#2b3338',
  lightGrey: '#607d8b',
  iconGrey: '#363b36ff',
  scanActive: '#2f7bdc',
  scanBackground: '#d9e6f7',
  scanLightBackground: '#e9eef7',
  greenLight: '#afd7ad',
  orangeDark: '#f57c00',
  yellowDark: '#fbc02d',
  greenDark: '#388e3c',
  greyLight: '#e0e0e0',
  greyVeryLight: '#f9f9f9',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderRadius = {
  sm: 5,
  md: 8,
  lg: 10,
};

export const shadows = {
  default: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  textShadow: {
    textShadowColor: 'rgba(79,156,255,0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
};

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  titleLarge: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.white,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    color: colors.text,
  },
  bodySecondary: {
    fontSize: 15,
    color: colors.text,
  },
  caption: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
  },
  buttonTextLarge: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
  monospace: {
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  titleXLarge: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.text,
  },
  titleMedium: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  titleSmall: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  bodyLarge: {
    fontSize: 18,
    color: colors.text,
  },
  bodySmall: {
    fontSize: 14,
    color: colors.text,
  },
  caption2: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  captionMedium: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  displayLarge: {
    fontSize: 50,
    fontWeight: 'bold',
    color: colors.text,
  },
  displayMedium: {
    fontSize: 40,
    fontWeight: 'bold',
    color: colors.text,
  },
};

export const commonStyles = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.default,
    alignItems: 'center',
  },
  cardFull: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    maxWidth: 370,
    width: '100%',
    ...shadows.default,
    alignItems: 'center',
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonSecondary: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonSuccess: {
    alignItems: 'center',
    backgroundColor: colors.success,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  buttonDisabled: {
    backgroundColor: colors.disabled,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    padding: spacing.sm,
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  screen: {
    backgroundColor: colors.backgroundLight,
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.modalOverlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    margin: spacing.lg,
    maxWidth: 350,
    width: '90%',
    ...shadows.default,
  },
  passwordContainer: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  flexRow: {
    flexDirection: 'row',
  },
  flexRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  flexRowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexCenterFull: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
};