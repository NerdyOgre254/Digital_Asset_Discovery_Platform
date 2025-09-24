import { cn } from '@/lib/utils';
import { cva } from 'class-variance-authority';
import { createContext, useContext } from 'react';
import { Text as RNText, Platform } from 'react-native';

const TextClassContext = createContext('');

const textVariants = cva('text-base text-foreground', {
  variants: {
    variant: {
      default: '',
      h1: cn(
        'text-4xl font-extrabold tracking-tight lg:text-5xl',
        Platform.select({ web: 'scroll-m-20' })
      ),
      h2: cn(
        'text-3xl font-semibold tracking-tight',
        Platform.select({ web: 'scroll-m-20 border-b pb-2 first:mt-0' })
      ),
      h3: cn(
        'text-2xl font-semibold tracking-tight',
        Platform.select({ web: 'scroll-m-20' })
      ),
      h4: cn(
        'text-xl font-semibold tracking-tight',
        Platform.select({ web: 'scroll-m-20' })
      ),
      p: cn(
        'leading-7',
        Platform.select({ web: '[&:not(:first-child)]:mt-6' })
      ),
      blockquote: cn(
        'mt-6 border-l-2 pl-6 italic',
        Platform.select({ web: 'border-border' })
      ),
      list: 'my-6 ml-6 [&>li]:mt-2',
      lead: 'text-xl text-muted-foreground',
      large: 'text-lg font-semibold',
      small: 'text-sm font-medium leading-none',
      muted: 'text-sm text-muted-foreground',
    },
    size: {
      default: '',
      sm: 'text-sm',
      lg: 'text-lg',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

function Text({ className, variant, size, ...props }) {
  const textClass = useContext(TextClassContext);
  return (
    <RNText
      className={cn(textVariants({ variant, size }), textClass, className)}
      {...props}
    />
  );
}

export { Text, TextClassContext, textVariants };
