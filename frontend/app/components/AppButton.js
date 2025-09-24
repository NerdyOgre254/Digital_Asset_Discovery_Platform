import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

function AppButton({title, onPress, variant = 'primary', size = 'default', className = '', disabled = false}) {
    // Map custom variants to UI button variants
    const variantMap = {
        primary: 'default',
        secondary: 'secondary',
        success: 'default',
        disabled: 'secondary'
    };

    const sizeMap = {
        default: 'default',
        small: 'sm',
        large: 'lg'
    };

    // Custom width classes for backward compatibility
    const sizeWidthClasses = {
        default: 'w-45',
        small: 'w-32',
        large: 'w-60'
    };

    const mappedVariant = disabled ? 'secondary' : variantMap[variant];
    const mappedSize = sizeMap[size];

    return (
        <Button
            variant={mappedVariant}
            size={mappedSize}
            onPress={onPress}
            disabled={disabled}
            className={cn(
                'my-sm rounded-sm border',
                sizeWidthClasses[size],
                variant === 'success' && 'bg-status-success border-status-success',
                disabled && 'bg-disabled border-disabled',
                className
            )}
        >
            <Text className={cn(
                'font-bold text-button',
                variant === 'success' && 'text-white',
                disabled ? 'text-white' : variant === 'secondary' ? 'text-foreground' : 'text-primary-foreground'
            )}>
                {title}
            </Text>
        </Button>
    );
}

export default AppButton;